/**
 * Cronômetros de descanso/execução (baseados em timestamp)
 */

import { playTimerBeep } from "../../core/audio.js";
import { appState } from "../../core/state.js";
import { saveState } from "../../core/storage.js";
import { showToast } from "../../core/ui.js";
import { renderActiveWorkout } from "./active-workout.js";
import { setWakeLockSentinel, wakeLockActive, wakeLockSentinel } from "./quick-actions.js";

// Variáveis do Cronômetro (Suporta Modo EXECUÇÃO de Prancha/Isometria + Modo DESCANSO)
let timerInterval = null;
let timerRemainingSeconds = 0;
let timerTotalSeconds = 60;
let timerIsPaused = false;
let timerCurrentMode = "rest"; // "exercise" (ex: Prancha) ou "rest" (Descanso entre séries)
// Detecta se um exercício é feito apenas com o Peso Corporal (sem carga externa em kg)
export function isBodyweightOnlyExercise(exerciseName = "") {
  const n = exerciseName.toLowerCase().trim();
  return (
    n.includes("flexões de braço") ||
    n.includes("flexão de braço") ||
    n.includes("passadas livres") ||
    n.includes("hiperextensão lombar") ||
    n.includes("abdominal banco reto") ||
    n.includes("abdominal crunch banco reto") ||
    n.includes("abdominal inferior banco reto") ||
    n.includes("abdominal canivete") ||
    n.includes("prancha")
  );
}

// Detecta se uma meta de série é baseada em tempo (ex: "60s", "45s", "90s", "2 min", "1 min") e retorna os segundos
export function parseTimedTargetSeconds(targetMetaStr, exerciseName = "") {
  if (!targetMetaStr) return null;
  const str = String(targetMetaStr).toLowerCase().trim();
  // Ex: "2 min", "1 min"
  const minMatch = str.match(/^(\d+)\s*min/);
  if (minMatch) {
    return parseInt(minMatch[1], 10) * 60;
  }
  // Ex: "45s", "60s", "90s" (cuidado para não confundir "15 (3s iso)" que é repetição com pico)
  const secOnlyMatch = str.match(/^(\d+)\s*s(?:eg)?$/);
  if (secOnlyMatch) {
    return parseInt(secOnlyMatch[1], 10);
  }
  // Se o nome do exercício for Prancha e a meta tiver minutos/segundos
  if (exerciseName.toLowerCase().includes("prancha")) {
    const anyMin = str.match(/(\d+)\s*min/);
    if (anyMin) return parseInt(anyMin[1], 10) * 60;
    const anySec = str.match(/(\d+)\s*s/);
    if (anySec) return parseInt(anySec[1], 10);
    return 60;
  }
  return null;
}

// =========================================================================
// CRONÔMETRO EM SEGUNDO PLANO REAL (BASEADO EM TIMESTAMP Date.now())
// =========================================================================
let timerTargetTimestamp = 0;
let timerOnFinishCallback = null;
let pendingRestTimeout = null;

function clearPendingRestTimeout() {
  if (pendingRestTimeout) {
    clearTimeout(pendingRestTimeout);
    pendingRestTimeout = null;
  }
}

export function triggerVibration(pattern = [220, 100, 220]) {
  try {
    if (navigator.vibrate) navigator.vibrate(pattern);
  } catch (e) {}
}

function syncTimerWithRealClock() {
  if (!timerInterval || timerIsPaused || !timerTargetTimestamp) return;
  const diffMs = timerTargetTimestamp - Date.now();
  timerRemainingSeconds = Math.max(0, Math.ceil(diffMs / 1000));
  updateTimerDisplay();

  if (timerRemainingSeconds <= 0) {
    const finishCb = timerOnFinishCallback;
    timerOnFinishCallback = null;
    clearInterval(timerInterval);
    timerInterval = null;
    if (typeof finishCb === "function") {
      finishCb();
    }
  }
}

document.addEventListener("visibilitychange", () => {
  if (document.visibilityState === "visible") {
    syncTimerWithRealClock();
    if (wakeLockActive && !wakeLockSentinel && "wakeLock" in navigator) {
      navigator.wakeLock.request("screen").then(s => {
        setWakeLockSentinel(s);
        s.addEventListener("release", () => setWakeLockSentinel(null));
      }).catch(() => {});
    }
  }
});

export function startExerciseExecutionTimer(slotId, setIndex, durationSeconds, restSeconds, cleanExerciseName) {
  clearPendingRestTimeout();
  if (timerInterval) clearInterval(timerInterval);
  timerCurrentMode = "exercise";
  timerTotalSeconds = Number(durationSeconds) || 60;
  timerRemainingSeconds = timerTotalSeconds;
  timerTargetTimestamp = Date.now() + timerTotalSeconds * 1000;
  timerIsPaused = false;

  const bar = document.getElementById("floatingTimerBar");
  const card = document.getElementById("floatingTimerCard");
  bar.classList.remove("translate-y-24", "opacity-0");
  card.classList.remove("timer-alarm");
  card.classList.add("timer-glow");

  document.getElementById("timerExerciseContext").textContent = `⏱️ EM EXECUÇÃO: ${cleanExerciseName} (${setIndex + 1}ª Série)`;
  document.getElementById("timerStatusLabel").textContent = "Segure!";
  document.getElementById("timerPauseIcon").className = "ph-fill ph-pause text-base";

  playTimerBeep("check");
  updateTimerDisplay();

  timerOnFinishCallback = () => {
    playTimerBeep("finish");
    triggerVibration([300, 120, 300]);
    if (appState.activeSessionLogs[slotId] && appState.activeSessionLogs[slotId][setIndex]) {
      appState.activeSessionLogs[slotId][setIndex].done = true;
      saveState();
      renderActiveWorkout();
    }
    showToast(`${cleanExerciseName} (${setIndex + 1}ª série) concluída! Iniciando descanso de ${restSeconds}s...`, "success");
    pendingRestTimeout = setTimeout(() => {
      pendingRestTimeout = null;
      startRestTimer(restSeconds, `Descanso pós-${cleanExerciseName} (${setIndex + 1}ª Série)`);
    }, 900);
  };

  timerInterval = setInterval(syncTimerWithRealClock, 250);
}

export function startRestTimer(seconds, contextLabel = "Descanso entre séries") {
  clearPendingRestTimeout();
  if (timerInterval) clearInterval(timerInterval);
  timerCurrentMode = "rest";
  timerTotalSeconds = Number(seconds) || 60;
  timerRemainingSeconds = timerTotalSeconds;
  timerTargetTimestamp = Date.now() + timerTotalSeconds * 1000;
  timerIsPaused = false;

  const bar = document.getElementById("floatingTimerBar");
  const card = document.getElementById("floatingTimerCard");
  bar.classList.remove("translate-y-24", "opacity-0");
  card.classList.remove("timer-alarm");
  card.classList.add("timer-glow");

  document.getElementById("timerExerciseContext").textContent = contextLabel;
  document.getElementById("timerStatusLabel").textContent = "Descanso";
  document.getElementById("timerPauseIcon").className = "ph-fill ph-pause text-base";

  updateTimerDisplay();

  timerOnFinishCallback = () => {
    playTimerBeep("finish");
    triggerVibration([250, 100, 250, 100, 350]);
    card.classList.remove("timer-glow");
    card.classList.add("timer-alarm");
    document.getElementById("timerStatusLabel").textContent = "PRONTO!";
    document.getElementById("timerExerciseContext").textContent = "Tempo esgotado! Bora pra próxima série!";
  };

  timerInterval = setInterval(syncTimerWithRealClock, 250);
}

function updateTimerDisplay() {
  const mins = Math.floor(timerRemainingSeconds / 60);
  const secs = timerRemainingSeconds % 60;
  const formatted = `${String(mins).padStart(2, "0")}:${String(secs).padStart(2, "0")}`;
  document.getElementById("timerDisplayFormatted").textContent = formatted;

  const pct = timerTotalSeconds > 0 ? Math.max(0, (timerRemainingSeconds / timerTotalSeconds) * 100) : 0;
  document.getElementById("timerProgressBar").style.width = `${pct}%`;
}

export function adjustTimer(deltaSeconds) {
  timerRemainingSeconds = Math.max(0, timerRemainingSeconds + deltaSeconds);
  timerTotalSeconds = Math.max(timerTotalSeconds, timerRemainingSeconds);
  timerTargetTimestamp = Date.now() + timerRemainingSeconds * 1000;
  const card = document.getElementById("floatingTimerCard");
  card.classList.remove("timer-alarm");
  card.classList.add("timer-glow");

  if (timerRemainingSeconds > 0 && !timerInterval) {
    startRestTimer(timerRemainingSeconds, document.getElementById("timerExerciseContext").textContent);
  } else {
    updateTimerDisplay();
  }
}

export function togglePauseTimer() {
  timerIsPaused = !timerIsPaused;
  const icon = document.getElementById("timerPauseIcon");
  const status = document.getElementById("timerStatusLabel");
  if (timerIsPaused) {
    icon.className = "ph-fill ph-play text-base text-warning";
    status.textContent = "Pausado";
  } else {
    timerTargetTimestamp = Date.now() + timerRemainingSeconds * 1000;
    icon.className = "ph-fill ph-pause text-base";
    status.textContent = timerCurrentMode === "exercise" ? "Segure!" : "Descanso";
  }
}

export function stopTimer() {
  clearPendingRestTimeout();
  if (timerInterval) {
    clearInterval(timerInterval);
    timerInterval = null;
  }
  timerOnFinishCallback = null;
  const bar = document.getElementById("floatingTimerBar");
  bar.classList.add("translate-y-24", "opacity-0");
}
