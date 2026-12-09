/**
 * Cabeçalho: seletores de ficha e dia
 */

import {
  ensurePlanProgressIntegrity,
  getActivePlan,
  updateGenderButtonsUI
} from "../../core/profile.js";
import { getShortWorkoutName } from "../../core/schedule.js";
import { appState } from "../../core/state.js";
import { getProgressionRule } from "../../data/progression-rules.js";
import { WORKOUT_MODULES } from "../../data/workout-modules.js";
import { renderWeeklyAndLastWorkoutTracker, updateAthleteSummaryBanner } from "./weekly-tracker.js";

/*************************************************************************
 * 7. RENDERIZAÇÃO DO CABEÇALHO, PAINEL DE CICLO E TREINO ATIVO
 *************************************************************************/
export function renderHeaderSelectors() {
  ensurePlanProgressIntegrity();
  updateGenderButtonsUI();
  const plan = getActivePlan();
  const rule = getProgressionRule(plan.id);
  const doneSessions = appState.planProgress[plan.id]?.completedSessions || 0;
  const reqSessions = rule.requiredSessions;

  const badge = document.getElementById("activeLevelBadge");
  if (badge) {
    badge.textContent = `${plan.level} • ${appState.genderProfile}`;
  }

  // Cabeçalho de Ficha Bloqueada + Contador de Sessões
  const lockedTitleEl = document.getElementById("lockedPlanHeaderTitle");
  if (lockedTitleEl) {
    lockedTitleEl.textContent = plan.name;
  }
  const counterBadgeEl = document.getElementById("headerCycleCounterBadge");
  if (counterBadgeEl) {
    counterBadgeEl.textContent = `${doneSessions}/${reqSessions} treinos`;
  }

  // Painel de Evolução Automática da Ficha na Aba Treinar
  const weeksLabelEl = document.getElementById("cycleWeeksLabel");
  const currentPlanTitleEl = document.getElementById("cycleCurrentPlanTitle");
  const nextSubtitleEl = document.getElementById("cycleNextPlanSubtitle");
  const sessTextEl = document.getElementById("cycleSessionsProgressText");
  const sessBarEl = document.getElementById("cycleSessionsProgressBar");
  const equivWeekEl = document.getElementById("cycleEquivalentWeekText");
  const nextUnlockEl = document.getElementById("cycleNextUnlockBadge");

  const nextPlanId = rule.nextModuleByGender[appState.genderProfile || "Masculino"];
  const nextPlanObj = nextPlanId ? WORKOUT_MODULES.find(m => m.id === nextPlanId) : null;
  const remaining = Math.max(0, reqSessions - doneSessions);
  const pctCycle = Math.min(100, Math.round((doneSessions / reqSessions) * 100));
  const currentEquivWeek = Math.min(rule.weeks, Math.floor(doneSessions / rule.sessionsPerWeek) + 1);

  if (weeksLabelEl) {
    weeksLabelEl.textContent = `Duração PDF: ${rule.weeks} Semanas (${reqSessions} Treinos)`;
  }
  if (currentPlanTitleEl) {
    currentPlanTitleEl.textContent = plan.name;
  }
  if (nextSubtitleEl) {
    if (nextPlanObj) {
      nextSubtitleEl.innerHTML = `Faltam <strong class="text-neonGreen">${remaining} ${remaining === 1 ? "treino concluído" : "treinos concluídos"}</strong> para avançar automaticamente para <strong class="text-white">${nextPlanObj.name}</strong>. Dias sem treinar não avançam a semana sem execução!`;
    } else {
      nextSubtitleEl.innerHTML = `Você está no topo da trilha (<strong>${plan.level}</strong>)! Complete ciclos de ${reqSessions} sessões para registrar sua maestria.`;
    }
  }
  if (sessTextEl) sessTextEl.textContent = `${doneSessions} / ${reqSessions} sessões (${pctCycle}%)`;
  if (sessBarEl) sessBarEl.style.width = `${pctCycle}%`;
  if (equivWeekEl) equivWeekEl.textContent = `Semana Real Executada: ${currentEquivWeek} de ${rule.weeks}`;
  if (nextUnlockEl) {
    nextUnlockEl.textContent = nextPlanObj ? `Próximo: ${nextPlanObj.level}` : "Nível Máximo PRO";
  }

  const dayContainer = document.getElementById("dayTabsContainer");
  if (dayContainer) {
    dayContainer.innerHTML = plan.days.map(d => {
      const active = d.id === appState.activeDayId;
      const shortWorkoutTitle = getShortWorkoutName(d);
      return `
      <button onclick="handleDayChange('${d.id}')" class="px-3.5 py-2 rounded-xl text-xs font-display font-bold uppercase tracking-wider shrink-0 transition flex items-center gap-1.5 ${
        active
          ? "bg-neonGreen text-bgMain shadow-md shadow-neonGreen/20"
          : "bg-bgCard text-slate-300 border border-borderSubtle hover:border-slate-500"
      }">
        <span>${shortWorkoutTitle}</span>
      </button>
    `;
    }).join("");
  }

  // Atualiza barra resumo de Peso/Altura/IMC e Cardio
  updateAthleteSummaryBanner();
  // Atualiza o painel de Dias da Semana e Último Treino
  renderWeeklyAndLastWorkoutTracker();
}

// Formata nome do dia da semana em português
