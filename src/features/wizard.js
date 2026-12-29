/**
 * Wizard de onboarding (login, gênero, medidas, nível, ficha)
 */

import {
  ensurePlanProgressIntegrity,
  getActivePlan,
  recordBodyWeightInTimeline,
  updateGenderButtonsUI
} from "../core/profile.js";
import { callAction } from "../core/dom-actions.js";
import { getShortWorkoutName } from "../core/schedule.js";
import { appState } from "../core/state.js";
import { saveState } from "../core/storage.js";
import { showToast, switchTab } from "../core/ui.js";
import { WEEKDAYS_FULL_PT, isValidHeightCm, isValidWeightKg, parseDecimal } from "../core/utils.js";
import { getEntryPlanIdForLevel, getProgressionRule } from "../data/progression-rules.js";
import { WORKOUT_MODULES } from "../data/workout-modules.js";
import { pushStateToCloud } from "./cloud-sync.js";
import { renderModulesTab } from "./modules-tab.js";
import { renderHistoryTab } from "./report/report-tab.js";
import { renderActiveWorkout } from "./workout/active-workout.js";

/*************************************************************************
 * 14C. LÓGICA DO WIZARD PASSO A PASSO (PASSO 0: LOGIN -> PASSO 1: GÊNERO -> PASSO 2: MEDIDAS -> PASSO 3: NÍVEL)
 *************************************************************************/
let isNewUserSetupFlow = false;

// Setter para outros módulos (bindings importados são somente leitura)
export function setIsNewUserSetupFlow(value) {
  isNewUserSetupFlow = value;
}
let wizardState = {
  step: 0,
  gender: "Masculino",
  weight: "",
  height: "",
  goal: "Definição",
  level: "Iniciante",
  selectedPlanId: "inic_01",
  selectedStartDayId: "d1",
  selectedWeekdays: null
};


// =========================================================================
// DIAS DA SEMANA PERSONALIZADOS POR NÍVEL (100% RETROCOMPATÍVEL)
// =========================================================================
const WEEKDAY_MINI_LABELS = ["Dom", "Seg", "Ter", "Qua", "Qui", "Sex", "Sáb"];

function getLevelScheduleMeta(level, planId) {
  const rule = planId ? getProgressionRule(planId) : null;
  const reqDays = rule && rule.sessionsPerWeek ? rule.sessionsPerWeek : (level === "Adaptação" ? 4 : 5);
  let hint = "";
  let defaultDays = [1, 2, 4, 5];

  if (level === "Adaptação" || reqDays === 4) {
    hint = `Para o nível ${level} você vai precisar de 4 dias na semana (ex: treinar 2 dias seguidos, descansar 1, treinar 2 dias seguidos e descansar 2). Quais serão esses dias?`;
    defaultDays = [1, 2, 4, 5];
  } else if (reqDays === 5) {
    hint = `Para o nível ${level} você vai precisar de 5 dias na semana (ex: treinar 3 dias seguidos, descansar 1, treinar 2 dias seguidos e descansar 1). Quais serão esses dias?`;
    defaultDays = [1, 2, 3, 5, 6];
  } else if (reqDays >= 6) {
    hint = `Para o nível ${level} você vai precisar de 6 dias na semana (6 treinos + 1 dia de descanso). Quais serão esses dias?`;
    defaultDays = [1, 2, 3, 4, 5, 6];
  } else {
    hint = `Para o nível ${level} você vai precisar de ${reqDays} dias de treino na semana. Quais serão esses dias?`;
    defaultDays = [1, 2, 3, 4, 5].slice(0, reqDays);
  }
  return { reqDays, hint, defaultDays };
}

function renderWizardWeekdaysSelector() {
  const box = document.getElementById("wizardWeekdaysButtons");
  const hintEl = document.getElementById("wizardWeekdaysHint");
  const badgeEl = document.getElementById("wizardWeekdaysCountBadge");
  if (!box) return;

  const meta = getLevelScheduleMeta(wizardState.level, wizardState.selectedPlanId);
  if (!Array.isArray(wizardState.selectedWeekdays) || wizardState.selectedWeekdays.length !== meta.reqDays) {
    const savedForLvl = appState.trainingWeekdaysByLevel && appState.trainingWeekdaysByLevel[wizardState.level];
    wizardState.selectedWeekdays = (Array.isArray(savedForLvl) && savedForLvl.length === meta.reqDays)
      ? [...savedForLvl]
      : [...meta.defaultDays];
  }

  if (hintEl) hintEl.textContent = meta.hint;
  if (badgeEl) {
    badgeEl.textContent = `${wizardState.selectedWeekdays.length}/${meta.reqDays} dias`;
  }

  box.innerHTML = WEEKDAY_MINI_LABELS.map((lbl, idx) => {
    const isSel = wizardState.selectedWeekdays.includes(idx);
    return `
      <button type="button" aria-pressed="${isSel ? "true" : "false"}" aria-label="${WEEKDAYS_FULL_PT[idx]}" data-onclick="toggleWizardWeekday(${idx})" class="py-2 rounded-xl border text-[11px] font-bold transition ${
        isSel
          ? "border-accent bg-accent text-white shadow"
          : "border-borderSubtle bg-bgMain text-slate-300 hover:border-slate-500"
      }">
        ${lbl}
      </button>
    `;
  }).join("");
}

export function toggleWizardWeekday(dayIndex) {
  const meta = getLevelScheduleMeta(wizardState.level, wizardState.selectedPlanId);
  if (!Array.isArray(wizardState.selectedWeekdays)) wizardState.selectedWeekdays = [...meta.defaultDays];

  const pos = wizardState.selectedWeekdays.indexOf(dayIndex);
  if (pos !== -1) {
    if (wizardState.selectedWeekdays.length <= 1) return;
    wizardState.selectedWeekdays.splice(pos, 1);
  } else {
    if (wizardState.selectedWeekdays.length >= meta.reqDays) {
      // Substitui o primeiro selecionado para manter sempre o número exato de dias do nível sem travar o usuário
      wizardState.selectedWeekdays.shift();
    }
    wizardState.selectedWeekdays.push(dayIndex);
    wizardState.selectedWeekdays.sort((a, b) => a - b);
  }
  renderWizardWeekdaysSelector();
}

export function renderProfileWeekdaysSelector() {
  const box = document.getElementById("profileWeekdaysButtons");
  const hintEl = document.getElementById("profileWeekdaysHint");
  const badgeEl = document.getElementById("profileWeekdaysCountBadge");
  if (!box) return;

  const plan = getActivePlan();
  const level = plan ? plan.level : "Adaptação";
  const meta = getLevelScheduleMeta(level, plan ? plan.id : null);
  const saved = appState.trainingWeekdaysByLevel && appState.trainingWeekdaysByLevel[level];
  const currentDays = (Array.isArray(saved) && saved.length > 0) ? saved : meta.defaultDays;

  if (hintEl) hintEl.textContent = meta.hint;
  if (badgeEl) badgeEl.textContent = `${currentDays.length}/${meta.reqDays} dias`;

  box.innerHTML = WEEKDAY_MINI_LABELS.map((lbl, idx) => {
    const isSel = currentDays.includes(idx);
    return `
      <button type="button" aria-pressed="${isSel ? "true" : "false"}" aria-label="${WEEKDAYS_FULL_PT[idx]}" data-onclick="toggleProfileWeekday(${idx})" class="py-2 rounded-xl border text-[11px] font-bold transition ${
        isSel
          ? "border-accent bg-accent text-white shadow"
          : "border-borderSubtle bg-bgMain text-slate-300 hover:border-slate-500"
      }">
        ${lbl}
      </button>
    `;
  }).join("");
}

export function toggleProfileWeekday(dayIndex) {
  const plan = getActivePlan();
  const level = plan ? plan.level : "Adaptação";
  const meta = getLevelScheduleMeta(level, plan ? plan.id : null);
  if (!appState.trainingWeekdaysByLevel) appState.trainingWeekdaysByLevel = {};
  let currentDays = Array.isArray(appState.trainingWeekdaysByLevel[level])
    ? [...appState.trainingWeekdaysByLevel[level]]
    : [...meta.defaultDays];

  const pos = currentDays.indexOf(dayIndex);
  if (pos !== -1) {
    if (currentDays.length <= 1) return;
    currentDays.splice(pos, 1);
  } else {
    if (currentDays.length >= meta.reqDays) {
      currentDays.shift();
    }
    currentDays.push(dayIndex);
    currentDays.sort((a, b) => a - b);
  }
  appState.trainingWeekdaysByLevel[level] = currentDays;
  saveState();
  renderProfileWeekdaysSelector();
  renderActiveWorkout();
  showToast(`Dias de treino (${level}) atualizados na agenda!`, "success");
}

export function openOnboardingWizard(startStep = 0) {
  // Se o usuário já existe e já concluiu o cadastro inicial, nunca mais exibe as telas de Masculino/Feminino ou Nível: abre apenas o modal rápido de Perfil/Medidas!
  if (appState.onboardingDone && appState.levelLocked && appState.cloudAccountEmail && !isNewUserSetupFlow) {
    callAction("handleGoogleAuthAction");
    return;
  }
  // Se ainda não fez login, força sempre começar no Passo 0 (Login na Planilha)
  if (!appState.cloudAccountEmail && !isNewUserSetupFlow) {
    startStep = 0;
  }
  const closeBtn = document.getElementById("wizardCloseBtn");
  if (closeBtn) {
    if (!appState.onboardingDone) closeBtn.classList.add("hidden");
    else closeBtn.classList.remove("hidden");
  }
  const currentPlan = getActivePlan();
  wizardState = {
    step: startStep,
    gender: appState.genderProfile || "Masculino",
    weight: appState.userWeight || "",
    height: appState.userHeight || "",
    goal: appState.userGoal || "Definição",
    level: currentPlan ? currentPlan.level : "Iniciante",
    selectedPlanId: appState.activePlanId || "inic_01"
  };

  document.getElementById("wizWeightInput").value = wizardState.weight;
  document.getElementById("wizHeightInput").value = wizardState.height;

  selectWizardGender(wizardState.gender, false);
  selectWizardGoal(wizardState.goal);
  updateWizardBmiPreview();
  selectWizardLevel(wizardState.level);
  goToWizardStep(startStep);

  document.getElementById("onboardingWizardModal").classList.remove("hidden");
}

export function closeOnboardingWizard() {
  document.getElementById("onboardingWizardModal").classList.add("hidden");
}

async function handleWizardGoogleLogin() {
  await callAction("handleGoogleAuthAction");
  // Se após o login na nuvem os dados já vieram preenchidos, fecha o wizard; senão avança para o Passo 1
  if (appState.onboardingDone && appState.levelLocked) {
    closeOnboardingWizard();
  } else {
    goToWizardStep(1);
  }
}

export function goToWizardStep(stepNumber) {
  if (stepNumber > 0 && !isNewUserSetupFlow && (!appState.cloudAccountEmail || (appState.onboardingDone && appState.levelLocked))) {
    showToast("Faça login com seu Nome, E-mail e PIN primeiro para verificarmos seu cadastro na planilha!", "warning");
    stepNumber = 0;
  }
  if (appState.levelLocked && appState.onboardingDone && stepNumber !== 2 && stepNumber !== 0) {
    const lockNotice = document.getElementById("wizardLevelLockedNotice");
    if (lockNotice) lockNotice.classList.remove("hidden");
  }

  wizardState.step = stepNumber;
  const stepTitles = {
    0: "Passo 1 de 4 • Conta & Nuvem",
    1: "Passo 2 de 4 • Perfil de Treino",
    2: "Passo 3 de 4 • Peso, Altura & Cardio",
    3: "Passo 4 de 4 • Nível & Trilha Automática"
  };
  document.getElementById("wizardStepIndicator").textContent = stepTitles[stepNumber] || "Configuração Guiada";

  [0, 1, 2, 3].forEach(n => {
    const sec = document.getElementById(`wizardStep${n}`);
    const bar = document.getElementById(`wizBar${n}`);
    if (sec) {
      if (n === stepNumber) sec.classList.remove("hidden");
      else sec.classList.add("hidden");
    }
    if (bar) {
      bar.className = n <= stepNumber
        ? "h-1.5 rounded-full bg-accent transition-all"
        : "h-1.5 rounded-full bg-slate-800 transition-all";
    }
  });

  if (stepNumber === 3) {
    const lockNotice = document.getElementById("wizardLevelLockedNotice");
    const lvlBtns = document.getElementById("wizardLevelButtonsContainer");
    const finishBtnText = document.getElementById("wizardFinishBtnText");
    if (appState.levelLocked && appState.onboardingDone) {
      if (lockNotice) lockNotice.classList.remove("hidden");
      if (lvlBtns) lvlBtns.classList.add("opacity-50", "pointer-events-none");
      if (finishBtnText) finishBtnText.textContent = "Salvar Novas Medidas";
    } else {
      if (lockNotice) lockNotice.classList.add("hidden");
      if (lvlBtns) lvlBtns.classList.remove("opacity-50", "pointer-events-none");
      if (finishBtnText) finishBtnText.textContent = "Confirmar Nível & Trancar Trilha";
    }
    renderWizardPlansList();
  }
}

export function selectWizardGender(gender, autoAdvance = false) {
  if (appState.levelLocked && appState.onboardingDone) {
    showToast("Sua trilha já está em andamento! Para alterar a trilha, use a opção na aba Histórico.", "info");
    return;
  }
  wizardState.gender = gender;
  const cardMasc = document.getElementById("wizGenderCardMasc");
  const cardFem = document.getElementById("wizGenderCardFem");

  if (gender === "Feminino") {
    cardFem.className = "p-5 rounded-2xl border-2 border-pink-500 bg-pink-500/15 text-left transition flex flex-col justify-between gap-3 group shadow-lg";
    cardMasc.className = "p-5 rounded-2xl border-2 border-borderSubtle bg-bgInput hover:border-accent/50 text-left transition flex flex-col justify-between gap-3 group";
  } else {
    cardMasc.className = "p-5 rounded-2xl border-2 border-accent bg-accent/10 text-left transition flex flex-col justify-between gap-3 group shadow-lg";
    cardFem.className = "p-5 rounded-2xl border-2 border-borderSubtle bg-bgInput hover:border-pink-500/50 text-left transition flex flex-col justify-between gap-3 group";
  }

  wizardState.selectedPlanId = getEntryPlanIdForLevel(wizardState.gender, wizardState.level);
  if (autoAdvance) goToWizardStep(2);
}

export function selectWizardGoal(goal) {
  wizardState.goal = goal;
  const map = {
    "Ganho de Massa": "wizGoalMassa",
    "Definição": "wizGoalDef",
    "Emagrecimento": "wizGoalEmag"
  };
  Object.entries(map).forEach(([gKey, elId]) => {
    const btn = document.getElementById(elId);
    if (!btn) return;
    btn.className = gKey === goal
      ? "wiz-goal-btn p-2.5 rounded-xl border border-accent bg-accent/15 text-accentFg text-xs font-bold text-center transition"
      : "wiz-goal-btn p-2.5 rounded-xl border border-borderSubtle bg-bgInput text-slate-300 text-xs font-bold text-center transition";
  });
  updateWizardBmiPreview();
}

export function updateWizardBmiPreview() {
  const w = parseDecimal(document.getElementById("wizWeightInput").value);
  const h = parseDecimal(document.getElementById("wizHeightInput").value);
  wizardState.weight = w > 0 ? String(w) : "";
  wizardState.height = h > 0 ? String(h) : "";

  const bmiText = document.getElementById("wizBmiText");
  const cardioText = document.getElementById("wizCardioPrescription");

  if (w > 0 && h > 100) {
    const bmi = (w / Math.pow(h / 100, 2)).toFixed(1);
    let status = "Peso adequado";
    if (bmi < 18.5) status = "Abaixo do peso (foco em Superávit Calórico)";
    else if (bmi >= 25 && bmi < 30) status = "Sobrepeso / Recomposição Corporal";
    else if (bmi >= 30) status = "Foco em Redução de % de Gordura";

    bmiText.innerHTML = `Peso: <span class="text-accentFg">${w} kg</span> • Altura: <span class="text-accent2Fg">${h} cm</span> • IMC: <span class="text-warning">${bmi}</span> (${status})`;
  } else {
    bmiText.textContent = "Informe seu peso (kg) e altura (cm) para calcular seu perfil.";
  }

  if (wizardState.goal === "Ganho de Massa") {
    cardioText.textContent = "Prescrição Projeto 60 Dias (5% a 14% BF / Massa): 30 min de cárdio pós-treino (130 a 140 BPM).";
  } else if (wizardState.goal === "Emagrecimento") {
    cardioText.textContent = "Prescrição Projeto 60 Dias (+21% BF / Emagrecimento): 45 a 70 min de cárdio (120 a 140 BPM).";
  } else {
    cardioText.textContent = "Prescrição Projeto 60 Dias (15% a 20% BF / Definição): 45 a 60 min de cárdio (140 a 160 BPM).";
  }
}

export function selectWizardLevel(level) {
  if (appState.levelLocked && appState.onboardingDone) return;
  wizardState.level = level;
  wizardState.selectedPlanId = getEntryPlanIdForLevel(wizardState.gender, level);

  document.querySelectorAll(".wiz-lvl-btn").forEach(btn => {
    const isCurrent = btn.dataset.wizlevel === level;
    btn.className = isCurrent
      ? "wiz-lvl-btn p-3 rounded-xl border-2 border-accent bg-accent/15 text-left transition shadow"
      : "wiz-lvl-btn p-3 rounded-xl border border-borderSubtle bg-bgInput hover:border-slate-500 text-left transition";
  });
  wizardState.selectedWeekdays = null;
  renderWizardWeekdaysSelector();
  renderWizardPlansList();
}

function renderWizardPlansList() {
  const container = document.getElementById("wizardPlansList");
  if (!container) return;

  const entryPlanId = appState.levelLocked && appState.onboardingDone
    ? appState.activePlanId
    : getEntryPlanIdForLevel(wizardState.gender, wizardState.level);

  wizardState.selectedPlanId = entryPlanId;
  const plan = WORKOUT_MODULES.find(m => m.id === entryPlanId) || WORKOUT_MODULES[0];
  const rule = getProgressionRule(plan.id);
  const nextId = rule.nextModuleByGender[wizardState.gender];
  const nextPlan = nextId ? WORKOUT_MODULES.find(m => m.id === nextId) : null;

  // Seletor de qual treino da ficha começa hoje (ex: Peito/Costas/Bíceps ou Pernas/Ombros/Tríceps)
  const startDayIds = plan.days.map(d => d.id);
  if (!startDayIds.includes(wizardState.selectedStartDayId)) {
    wizardState.selectedStartDayId =
      appState.levelLocked && appState.onboardingDone && startDayIds.includes(appState.activeDayId)
        ? appState.activeDayId
        : plan.days[0].id;
  }
  const startDayButtons = plan.days.map(d => {
    const isSel = d.id === wizardState.selectedStartDayId;
    return `
      <button
        type="button"
        data-onclick="selectWizardStartDay('${d.id}')"
        class="w-full px-3 py-2.5 rounded-xl border text-left transition flex items-center justify-between gap-2 ${
          isSel
            ? "border-accent bg-accent/15 text-white"
            : "border-borderSubtle bg-bgInput hover:border-slate-500 text-slate-300"
        }"
      >
        <span class="text-xs font-bold">${getShortWorkoutName(d)}</span>
        <span class="w-5 h-5 rounded-full border flex items-center justify-center shrink-0 ${
          isSel ? "border-accent bg-accent text-white" : "border-slate-600"
        }">${isSel ? '<i class="ph-bold ph-check text-[10px]"></i>' : ""}</span>
      </button>
    `;
  }).join("");

  container.innerHTML = `
    <div class="p-4 rounded-2xl border-2 border-accent bg-accent/10 text-left space-y-2">
      <div class="flex flex-wrap items-center justify-between gap-2">
        <span class="text-xs sm:text-sm font-display font-bold text-accentFg flex items-center gap-1.5">
          <i class="ph-fill ph-play-circle text-base"></i>
          Ficha de Entrada: ${plan.name}
        </span>
        <span class="text-[10px] font-bold uppercase px-2.5 py-0.5 rounded bg-bgMain text-warning border border-warning/30">
          Meta: ${rule.weeks} Semanas (${rule.requiredSessions} treinos)
        </span>
      </div>
      <p class="text-xs text-slate-300">${plan.description}</p>
      <div class="pt-2 border-t border-borderSubtle/60 flex items-center justify-between text-[11px] text-slate-300">
        <span><i class="ph-fill ph-arrow-circle-right text-accent2Fg"></i> Próxima evolução automática:</span>
        <strong class="text-white">${nextPlan ? nextPlan.name : "Ciclo Máximo Avançado PRO"}</strong>
      </div>
    </div>
    <div class="space-y-1.5">
      <span class="text-[10px] font-bold uppercase tracking-wider text-slate-400 block">Começar hoje por qual treino?</span>
      <div class="grid grid-cols-1 gap-1.5">${startDayButtons}</div>
    </div>
  `;
}

export function selectWizardStartDay(dayId) {
  wizardState.selectedStartDayId = dayId;
  renderWizardPlansList();
}

export function finishOnboardingWizard() {
  const newW = document.getElementById("wizWeightInput").value.trim();
  const newH = document.getElementById("wizHeightInput").value.trim();
  if (newW && !isValidWeightKg(newW)) {
    showToast("Informe um peso válido em kg (entre 25 e 300).", "warning");
    return;
  }
  if (newH && !isValidHeightCm(newH)) {
    showToast("Informe uma altura válida em cm (entre 100 e 250).", "warning");
    return;
  }
  appState.userHeight = newH;
  appState.userGoal = wizardState.goal;

  if (newW) {
    const isFirst = !appState.weightTimeline || appState.weightTimeline.length === 0;
    recordBodyWeightInTimeline(newW, isFirst ? "Peso Inicial" : "Atualização de Perfil");
  }

  if (!appState.levelLocked || !appState.onboardingDone) {
    appState.genderProfile = wizardState.gender;
    appState.activePlanId = wizardState.selectedPlanId;
    const chosenPlan = getActivePlan();
    const chosenStartDay = chosenPlan.days.find(d => d.id === wizardState.selectedStartDayId) || chosenPlan.days[0];
    appState.activeDayId = chosenStartDay.id;
    if (!appState.trainingWeekdaysByLevel) appState.trainingWeekdaysByLevel = {};
    if (Array.isArray(wizardState.selectedWeekdays) && wizardState.selectedWeekdays.length > 0) {
      appState.trainingWeekdaysByLevel[chosenPlan.level] = [...wizardState.selectedWeekdays];
    }
    appState.levelLocked = true;
    appState.onboardingDone = true;
    ensurePlanProgressIntegrity();
    showToast(`Iniciando por ${getShortWorkoutName(chosenStartDay)} (${chosenPlan.level})!`, "success");
  } else {
    // Permite também alterar o treino ativo caso o usuário tenha aberto o perfil
    const chosenPlan = getActivePlan();
    if (wizardState.selectedStartDayId && chosenPlan.days.some(d => d.id === wizardState.selectedStartDayId)) {
      appState.activeDayId = wizardState.selectedStartDayId;
    }
    showToast("Medidas e treino atualizados!", "success");
  }

  isNewUserSetupFlow = false;
  saveState();
  pushStateToCloud(appState);
  closeOnboardingWizard();
  updateGenderButtonsUI();
  renderActiveWorkout();
  renderModulesTab();
  renderHistoryTab();
  switchTab("workout");
}
