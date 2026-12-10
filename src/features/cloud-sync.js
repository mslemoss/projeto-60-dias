/**
 * Sincronização multiusuário com Google Planilhas
 */

import {
  ensurePlanProgressIntegrity,
  getActivePlan,
  recordBodyWeightInTimeline
} from "../core/profile.js";
import { isAdminSession, setAdminSession } from "../core/admin-session.js";
import { appState, setAppState } from "../core/state.js";
import { persistLocal, saveState } from "../core/storage.js";
import { applyUserTheme } from "../core/theme.js";
import { openCustomDialog, showToast } from "../core/ui.js";
import { GAS_URL } from "../config.js";
import { escapeHtml, isValidHeightCm, isValidWeightKg } from "../core/utils.js";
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

let cloudDb = null;
let cloudAuth = null;
let currentCloudUser = null;
let isApplyingCloudUpdate = false;
let syncDebounceTimer = null;
// Enquanto o app confere a nuvem na abertura, nada é enviado: senão os dados locais (possivelmente
// antigos) sobrescreveriam o que outro aparelho já salvou.
let initialSyncPending = false;
let pushQueuedWhilePending = false;
let lastSyncErrorToastAt = 0;

function getConfiguredGasUrl() {
  return GAS_URL;
}

function buildCloudVaultKey(email, pin) {
  const cleanEmail = String(email || "").trim().toLowerCase().replace(/[^a-z0-9@._-]/g, "");
  const cleanPin = String(pin || "").trim();
  let hash = 5381;
  const combined = `${cleanEmail}::balestrin60d::${cleanPin}`;
  for (let i = 0; i < combined.length; i++) {
    hash = (hash * 33) ^ combined.charCodeAt(i);
  }
  const safeEmailPrefix = cleanEmail.replace(/[^a-z0-9]/g, "_").slice(0, 28);
  return `vault_${safeEmailPrefix}_${(hash >>> 0).toString(16)}`;
}

function updateCloudAuthUI(user, statusMessage = null) {
  const topBtnText = null;
  const topBtnIcon = null;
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

  const linkedEmail = appState.cloudAccountEmail || user?.email || null;
  const displayName = appState.userName || (linkedEmail ? linkedEmail.split("@")[0] : null);
  const currentPlan = getActivePlan();

  const adminBtnEl = document.getElementById("btnAdminAudit");
  if (adminBtnEl) {
    adminBtnEl.classList.toggle("hidden", !isAdminSession(linkedEmail));
  }

  if (linkedEmail && appState.onboardingDone) {
    if (topBtnText) topBtnText.textContent = displayName;
    if (topBtnIcon) topBtnIcon.className = "ph-fill ph-cloud-check text-success text-sm";
    if (histTitle) histTitle.textContent = `Atleta Conectado: ${displayName} (${linkedEmail})`;
    if (histBadge) {
      histBadge.textContent = "Salvo na Planilha";
      histBadge.className = "px-2 py-0.5 rounded-full text-[10px] font-bold uppercase bg-accent/20 text-accent border border-accent/30";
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
    if (topBtnText) topBtnText.textContent = "Entrar Google";
    if (topBtnIcon) topBtnIcon.className = "ph-fill ph-cloud-arrow-up text-accent2 text-sm";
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
  if (isApplyingCloudUpdate) return;

  if (stateObj.cloudAccountEmail) {
    try {
      localStorage.setItem(
        `BALESTRIN_60D_USER_${stateObj.cloudAccountEmail}`,
        JSON.stringify(stateObj)
      );
    } catch (e) {}
  }

  const gasUrl = getConfiguredGasUrl();
  if (gasUrl && stateObj.cloudAccountEmail && stateObj.cloudAccountKey) {
    try {
      updateCloudAuthUI(currentCloudUser, "Salvando na Planilha...");
      const resp = await fetch(gasUrl, {
        method: "POST",
        headers: { "Content-Type": "text/plain;charset=utf-8" },
        body: JSON.stringify({
          action: "save",
          email: stateObj.cloudAccountEmail,
          userName: stateObj.userName || stateObj.cloudAccountEmail.split("@")[0],
          pinHash: stateObj.cloudAccountKey,
          state: stateObj
        }),
        redirect: "follow"
      });
      const resJson = await resp.json();
      if (resJson && resJson.ok) {
        updateCloudAuthUI(currentCloudUser, "Salvo na Planilha ✓");
        return;
      }
      // O servidor recusou (PIN inválido, bloqueio por tentativas, estado grande demais...)
      updateCloudAuthUI(currentCloudUser, "Não salvo na Planilha");
      if (Date.now() - lastSyncErrorToastAt > 30000) {
        lastSyncErrorToastAt = Date.now();
        showToast(
          `Seus dados estão salvos só neste aparelho. A Planilha recusou: ${(resJson && resJson.error) || "erro desconhecido"}`,
          "warning"
        );
      }
    } catch (err) {
      console.warn("Aviso ao sincronizar com Google Planilhas:", err);
      updateCloudAuthUI(currentCloudUser, "Salvo Localmente");
    }
  }
}

window.syncStateToCloud = function (stateObj) {
  if (initialSyncPending) {
    pushQueuedWhilePending = true;
    return;
  }
  if (syncDebounceTimer) clearTimeout(syncDebounceTimer);
  syncDebounceTimer = setTimeout(() => {
    pushStateToCloud(stateObj);
  }, 500);
};

window.forceCloudSyncNow = async function () {
  await pushStateToCloud(appState);
  showToast("Treinos, pesos e relatório sincronizados na Planilha Google!", "success");
};

window.handleGoogleAuthAction = function () {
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

  if (typeof applyUserTheme === 'function') applyUserTheme();
  if (typeof renderProfileWeekdaysSelector === 'function') renderProfileWeekdaysSelector();
  updateCloudAuthUI(currentCloudUser);
  document.getElementById("cloudLoginModal").classList.remove("hidden");
};

window.closeCloudLoginModal = function () {
  document.getElementById("cloudLoginModal").classList.add("hidden");
};

window.saveQuickProfileMeasures = async function () {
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
  await pushStateToCloud(appState);
  renderActiveWorkout();
  renderHistoryTab();
  closeCloudLoginModal();
  showToast("Medidas e peso salvos no Relatório e na Planilha Google!", "success");
};

window.logoutOrSwitchAccount = function () {
  openCustomDialog(
    "Trocar de Usuário / Sair",
    "Deseja sair da conta atual neste aparelho para entrar com outro usuário? Todos os dados já estão salvos na Planilha Google.",
    () => {
      setAdminSession(null, false);
      setIsNewUserSetupFlow(false);
      setAppState({
        onboardingDone: false,
        levelLocked: false,
        userName: "",
        cloudAccountEmail: "",
        cloudAccountKey: "",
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
        customVideos: {},
        activeSessionLogs: {},
        exerciseHistory: {},
        exerciseLoadHistory: {},
        completedWorkouts: [],
        workoutSessionStartTime: null,
        reviewTodayAnyway: false,
        updatedAtTimestamp: Date.now()
      });
      saveState(true);
      closeCloudLoginModal();
      updateCloudAuthUI(null, "Aguardando Login");
      renderActiveWorkout();
      renderHistoryTab();
      openOnboardingWizard(0);
      showToast("Sessão encerrada. Digite o Nome, E-mail e PIN do atleta.", "info");
    }
  );
};

window.handleEmailCloudSyncLogin = async function (source = "wizard") {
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

  const vaultKey = buildCloudVaultKey(email, pin);
  const gasUrl = getConfiguredGasUrl();

  // 1. Consulta a Planilha Google Oficial para verificar se o usuário já existe lá
  if (gasUrl) {
    try {
      updateCloudAuthUI(currentCloudUser, "Verificando na Planilha...");
      showToast("Verificando seu cadastro na Planilha Google...", "info");
      const resp = await fetch(gasUrl, {
        method: "POST",
        headers: { "Content-Type": "text/plain;charset=utf-8" },
        body: JSON.stringify({
          action: "login",
          email: email,
          userName: userName,
          pinHash: vaultKey,
          state: {
            onboardingDone: false,
            levelLocked: false,
            userName: userName,
            cloudAccountEmail: email,
            cloudAccountKey: vaultKey
          }
        }),
        redirect: "follow"
      });
      const resJson = await resp.json();

      if (!resJson.ok) {
        showToast(resJson.error || "PIN incorreto ou erro ao consultar a planilha.", "warning");
        updateCloudAuthUI(currentCloudUser, "Erro de Login");
        return;
      }

      // Quem é admin é decidido pelo servidor (resposta de login com isAdmin)
      setAdminSession(email, resJson.isAdmin === true);

      const hasCompletedSetupInSheet =
        !resJson.isNewUser &&
        resJson.state &&
        Boolean(resJson.state.onboardingDone && resJson.state.levelLocked);

      if (hasCompletedSetupInSheet) {
        // O USUÁRIO JÁ EXISTE NA PLANILHA! Carrega tudo e vai direto para o treino (sem mostrar escolha de Masculino/Feminino, Peso/Altura ou Nível)
        isApplyingCloudUpdate = true;
        setIsNewUserSetupFlow(false);
        setAppState({
          ...appState,
          ...resJson.state,
          userName: resJson.userName || resJson.state.userName || userName,
          cloudAccountEmail: email,
          cloudAccountKey: vaultKey,
          onboardingDone: true,
          levelLocked: true
        });
        ensurePlanProgressIntegrity();
        persistLocal();
        isApplyingCloudUpdate = false;
        applyUserTheme();

        updateCloudAuthUI(currentCloudUser, "Sincronizado da Planilha ✓");
        closeCloudLoginModal();
        closeOnboardingWizard();
        renderActiveWorkout();
        renderModulesTab();
        renderCatalog();
        renderHistoryTab();
        showToast(`Bem-vindo de volta, ${appState.userName}! Seus treinos e relatórios foram carregados!`, "success");
        return;
      } else {
        // O USUÁRIO NÃO EXISTE NA PLANILHA (OU FOI RESETADO PELO ADMIN NA PLANILHA)!
        // Se o aparelho já tinha um treino configurado sem conta (uso sem nuvem ou backup importado),
        // esses dados passam para a conta nova em vez de serem apagados.
        if (!appState.cloudAccountEmail && appState.onboardingDone && appState.levelLocked) {
          setIsNewUserSetupFlow(false);
          setAppState({ ...appState, userName, cloudAccountEmail: email, cloudAccountKey: vaultKey });
          saveState();
          updateCloudAuthUI(currentCloudUser, "Salvando na Planilha...");
          closeCloudLoginModal();
          closeOnboardingWizard();
          renderActiveWorkout();
          renderModulesTab();
          renderCatalog();
          renderHistoryTab();
          showToast(`Conta criada! Os treinos deste aparelho agora estão na sua conta, ${userName}.`, "success");
          return;
        }
        // Caso contrário, limpa qualquer cache local antigo deste e-mail e abre as etapas de Masculino/Feminino, Peso/Altura e Nível do zero.
        try { localStorage.removeItem(`BALESTRIN_60D_USER_${email}`); } catch (e) {}
        setIsNewUserSetupFlow(true);
        setAppState({
          onboardingDone: false,
          levelLocked: false,
          userName: userName,
          cloudAccountEmail: email,
          cloudAccountKey: vaultKey,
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
          customVideos: {},
          activeSessionLogs: {},
          exerciseHistory: {},
          exerciseLoadHistory: {},
          completedWorkouts: [],
          workoutSessionStartTime: null,
          reviewTodayAnyway: false,
          updatedAtTimestamp: Date.now()
        });
        saveState(true);
        closeCloudLoginModal();
        renderActiveWorkout();
        renderHistoryTab();
        openOnboardingWizard(1);
        showToast(`Olá, ${userName}! Configure seu treino inicial abaixo (aparecerá só esta vez).`, "success");
        return;
      }
    } catch (err) {
      console.warn("Aviso ao consultar Planilha Google (testando cache local):", err);
    }
  }

  // 2. Fallback: Verifica se este atleta já existe no cache deste aparelho (caso esteja em preview/offline)
  try {
    const cachedRaw = localStorage.getItem(`BALESTRIN_60D_USER_${email}`);
    if (cachedRaw) {
      const cachedState = JSON.parse(cachedRaw);
      if (cachedState.cloudAccountKey && cachedState.cloudAccountKey !== vaultKey) {
        showToast("PIN incorreto para este e-mail!", "warning");
        return;
      }
      if (cachedState.onboardingDone && cachedState.levelLocked) {
        setIsNewUserSetupFlow(false);
        setAppState({
          ...appState,
          ...cachedState,
          userName: cachedState.userName || userName,
          cloudAccountEmail: email,
          cloudAccountKey: vaultKey,
          onboardingDone: true,
          levelLocked: true
        });
        ensurePlanProgressIntegrity();
        saveState();
        updateCloudAuthUI(currentCloudUser, "Perfil Carregado ✓");
        closeCloudLoginModal();
        closeOnboardingWizard();
        renderActiveWorkout();
        renderModulesTab();
        renderCatalog();
        renderHistoryTab();
        showToast(`Bem-vindo de volta, ${appState.userName}!`, "success");
        return;
      }
    }
  } catch (e) {}

  // Se não existia no cache nem na planilha, abre o passo a passo inicial uma única vez
  setIsNewUserSetupFlow(true);
  appState.userName = userName;
  appState.cloudAccountEmail = email;
  appState.cloudAccountKey = vaultKey;
  appState.onboardingDone = false;
  appState.levelLocked = false;
  saveState();
  closeCloudLoginModal();
  document.getElementById("onboardingWizardModal").classList.remove("hidden");
  goToWizardStep(1);
  showToast(`Primeiro acesso de ${userName}! Escolha seu perfil inicial (aparecerá apenas esta vez).`, "success");
};

export async function initCloudFirebase() {
  const gasUrl = getConfiguredGasUrl();
  updateCloudAuthUI(null, appState.cloudAccountEmail ? `Nuvem: ${appState.userName || appState.cloudAccountEmail.split("@")[0]} ✓` : "Aguardando Login");

  // Se o usuário já estava logado neste aparelho, verifica na Planilha Google ao abrir o app:
  // - Se o Admin apagou a linha dele (ou limpou a coluna L JSON_Estado_Completo), reseta o aparelho na hora e abre a escolha de Gênero/Medidas/Nível!
  // - Se os dados existem na planilha, sincroniza a versão mais recente.
  if (gasUrl && appState.cloudAccountEmail && appState.cloudAccountKey && appState.onboardingDone) {
    initialSyncPending = true;
    try {
      const savedEmail = appState.cloudAccountEmail;
      const savedName = appState.userName || savedEmail.split("@")[0];
      const savedKey = appState.cloudAccountKey;
      const resp = await fetch(gasUrl, {
        method: "POST",
        headers: { "Content-Type": "text/plain;charset=utf-8" },
        body: JSON.stringify({
          action: "login",
          email: savedEmail,
          userName: savedName,
          pinHash: savedKey,
          state: {
            onboardingDone: false,
            levelLocked: false,
            userName: savedName,
            cloudAccountEmail: savedEmail,
            cloudAccountKey: savedKey
          }
        }),
        redirect: "follow"
      });
      const resJson = await resp.json();
      if (resJson && resJson.ok) {
        setAdminSession(savedEmail, resJson.isAdmin === true);
        const stillConfiguredInSheet =
          !resJson.isNewUser &&
          resJson.state &&
          Boolean(resJson.state.onboardingDone && resJson.state.levelLocked);

        if (!stillConfiguredInSheet) {
          // O Admin apagou a linha do usuário na planilha (ou limpou o JSON na coluna L): força recadastro!
          try { localStorage.removeItem(`BALESTRIN_60D_USER_${savedEmail}`); } catch (e) {}
          setIsNewUserSetupFlow(true);
          setAppState({
            onboardingDone: false,
            levelLocked: false,
            userName: savedName,
            cloudAccountEmail: savedEmail,
            cloudAccountKey: savedKey,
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
            customVideos: {},
            activeSessionLogs: {},
            exerciseHistory: {},
            exerciseLoadHistory: {},
            completedWorkouts: [],
            workoutSessionStartTime: null,
            reviewTodayAnyway: false,
            updatedAtTimestamp: Date.now()
          });
          saveState(true);
          renderActiveWorkout();
          renderHistoryTab();
          openOnboardingWizard(1);
          showToast("Seu perfil foi resetado pelo administrador. Preencha seus dados iniciais novamente!", "info");
          pushQueuedWhilePending = false; // não envia de volta o estado em branco
          return;
        }

        // Vence o mais recente. O carimbo local só muda em edições reais (ver persistLocal),
        // então um aparelho com dados antigos nunca "parece" mais novo que a nuvem.
        const cloudTime = resJson.state.updatedAtTimestamp || 0;
        const localTime = appState.updatedAtTimestamp || 0;
        if (cloudTime > localTime) {
          isApplyingCloudUpdate = true;
          setAppState({
            ...appState,
            ...resJson.state,
            cloudAccountEmail: savedEmail,
            cloudAccountKey: savedKey,
            onboardingDone: true,
            levelLocked: true
          });
          ensurePlanProgressIntegrity();
          persistLocal();
          isApplyingCloudUpdate = false;
          applyUserTheme();
          renderActiveWorkout();
          renderModulesTab();
          renderCatalog();
          renderHistoryTab();
          updateCloudAuthUI(null, "Sincronizado da Planilha ✓");
        } else if (localTime > cloudTime) {
          // Este aparelho tem edições mais novas que a nuvem: envia depois de liberar a fila
          pushQueuedWhilePending = true;
        } else {
          updateCloudAuthUI(null, "Sincronizado da Planilha ✓");
        }
      }
    } catch (e) {
      console.warn("Não foi possível conferir a Planilha ao abrir (segue com os dados locais):", e);
    } finally {
      initialSyncPending = false;
      if (pushQueuedWhilePending) {
        pushQueuedWhilePending = false;
        pushStateToCloud(appState);
      }
    }
  }
}
