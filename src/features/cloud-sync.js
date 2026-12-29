/**
 * Sincronização multiusuário com Google Planilhas
 *
 * Regras (ver também src/core/merge-state.js e apps-script/Code.gs):
 *  - Abrir o app confere a nuvem ANTES de enviar qualquer coisa; dados dos dois lados são UNIDOS.
 *  - Todo envio leva o carimbo da última versão da nuvem que este aparelho viu (baseTimestamp):
 *    se outro aparelho salvou depois, o servidor devolve conflict, o app une e reenvia.
 *  - Campos de credencial da conta (cloudAccountKey/cloudAccountKeyV2/cloudAccountEmail) nunca
 *    são enviados dentro do objeto `state` salvo na planilha.
 *  - Trocar de conta ou sair incrementa `sessionEpoch` e cancela timers pendentes para evitar
 *    contaminação cross-account com requisições em voo.
 *  - Sem rede (ou servidor ocupado) o envio é repetido sozinho, com intervalos crescentes, ao
 *    voltar a conexão e ao voltar para o app.
 */

import {
  ensurePlanProgressIntegrity,
  getActivePlan,
  recordBodyWeightInTimeline
} from "../core/profile.js";
import { isAdminSession, setAdminSession } from "../core/admin-session.js";
import { differsFromCloud, mergeStates, stripAccountFields } from "../core/merge-state.js";
import { buildLegacyVaultKey, derivePinKeyV2 } from "../core/pin-hash.js";
import { appState, setAppState } from "../core/state.js";
import { persistLocal, registerCloudSyncHandler, saveState } from "../core/storage.js";
import { applyUserTheme } from "../core/theme.js";
import { openCustomDialog, showToast } from "../core/ui.js";
import { escapeHtml, isValidHeightCm, isValidWeightKg } from "../core/utils.js";
import { callCloud, isCloudConfigured, isRetryableCloudError, retryDelaySeconds } from "./cloud-api.js";
import { renderCatalog } from "./catalog.js";
import { renderModulesTab } from "./modules-tab.js";
import { renderHistoryTab } from "./report/report-tab.js";
import {
  closeOnboardingWizard,
  goToWizardStep,
  openOnboardingWizard,
  renderProfileWeekdaysSelector,
  setIsNewUserSetupFlow
} from "./wizard.js";
import { renderActiveWorkout } from "./workout/active-workout.js";

/*************************************************************************
 * 16. MOTOR MULTI-USUÁRIO GOOGLE PLANILHAS (INTEGRADO E TRANSPARENTE)
 *************************************************************************/

let isApplyingCloudUpdate = false;
let syncDebounceTimer = null;
// Enquanto o app confere a nuvem na abertura, nada é enviado: senão os dados locais (possivelmente
// antigos) sobrescreveriam o que outro aparelho já salvou.
let initialSyncPending = false;
let pushQueuedWhilePending = false;
let lastSyncErrorToastAt = 0;
let pushInFlight = false;
let pushAgain = false;
let needsRetry = false;
// Só vira true depois de conferir a nuvem neste aparelho (login ou abertura do app). Antes disso nada é
// enviado: sem ter visto a nuvem, um envio poderia sobrescrever dados de outro aparelho.
let cloudSyncReady = false;
// A conta já migrou para o PIN forte e este aparelho só tem a chave antiga: só um novo login resolve
let needsRelogin = false;
let retryAttempt = 0;
let retryTimer = null;
// Incrementado ao sair ou trocar de conta: respostas de requisições antigas em voo são ignoradas.
let sessionEpoch = 0;

function clearSyncTimersAndFlags() {
  if (syncDebounceTimer) {
    clearTimeout(syncDebounceTimer);
    syncDebounceTimer = null;
  }
  if (retryTimer) {
    clearTimeout(retryTimer);
    retryTimer = null;
  }
  pushQueuedWhilePending = false;
  pushAgain = false;
  needsRetry = false;
  retryAttempt = 0;
}

// Carimbo da última versão da nuvem que ESTE aparelho viu (por conta)
const baseTsKey = email => `p60_cloud_base_ts:${email}`;
function getBaseTs(email) {
  try {
    const v = Number(localStorage.getItem(baseTsKey(email)));
    return Number.isFinite(v) && v > 0 ? v : undefined;
  } catch (e) {
    return undefined;
  }
}
function setBaseTs(email, ts) {
  try {
    if (Number(ts) > 0) localStorage.setItem(baseTsKey(email), String(ts));
    else localStorage.removeItem(baseTsKey(email));
  } catch (e) {}
}

function blankState(extra = {}) {
  return {
    onboardingDone: false,
    levelLocked: false,
    userName: "",
    cloudAccountEmail: "",
    cloudAccountKey: "",
    cloudAccountKeyV2: "",
    genderProfile: "Masculino",
    userWeight: "",
    userHeight: "",
    userGoal: "Definição",
    weightTimeline: [],
    focusMode: false,
    collapsedSlots: {},
    activePlanId: "inic_01",
    activeDayId: "d1",
    planProgress: {},
    soundEnabled: true,
    substitutions: {},
    substitutionPreferences: {},
    customVideos: {},
    activeSessionLogs: {},
    exerciseHistory: {},
    exerciseLoadHistory: {},
    completedWorkouts: [],
    deletedWorkoutIds: [],
    deletedWeightIds: [],
    workoutSessionStartTime: null,
    reviewTodayAnyway: false,
    updatedAtTimestamp: Date.now(),
    ...extra
  };
}

function accountParams(state = appState) {
  return {
    email: state.cloudAccountEmail,
    userName: state.userName,
    key: state.cloudAccountKey,
    keyV2: state.cloudAccountKeyV2
  };
}

function cacheUserSnapshot(stateObj) {
  if (!stateObj || !stateObj.cloudAccountEmail) return;
  try {
    localStorage.setItem(`BALESTRIN_60D_USER_${stateObj.cloudAccountEmail}`, JSON.stringify(stateObj));
  } catch (e) {}
}

// Aplica um estado inteiro (vindo da nuvem ou de um merge) e redesenha as telas
function applyAndRender(newState) {
  isApplyingCloudUpdate = true;
  try {
    setAppState(newState);
    ensurePlanProgressIntegrity();
    persistLocal();
  } finally {
    isApplyingCloudUpdate = false;
  }
  applyUserTheme();
  renderActiveWorkout();
  renderModulesTab();
  renderCatalog();
  renderHistoryTab();
}

function updateCloudAuthUI(statusMessage = null) {
  const syncBadge = document.getElementById("cloudSyncStatusBadge");
  const histTitle = document.getElementById("historyCloudTitle");
  const histBadge = document.getElementById("historyCloudBadge");
  const histDesc = document.getElementById("historyCloudDesc");
  const histUid = document.getElementById("historyCloudUidText");
  const histBtnLabel = document.getElementById("historyGoogleBtnLabel");
  const loggedInPanel = document.getElementById("loggedInProfileQuickPanel");
  const loginFormBox = document.getElementById("cloudModalLoginFormBox");
  const activeModalLabel = document.getElementById("activeAccountModalLabel");
  const lockedTrackLabel = document.getElementById("activeAccountLockedTrackLabel");

  const linkedEmail = appState.cloudAccountEmail || null;
  const displayName = appState.userName || (linkedEmail ? linkedEmail.split("@")[0] : null);
  const currentPlan = getActivePlan();

  const adminBtnEl = document.getElementById("btnAdminAudit");
  if (adminBtnEl) {
    adminBtnEl.classList.toggle("hidden", !isAdminSession(linkedEmail));
  }

  if (linkedEmail && appState.onboardingDone) {
    if (histTitle) histTitle.textContent = `Atleta Conectado: ${displayName} (${linkedEmail})`;
    if (histBadge) {
      histBadge.textContent = "Salvo na Planilha";
      histBadge.className = "px-2 py-0.5 rounded-full text-[10px] font-bold uppercase bg-accent/20 text-accentFg border border-accent/30";
    }
    if (histDesc) {
      histDesc.textContent = "Todos os seus treinos, cargas, evolução por exercício e registros de peso ficam salvos automaticamente na Planilha Google.";
    }
    if (histBtnLabel) histBtnLabel.textContent = "Meu Perfil / Trocar Conta";
    if (loggedInPanel) loggedInPanel.classList.remove("hidden");
    if (loginFormBox) loginFormBox.classList.add("hidden");
    if (activeModalLabel) activeModalLabel.textContent = `${displayName} (${linkedEmail})`;
    if (lockedTrackLabel) {
      lockedTrackLabel.textContent = `Trilha: ${appState.genderProfile} • ${currentPlan ? currentPlan.level : "Iniciante"}`;
    }
  } else {
    if (histTitle) histTitle.textContent = "Sincronização Automática na Nuvem";
    if (histBtnLabel) histBtnLabel.textContent = "Entrar na Conta";
    if (loggedInPanel) loggedInPanel.classList.add("hidden");
    if (loginFormBox) loginFormBox.classList.remove("hidden");
  }

  if (histUid) {
    histUid.textContent = linkedEmail
      ? `Sincronização ativa para: ${linkedEmail}`
      : "Faça login para carregar seus treinos e relatórios.";
  }

  if (syncBadge) {
    syncBadge.innerHTML = `<i class="ph-fill ph-cloud-check text-success"></i><span>${
      escapeHtml(statusMessage || (linkedEmail ? `Nuvem: ${displayName} ✓` : "Não conectado"))
    }</span>`;
  }
}

export async function pushStateToCloud(stateObj) {
  if (isApplyingCloudUpdate) return false;

  const targetState = stateObj || appState;
  cacheUserSnapshot(targetState);

  if (!isCloudConfigured() || !targetState.cloudAccountEmail || !targetState.cloudAccountKey) return false;
  if (needsRelogin) return false;
  if (!cloudSyncReady) {
    scheduleRetry(); // ainda não conferiu a nuvem (ex.: abriu sem internet): confere primeiro, depois envia
    return false;
  }
  if (pushInFlight) {
    pushAgain = true; // há edição nova durante o envio: manda de novo quando terminar
    return false;
  }

  const epoch = sessionEpoch;
  const email = targetState.cloudAccountEmail;
  pushInFlight = true;
  try {
    updateCloudAuthUI("Salvando na Planilha...");
    for (let round = 0; round < 3; round++) {
      if (epoch !== sessionEpoch || appState.cloudAccountEmail !== email) return false;
      const state = appState;
      const sentTs = state.updatedAtTimestamp;
      const payloadState = stripAccountFields(state);
      const res = await callCloud("save", {
        ...accountParams(state),
        state: payloadState,
        baseTimestamp: getBaseTs(email)
      });

      if (epoch !== sessionEpoch || appState.cloudAccountEmail !== email) return false;

      if (res && res.ok) {
        const serverTs = Number(res.updatedAt) || sentTs;
        setBaseTs(email, serverTs);
        if (serverTs > 0 && appState.updatedAtTimestamp <= sentTs) {
          appState.updatedAtTimestamp = serverTs;
          persistLocal();
        }
        needsRetry = false;
        retryAttempt = 0;
        updateCloudAuthUI("Salvo na Planilha ✓");
        return true;
      }
      if (res && res.conflict && res.state) {
        // Outro aparelho salvou depois: une os dois estados e envia o resultado
        const merged = mergeStates(appState, res.state);
        merged.updatedAtTimestamp = Date.now();
        const remoteTs = Number(res.updatedAt) || Number(res.state.updatedAtTimestamp) || 0;
        setBaseTs(email, remoteTs);
        applyAndRender(merged);
        showToast("Dados de outro aparelho foram unidos aos deste. Nada foi perdido.", "info");
        continue;
      }
      handleSaveRefusal(res);
      return false;
    }
    scheduleRetry(); // conflitos em sequência: tenta de novo mais tarde
    return false;
  } catch (err) {
    if (epoch !== sessionEpoch || appState.cloudAccountEmail !== email) return false;
    console.warn("Sem conexão com a Planilha (vai tentar de novo):", err);
    updateCloudAuthUI("Salvo neste aparelho (sem conexão)");
    scheduleRetry();
    return false;
  } finally {
    pushInFlight = false;
    if (pushAgain && epoch === sessionEpoch && appState.cloudAccountEmail === email) {
      pushAgain = false;
      pushStateToCloud(appState);
    }
  }
}

function handleSaveRefusal(res) {
  if (res && res.code === "NEED_V2") {
    needsRelogin = true;
    needsRetry = false;
    updateCloudAuthUI("Entre novamente para sincronizar");
    showToast(res.error || "Entre novamente com e-mail e PIN para continuar sincronizando.", "warning");
    return;
  }
  if (res && (res.code === "CORRUPT_STATE" || res.code === "PIN_PEPPER_MISSING")) {
    needsRetry = false;
    updateCloudAuthUI("Erro crítico na Planilha");
    showToast(res.error || "Erro de integridade na Planilha. Seus dados locais foram preservados.", "warning");
    return;
  }
  if (isRetryableCloudError(res)) {
    updateCloudAuthUI("Servidor ocupado, tentando de novo...");
    scheduleRetry();
    return;
  }
  // PIN inválido, bloqueio por tentativas, estado grande demais...: repetir não resolve
  updateCloudAuthUI("Não salvo na Planilha");
  if (Date.now() - lastSyncErrorToastAt > 30000) {
    lastSyncErrorToastAt = Date.now();
    showToast(
      `Seus dados estão salvos só neste aparelho. A Planilha recusou: ${(res && res.error) || "erro desconhecido"}`,
      "warning"
    );
  }
}

function scheduleRetry() {
  needsRetry = true;
  if (retryTimer) return;
  const delayMs = retryDelaySeconds(retryAttempt++) * 1000;
  retryTimer = setTimeout(() => {
    retryTimer = null;
    if (needsRetry) runRetry();
  }, delayMs);
}

function runRetry() {
  if (cloudSyncReady) {
    pushStateToCloud(appState);
    return;
  }
  // Primeiro confere a nuvem (une os dados); o envio pendente sai ao final dessa conferência
  needsRetry = true;
  initCloudFirebase().then(() => {
    if (cloudSyncReady && needsRetry) pushStateToCloud(appState);
  });
}

function retryNow() {
  if (!needsRetry || initialSyncPending) return;
  if (retryTimer) {
    clearTimeout(retryTimer);
    retryTimer = null;
  }
  retryAttempt = 0;
  runRetry();
}

window.addEventListener("online", retryNow);
document.addEventListener("visibilitychange", () => {
  if (document.visibilityState === "visible") retryNow();
});

function scheduleCloudSync(stateObj) {
  if (initialSyncPending) {
    pushQueuedWhilePending = true;
    return;
  }
  if (syncDebounceTimer) clearTimeout(syncDebounceTimer);
  syncDebounceTimer = setTimeout(() => {
    syncDebounceTimer = null;
    pushStateToCloud(stateObj);
  }, 500);
}

registerCloudSyncHandler(scheduleCloudSync);

export async function forceCloudSyncNow() {
  if (!isCloudConfigured()) {
    showToast("Sincronização em nuvem não está configurada neste ambiente.", "info");
    return;
  }
  const ok = await pushStateToCloud(appState);
  if (ok) {
    showToast("Treinos, pesos e relatório sincronizados na Planilha Google!", "success");
  }
}

export function handleGoogleAuthAction() {
  const emailInput = document.getElementById("modalCloudEmailInput");
  const nameInput = document.getElementById("modalCloudNameInput");
  const wQuick = document.getElementById("quickProfileWeightInput");
  const hQuick = document.getElementById("quickProfileHeightInput");
  const gQuick = document.getElementById("quickProfileGoalSelect");

  if (emailInput && appState.cloudAccountEmail) emailInput.value = appState.cloudAccountEmail;
  if (nameInput && appState.userName) nameInput.value = appState.userName;
  if (wQuick) wQuick.value = appState.userWeight || "";
  if (hQuick) hQuick.value = appState.userHeight || "";
  if (gQuick) gQuick.value = appState.userGoal || "Definição";

  if (typeof applyUserTheme === "function") applyUserTheme();
  if (typeof renderProfileWeekdaysSelector === "function") renderProfileWeekdaysSelector();
  updateCloudAuthUI();
  document.getElementById("cloudLoginModal").classList.remove("hidden");
}

export function closeCloudLoginModal() {
  document.getElementById("cloudLoginModal").classList.add("hidden");
}

export async function saveQuickProfileMeasures() {
  const wVal = document.getElementById("quickProfileWeightInput")?.value.trim();
  const hVal = document.getElementById("quickProfileHeightInput")?.value.trim();
  const gVal = document.getElementById("quickProfileGoalSelect")?.value || "Definição";

  if (wVal && !isValidWeightKg(wVal)) {
    showToast("Informe um peso válido em kg (entre 25 e 300).", "warning");
    return;
  }
  if (hVal && !isValidHeightCm(hVal)) {
    showToast("Informe uma altura válida em cm (entre 100 e 250).", "warning");
    return;
  }
  if (hVal) appState.userHeight = hVal;
  appState.userGoal = gVal;

  if (wVal) {
    recordBodyWeightInTimeline(wVal, "Atualização no Perfil");
  }

  saveState();
  const synced = await pushStateToCloud(appState);
  renderActiveWorkout();
  renderHistoryTab();
  closeCloudLoginModal();
  showToast(
    synced
      ? "Medidas e peso salvos no Relatório e na Planilha Google!"
      : "Medidas e peso salvos neste aparelho!",
    "success"
  );
}

export function logoutOrSwitchAccount() {
  openCustomDialog(
    "Trocar de Usuário / Sair",
    "Deseja sair da conta atual neste aparelho para entrar com outro usuário? Todos os dados já estão salvos na Planilha Google.",
    () => {
      const leavingEmail = appState.cloudAccountEmail;
      sessionEpoch++;
      clearSyncTimersAndFlags();
      cloudSyncReady = false;
      needsRelogin = false;
      setAdminSession(null, false);
      setIsNewUserSetupFlow(false);
      if (leavingEmail) setBaseTs(leavingEmail, 0);
      setAppState(blankState());
      saveState(true);
      closeCloudLoginModal();
      updateCloudAuthUI("Aguardando Login");
      renderActiveWorkout();
      renderHistoryTab();
      openOnboardingWizard(0);
      showToast("Sessão encerrada. Digite o Nome, E-mail e PIN do atleta.", "info");
    }
  );
}

export async function handleEmailCloudSyncLogin(source = "wizard") {
  const nameEl = document.getElementById(source === "wizard" ? "wizCloudNameInput" : "modalCloudNameInput");
  const emailEl = document.getElementById(source === "wizard" ? "wizCloudEmailInput" : "modalCloudEmailInput");
  const pinEl = document.getElementById(source === "wizard" ? "wizCloudPinInput" : "modalCloudPinInput");

  const email = (emailEl?.value || "").trim().toLowerCase();
  const pin = (pinEl?.value || "").trim();
  const userName = (nameEl?.value || "").trim() || email.split("@")[0];

  if (!email || !email.includes("@")) {
    showToast("Digite um e-mail válido (ex: seuemail@gmail.com).", "warning");
    return;
  }
  if (!pin || pin.length < 4) {
    showToast("Digite um PIN de pelo menos 4 dígitos para proteger sua conta.", "warning");
    return;
  }

  const vaultKey = buildLegacyVaultKey(email, pin);
  const keyV2 = await derivePinKeyV2(email, pin);

  if (isCloudConfigured() && !keyV2) {
    showToast("Seu navegador não suporta criptografia segura (use HTTPS ou um navegador atualizado) para entrar na nuvem.", "warning");
    updateCloudAuthUI("HTTPS necessário para login");
    return;
  }

  // 1. Consulta a Planilha Google Oficial para verificar se o usuário já existe lá
  let networkFailed = false;
  if (isCloudConfigured()) {
    try {
      const hasLocalDataToMigrate = !appState.cloudAccountEmail && appState.onboardingDone && appState.levelLocked;
      const loginInitialState = hasLocalDataToMigrate
        ? stripAccountFields({ ...appState, userName })
        : { onboardingDone: false, levelLocked: false, userName };

      updateCloudAuthUI("Verificando na Planilha...");
      showToast("Verificando seu cadastro na Planilha Google...", "info");
      const resJson = await callCloud("login", {
        email,
        userName,
        key: vaultKey,
        keyV2,
        state: loginInitialState
      });

      if (!resJson.ok) {
        showToast(resJson.error || "PIN incorreto ou erro ao consultar a planilha.", "warning");
        updateCloudAuthUI("Erro de Login");
        return;
      }

      const isDifferentAccount = appState.cloudAccountEmail && appState.cloudAccountEmail !== email;
      if (isDifferentAccount) {
        sessionEpoch++;
        clearSyncTimersAndFlags();
      }
      needsRelogin = false;
      cloudSyncReady = true; // a nuvem respondeu: dados deste login já estão alinhados com ela
      // Quem é admin é decidido pelo servidor (resposta de login com isAdmin)
      setAdminSession(email, resJson.isAdmin === true);

      const hasCompletedSetupInSheet =
        !resJson.isNewUser &&
        resJson.state &&
        Boolean(resJson.state.onboardingDone && resJson.state.levelLocked);

      const account = { cloudAccountEmail: email, cloudAccountKey: vaultKey, cloudAccountKeyV2: keyV2 };

      if (hasCompletedSetupInSheet) {
        let nextState;
        let pushAfter = false;
        if (appState.cloudAccountEmail === email) {
          // Mesma conta voltando a entrar neste aparelho: une, para não perder o que só existe aqui
          nextState = {
            ...mergeStates(appState, resJson.state),
            ...account,
            userName: resJson.userName || resJson.state.userName || userName,
            onboardingDone: true,
            levelLocked: true
          };
          if (differsFromCloud(nextState, resJson.state)) {
            nextState.updatedAtTimestamp = Date.now();
            pushAfter = true;
          }
        } else {
          // Conta diferente: parte de blankState para não misturar dados da conta anterior
          nextState = blankState({
            ...resJson.state,
            ...account,
            userName: resJson.userName || resJson.state.userName || userName,
            onboardingDone: true,
            levelLocked: true
          });
        }
        setIsNewUserSetupFlow(false);
        setBaseTs(email, Number(resJson.updatedAt) || Number(resJson.state.updatedAtTimestamp) || 0);
        applyAndRender(nextState);
        cacheUserSnapshot(appState);

        updateCloudAuthUI("Sincronizado da Planilha ✓");
        closeCloudLoginModal();
        closeOnboardingWizard();
        showToast(`Bem-vindo de volta, ${appState.userName}! Seus treinos e relatórios foram carregados!`, "success");
        if (pushAfter) pushStateToCloud(appState);
        return;
      }

      // Se o aparelho já tinha um treino configurado sem conta (uso sem nuvem ou backup importado),
      // os dados já foram enviados no próprio login (evita janela de perda por debounce de 500ms).
      if (hasLocalDataToMigrate) {
        const serverTs = Number(resJson.updatedAt) || Number(resJson.state?.updatedAtTimestamp) || Date.now();
        setIsNewUserSetupFlow(false);
        setBaseTs(email, serverTs);
        setAppState({ ...appState, userName, ...account, updatedAtTimestamp: serverTs });
        persistLocal();
        cacheUserSnapshot(appState);
        updateCloudAuthUI("Sincronizando histórico...");
        closeCloudLoginModal();
        closeOnboardingWizard();
        renderActiveWorkout();
        renderModulesTab();
        renderCatalog();
        renderHistoryTab();
        showToast(`Conta criada! Os treinos deste aparelho agora estão na sua conta, ${userName}.`, "success");
        // Envia imediatamente para popular as abas Historico_Treinos e Historico_Peso
        pushStateToCloud(appState);
        return;
      }

      // Caso contrário, limpa qualquer cache local antigo deste e-mail e abre as etapas iniciais do zero.
      try { localStorage.removeItem(`BALESTRIN_60D_USER_${email}`); } catch (e) {}
      setBaseTs(email, Number(resJson.updatedAt) || 0);
      setIsNewUserSetupFlow(true);
      setAppState(blankState({ userName, ...account }));
      saveState(true);
      closeCloudLoginModal();
      renderActiveWorkout();
      renderHistoryTab();
      openOnboardingWizard(1);
      showToast(`Olá, ${userName}! Configure seu treino inicial abaixo (aparecerá só esta vez).`, "success");
      return;
    } catch (err) {
      networkFailed = true;
      console.warn("Aviso ao consultar Planilha Google (testando cache local):", err);
    }
  }

  // 2. Fallback: Verifica se este atleta já existe no cache deste aparelho (caso esteja em preview/offline)
  try {
    const cachedRaw = localStorage.getItem(`BALESTRIN_60D_USER_${email}`);
    if (cachedRaw) {
      const cachedState = JSON.parse(cachedRaw);
      const hasV2Cached = Boolean(cachedState.cloudAccountKeyV2);
      const keyMismatch = hasV2Cached
        ? !keyV2 || cachedState.cloudAccountKeyV2 !== keyV2
        : Boolean(cachedState.cloudAccountKey && cachedState.cloudAccountKey !== vaultKey);
      if (keyMismatch) {
        showToast("PIN incorreto para este e-mail!", "warning");
        return;
      }
      if (cachedState.onboardingDone && cachedState.levelLocked) {
        if (appState.cloudAccountEmail && appState.cloudAccountEmail !== email) {
          sessionEpoch++;
          clearSyncTimersAndFlags();
        }
        setIsNewUserSetupFlow(false);
        setAppState(blankState({
          ...cachedState,
          userName: cachedState.userName || userName,
          cloudAccountEmail: email,
          cloudAccountKey: vaultKey,
          cloudAccountKeyV2: keyV2,
          onboardingDone: true,
          levelLocked: true
        }));
        ensurePlanProgressIntegrity();
        // Dados vindos do cache local não são edição nova: não atualiza updatedAtTimestamp nem força push antes de conferir a nuvem
        persistLocal();
        updateCloudAuthUI("Perfil Carregado (offline)");
        closeCloudLoginModal();
        closeOnboardingWizard();
        renderActiveWorkout();
        renderModulesTab();
        renderCatalog();
        renderHistoryTab();
        showToast(`Bem-vindo de volta, ${appState.userName}! (modo offline)`, "success");
        return;
      }
    }
  } catch (e) {}

  // Se a nuvem está configurada mas falhou por rede e não havia cache local compatível, não força onboarding
  if (isCloudConfigured() && networkFailed) {
    showToast("Sem conexão para verificar sua conta na Planilha. Tente novamente quando estiver online.", "warning");
    updateCloudAuthUI("Sem conexão para login");
    return;
  }

  // Modo exclusivamente local (VITE_GAS_URL não configurada)
  setIsNewUserSetupFlow(true);
  appState.userName = userName;
  appState.cloudAccountEmail = email;
  appState.cloudAccountKey = vaultKey;
  appState.cloudAccountKeyV2 = keyV2;
  appState.onboardingDone = false;
  appState.levelLocked = false;
  saveState();
  closeCloudLoginModal();
  document.getElementById("onboardingWizardModal").classList.remove("hidden");
  goToWizardStep(1);
  showToast(`Primeiro acesso de ${userName}! Escolha seu perfil inicial (aparecerá apenas esta vez).`, "success");
}

export async function initCloudFirebase() {
  updateCloudAuthUI(appState.cloudAccountEmail ? `Nuvem: ${appState.userName || appState.cloudAccountEmail.split("@")[0]} ✓` : "Aguardando Login");

  // Se o usuário já estava logado neste aparelho, verifica na Planilha Google ao abrir o app:
  // - Se o Admin apagou a linha dele (ou limpou a coluna L), reseta o aparelho e abre configuração inicial.
  // - Se o JSON na planilha estiver corrompido (CORRUPT_STATE), preserva os dados locais e avisa.
  // - Se os dados existem na planilha, UNE com os dados deste aparelho e envia só se houver novidade.
  if (appState.cloudAccountEmail && !appState.onboardingDone) cloudSyncReady = true; // cadastro em andamento: nada a conferir
  if (isCloudConfigured() && appState.cloudAccountEmail && appState.cloudAccountKey && appState.onboardingDone) {
    const epoch = sessionEpoch;
    initialSyncPending = true;
    try {
      const savedEmail = appState.cloudAccountEmail;
      const savedName = appState.userName || savedEmail.split("@")[0];
      const resJson = await callCloud("login", {
        ...accountParams(),
        userName: savedName,
        state: { onboardingDone: false, levelLocked: false, userName: savedName }
      });

      if (epoch !== sessionEpoch || appState.cloudAccountEmail !== savedEmail) return;

      if (resJson && resJson.code === "NEED_V2") {
        needsRelogin = true;
        needsRetry = false;
        updateCloudAuthUI("Entre novamente para sincronizar");
        showToast(resJson.error || "Entre novamente com e-mail e PIN para continuar sincronizando.", "warning");
      } else if (resJson && (resJson.code === "CORRUPT_STATE" || resJson.code === "PIN_PEPPER_MISSING")) {
        needsRetry = false;
        pushQueuedWhilePending = false;
        updateCloudAuthUI("Erro crítico na Planilha");
        showToast(resJson.error || "Erro de integridade na Planilha. Seus dados locais foram preservados.", "warning");
      } else if (resJson && resJson.ok) {
        cloudSyncReady = true;
        setAdminSession(savedEmail, resJson.isAdmin === true);
        const stillConfiguredInSheet =
          !resJson.isNewUser &&
          resJson.state &&
          Boolean(resJson.state.onboardingDone && resJson.state.levelLocked);

        if (!stillConfiguredInSheet) {
          // O Admin apagou a linha do usuário na planilha (ou limpou o JSON na coluna L): força recadastro!
          try { localStorage.removeItem(`BALESTRIN_60D_USER_${savedEmail}`); } catch (e) {}
          setBaseTs(savedEmail, 0);
          setIsNewUserSetupFlow(true);
          setAppState(blankState({
            userName: savedName,
            cloudAccountEmail: savedEmail,
            cloudAccountKey: appState.cloudAccountKey,
            cloudAccountKeyV2: appState.cloudAccountKeyV2
          }));
          saveState(true);
          renderActiveWorkout();
          renderHistoryTab();
          openOnboardingWizard(1);
          showToast("Seu perfil foi resetado pelo administrador. Preencha seus dados iniciais novamente!", "info");
          pushQueuedWhilePending = false; // não envia de volta o estado em branco
          return;
        }

        // UNE os dois lados: o perfil vem do mais recente e os treinos/pesos/cargas dos dois.
        const cloudState = resJson.state;
        const merged = {
          ...mergeStates(appState, cloudState),
          cloudAccountEmail: savedEmail,
          onboardingDone: true,
          levelLocked: true
        };
        const remoteTs = Number(resJson.updatedAt) || Number(cloudState.updatedAtTimestamp) || 0;
        setBaseTs(savedEmail, remoteTs);
        if (differsFromCloud(merged, cloudState)) {
          merged.updatedAtTimestamp = Date.now();
          pushQueuedWhilePending = true; // este aparelho tem novidades para a nuvem
        }
        if (differsFromCloud(merged, appState)) {
          applyAndRender(merged);
        } else {
          setAppState({ ...appState, updatedAtTimestamp: merged.updatedAtTimestamp });
          persistLocal();
        }
        cacheUserSnapshot(appState);
        updateCloudAuthUI(pushQueuedWhilePending ? "Sincronizando..." : "Sincronizado da Planilha ✓");
      }
    } catch (e) {
      if (epoch !== sessionEpoch) return;
      console.warn("Não foi possível conferir a Planilha ao abrir (segue com os dados locais):", e);
      scheduleRetry();
    } finally {
      if (epoch === sessionEpoch) {
        initialSyncPending = false;
        if (pushQueuedWhilePending) {
          pushQueuedWhilePending = false;
          pushStateToCloud(appState);
        }
      }
    }
  }
}
