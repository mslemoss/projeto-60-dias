/**
 * Interações de séries e cargas
 */

import { playTimerBeep } from "../../core/audio.js";
import {
  ensurePlanProgressIntegrity,
  getActivePlan,
  updateExerciseHistoryRecord
} from "../../core/profile.js";
import { appState } from "../../core/state.js";
import { saveState } from "../../core/storage.js";
import { showToast } from "../../core/ui.js";
import { toLocalIsoDate } from "../../core/utils.js";
import { renderModulesTab } from "../modules-tab.js";
import { renderActiveWorkout } from "./active-workout.js";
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

export function handleSetInputChange(slotId, setIndex, field, value, cleanExerciseName) {
  if (!appState.activeSessionLogs[slotId]) return;
  appState.activeSessionLogs[slotId][setIndex][field] = value;

  // Se o usuário digitou o peso na 1ª série e as próximas estão vazias, preenche automaticamente para agilizar no celular
  if (field === "weight" && setIndex === 0 && value !== "") {
    appState.activeSessionLogs[slotId].forEach((s, idx) => {
      if (idx > 0 && (!s.weight || s.weight === "")) {
        s.weight = value;
      }
    });
  }

  // Se já estava marcada como concluída, atualiza o histórico imediatamente
  const currentSet = appState.activeSessionLogs[slotId][setIndex];
  if (currentSet.done && currentSet.weight) {
    updateExerciseHistoryRecord(cleanExerciseName, currentSet.weight, currentSet.reps);
  }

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
    if (!appState.workoutSessionStartTime) {
      appState.workoutSessionStartTime = Date.now();
    }
    playTimerBeep("check");
    // Atualiza histórico de carga do exercício se houver peso preenchido
    if (setItem.weight && parseFloat(setItem.weight) > 0) {
      updateExerciseHistoryRecord(cleanExerciseName, setItem.weight, setItem.reps);
    }
    // Dispara automaticamente o Cronômetro de Descanso
    startRestTimer(restSeconds, `Descanso: ${cleanExerciseName} (${setIndex + 1}ª Série)`);
  }

  saveState();
  renderActiveWorkout();
}

export function isTodayWorkoutAlreadyCompleted() {
  const todayIso = toLocalIsoDate(new Date());
  return (appState.completedWorkouts || []).some(w => w.isoDate === todayIso);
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
