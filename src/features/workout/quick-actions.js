/**
 * Atalhos rápidos de treino e Wake Lock (tela acesa)
 */

import { parseDecimal } from "../../core/utils.js";
import { playTimerBeep } from "../../core/audio.js";
import { getActiveDay } from "../../core/profile.js";
import { appState } from "../../core/state.js";
import { saveState } from "../../core/storage.js";
import { showToast } from "../../core/ui.js";
import { renderActiveWorkout } from "./active-workout.js";
import { hintStartIfNeeded } from "./session-clock.js";
import { isTodayWorkoutAlreadyCompleted } from "./set-interactions.js";
import { startRestTimer } from "./timers.js";

// =========================================================================
// ATALHOS RÁPIDOS DE TREINO NO CELULAR & WAKE LOCK (TELA ACESA)
// =========================================================================
export let wakeLockSentinel = null;

// Setter para outros módulos (bindings importados são somente leitura)
export function setWakeLockSentinel(value) {
  wakeLockSentinel = value;
}
export let wakeLockActive = false;

export async function toggleWakeLock() {
  const icon = document.getElementById("wakeLockIcon");
  const text = document.getElementById("wakeLockText");
  const btn = document.getElementById("wakeLockBtn");
  try {
    if (!("wakeLock" in navigator)) {
      showToast("Seu navegador gerencia o brilho da tela automaticamente.", "info");
      return;
    }
    if (wakeLockSentinel) {
      await wakeLockSentinel.release();
      wakeLockSentinel = null;
      wakeLockActive = false;
      if (icon) icon.className = "ph-fill ph-sun-dim text-base text-slate-400";
      if (text) text.textContent = "Tela";
      if (btn) btn.classList.remove("border-accent");
      showToast("Modo Tela Sempre Acesa desativado.", "info");
    } else {
      wakeLockSentinel = await navigator.wakeLock.request("screen");
      wakeLockActive = true;
      if (icon) icon.className = "ph-fill ph-sun text-base text-warning";
      if (text) text.textContent = "Acesa";
      if (btn) btn.classList.add("border-accent");
      wakeLockSentinel.addEventListener("release", () => {
        wakeLockSentinel = null;
      });
      showToast("Tela do celular ficará acesa durante o treino!", "success");
    }
  } catch (e) {
    showToast("Ative a tela acesa tocando novamente durante o treino.", "info");
  }
}

export function scrollToNextPendingExercise() {
  const day = getActiveDay();
  if (!day) return;
  for (const ex of day.exercises) {
    const logs = appState.activeSessionLogs[ex.slotId] || [];
    if (logs.some(s => !s.done)) {
      if (appState.collapsedSlots && appState.collapsedSlots[ex.slotId]) {
        appState.collapsedSlots[ex.slotId] = false;
        renderActiveWorkout();
      }
      const el = document.getElementById(`slot_card_${ex.slotId}`);
      if (el) {
        el.scrollIntoView({ behavior: "smooth", block: "center" });
        showToast(`Focando em: ${ex.name}`, "info");
        return;
      }
    }
  }
  showToast("Todas as séries do dia já foram marcadas! Finalize o treino abaixo.", "success");
}

export function copyFirstSetWeightToAll(slotId, _cleanExerciseName) {
  if (isTodayWorkoutAlreadyCompleted()) {
    showToast("Modo somente leitura: você já concluiu o treino de hoje.", "warning");
    return;
  }
  const logs = appState.activeSessionLogs[slotId];
  if (!logs || logs.length === 0) return;
  const firstWeight = logs[0].weight;
  const firstReps = logs[0].reps;
  if (!firstWeight) {
    showToast("Preencha o peso (kg) na 1ª série primeiro!", "warning");
    return;
  }
  logs.forEach(s => {
    s.weight = firstWeight;
    if (firstReps) s.reps = firstReps;
  });
  saveState();
  renderActiveWorkout();
  showToast(`Carga de ${firstWeight}kg copiada para todas as séries!`, "success");
}

export function bumpAllSetsWeight(slotId, deltaKg, cleanExerciseName) {
  if (isTodayWorkoutAlreadyCompleted()) {
    showToast("Modo somente leitura: você já concluiu o treino de hoje.", "warning");
    return;
  }
  const logs = appState.activeSessionLogs[slotId];
  if (!logs || logs.length === 0) return;
  logs.forEach(s => {
    const cur = parseDecimal(s.weight) || 0;
    s.weight = String(Math.max(0, cur + deltaKg));
  });
  saveState();
  renderActiveWorkout();
  showToast(`+${deltaKg}kg aplicado em todas as séries de ${cleanExerciseName}!`, "success");
}

export function completeAllSetsForSlot(slotId, restSeconds, cleanExerciseName) {
  if (isTodayWorkoutAlreadyCompleted()) {
    showToast("Você já concluiu o treino de hoje! Volte amanhã para registrar a próxima sessão.", "warning");
    return;
  }
  const logs = appState.activeSessionLogs[slotId];
  if (!logs || logs.length === 0) return;
  const allDone = logs.every(s => s.done);
  const nextState = !allDone;
  if (nextState) hintStartIfNeeded();
  else if (appState.collapsedSlots) delete appState.collapsedSlots[slotId]; // desfazer reabre o exercício
  logs.forEach(s => {
    s.done = nextState;
  });
  if (nextState) {
    playTimerBeep("check");
    startRestTimer(restSeconds, `Descanso: ${cleanExerciseName} (Concluído)`);
  }
  saveState();
  renderActiveWorkout();
}
