/**
 * Interações de séries e cargas
 */

import { playTimerBeep } from "../../core/audio.js";
import { ensurePlanProgressIntegrity, getActivePlan } from "../../core/profile.js";
import { appState } from "../../core/state.js";
import { saveState } from "../../core/storage.js";
import { showToast } from "../../core/ui.js";
import { isStrengthWorkout, toLocalIsoDate } from "../../core/utils.js";
import { renderModulesTab } from "../modules-tab.js";
import { renderActiveWorkout } from "./active-workout.js";
import { hintStartIfNeeded } from "./session-clock.js";
import { startRestTimer } from "./timers.js";

/*************************************************************************
 * 8. INTERAÇÕES DE SÉRIES, CARGAS E CRONÔMETRO DE DESCANSO
 *************************************************************************/
export function handlePlanChange(newPlanId) {
  ensurePlanProgressIntegrity();
  const targetProgress = appState.planProgress[newPlanId];
  if (appState.levelLocked && (!targetProgress || !targetProgress.unlocked) && newPlanId !== appState.activePlanId) {
    showToast("Ficha bloqueada! Complete os treinos obrigatórios da sua ficha atual para evoluir automaticamente.", "warning");
    return;
  }
  appState.activePlanId = newPlanId;
  const plan = getActivePlan();
  appState.activeDayId = plan.days[0].id;
  saveState();
  renderActiveWorkout();
  renderModulesTab();
  showToast(`Visualizando ficha: ${plan.name}`, "info");
}

export function handleDayChange(newDayId) {
  appState.activeDayId = newDayId;
  saveState();
  renderActiveWorkout();
}

export function handleSetInputChange(slotId, setIndex, field, value, _cleanExerciseName) {
  if (isTodayWorkoutAlreadyCompleted()) return;
  if (!appState.activeSessionLogs[slotId]) return;
  // Carga: só dígitos e separador decimal (o campo é texto para aceitar a vírgula do teclado brasileiro)
  if (field === "weight") value = String(value).replace(/[^0-9.,]/g, "");
  else if (field === "reps") value = String(value).replace(/[^0-9a-zA-Z .,+\-()/]/g, "").slice(0, 24);
  appState.activeSessionLogs[slotId][setIndex][field] = value;

  // Se o usuário digitou o peso na 1ª série e as próximas estão vazias, preenche automaticamente para agilizar no celular
  if (field === "weight" && setIndex === 0 && value !== "") {
    appState.activeSessionLogs[slotId].forEach((s, idx) => {
      if (idx > 0 && (!s.weight || s.weight === "")) {
        s.weight = value;
      }
    });
  }

  // Recordes/histórico de carga só são gravados ao finalizar o treino (finish-session.js):
  // gravar a cada tecla fixava erros de digitação (ex.: 1000 em vez de 100) como recorde.
  saveState();
}

export function toggleSetCheck(slotId, setIndex, restSeconds, cleanExerciseName) {
  if (isTodayWorkoutAlreadyCompleted()) {
    showToast("Você já concluiu o treino de hoje! Volte amanhã para registrar a próxima sessão.", "warning");
    return;
  }
  if (!appState.activeSessionLogs[slotId]) return;
  const setItem = appState.activeSessionLogs[slotId][setIndex];
  setItem.done = !setItem.done;

  if (setItem.done) {
    hintStartIfNeeded();
    playTimerBeep("check");
    // Dispara automaticamente o Cronômetro de Descanso
    startRestTimer(restSeconds, `Descanso: ${cleanExerciseName} (${setIndex + 1}ª Série)`);
  }

  saveState();
  renderActiveWorkout();
}

export function isTodayWorkoutAlreadyCompleted() {
  const todayIso = toLocalIsoDate(new Date());
  return (appState.completedWorkouts || []).some(w => w.isoDate === todayIso && isStrengthWorkout(w));
}

export function unlockNextDayPreview() {
  appState.reviewTodayAnyway = true;
  renderActiveWorkout();
  showToast("Modo somente leitura: você já treinou hoje.", "info");
}

export function lockTodayPreview() {
  appState.reviewTodayAnyway = false;
  renderActiveWorkout();
}
