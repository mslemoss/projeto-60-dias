/**
 * Relógio do treino: o tempo só conta depois que o usuário toca em "Iniciar treino".
 * O início fica em appState.workoutSessionStartTime (sobrevive a recarregar a página) e o tempo exibido
 * é sempre calculado pelo relógio real (Date.now() - início), então não perde segundos com a aba em segundo plano.
 */

import { appState } from "../../core/state.js";
import { saveState } from "../../core/storage.js";
import { openCustomDialog, showToast } from "../../core/ui.js";
import { formatDuration } from "../../core/utils.js";

// Um início com mais de 12 h é esquecimento (ex.: iniciou ontem e não finalizou), não treino de verdade
export const STALE_SESSION_SECONDS = 12 * 3600;

let clockInterval = null;

export function isWorkoutSessionRunning() {
  return Number.isFinite(appState.workoutSessionStartTime) && appState.workoutSessionStartTime > 0;
}

export function getWorkoutElapsedSeconds(now = Date.now()) {
  if (!isWorkoutSessionRunning()) return 0;
  return Math.max(0, Math.floor((now - appState.workoutSessionStartTime) / 1000));
}

export function startWorkoutSession() {
  if (isWorkoutSessionRunning()) return;
  appState.workoutSessionStartTime = Date.now();
  saveState();
  renderWorkoutClock();
  showToast("Treino iniciado! O tempo está sendo contado.", "success");
}

export function confirmCancelWorkoutClock() {
  openCustomDialog(
    "Zerar o tempo do treino?",
    "O cronômetro volta a zero e o treino só passa a contar de novo quando você tocar em Iniciar treino. As séries marcadas não mudam.",
    () => {
      resetWorkoutClock();
      showToast("Cronômetro do treino zerado.", "info");
    }
  );
}

export function resetWorkoutClock() {
  appState.workoutSessionStartTime = null;
  saveState();
  renderWorkoutClock();
}

// Aviso discreto ao marcar a 1ª série sem ter iniciado (o app não inicia sozinho para não medir o tempo errado)
export function hintStartIfNeeded() {
  if (!isWorkoutSessionRunning()) {
    showToast("Dica: toque em \"Iniciar treino\" para contar o tempo de treino.", "info");
  }
}

function tick() {
  const valueEl = document.getElementById("workoutClockValue");
  if (!valueEl || !isWorkoutSessionRunning()) {
    stopTicking();
    return;
  }
  valueEl.textContent = formatDuration(getWorkoutElapsedSeconds());
}

function stopTicking() {
  if (clockInterval) {
    clearInterval(clockInterval);
    clockInterval = null;
  }
}

export function renderWorkoutClock() {
  const card = document.getElementById("workoutClockCard");
  if (!card) return;

  if (isWorkoutSessionRunning() && getWorkoutElapsedSeconds() > STALE_SESSION_SECONDS) {
    appState.workoutSessionStartTime = null;
    saveState();
    showToast("O cronômetro de um treino antigo foi descartado. Toque em Iniciar treino para começar.", "warning");
  }

  if (!isWorkoutSessionRunning()) {
    stopTicking();
    card.className = "bg-bgCard border border-accent/40 rounded-2xl p-4 flex flex-col sm:flex-row items-center justify-between gap-3 shadow-lg";
    card.innerHTML = `
      <div class="flex items-center gap-3 text-center sm:text-left">
        <div class="w-11 h-11 rounded-2xl bg-accent/15 border border-accent/40 text-accentFg flex items-center justify-center text-2xl shrink-0">
          <i class="ph-fill ph-timer"></i>
        </div>
        <div>
          <strong class="text-sm sm:text-base text-white block">Tempo de treino</strong>
          <span class="text-xs text-slate-400">Toque em Iniciar quando começar o aquecimento ou a 1ª série.</span>
        </div>
      </div>
      <button data-onclick="startWorkoutSession()" aria-label="Iniciar treino e começar a contar o tempo"
        class="w-full sm:w-auto px-6 py-3 rounded-xl bg-accent hover:bg-accentDark text-white font-display font-bold text-sm tracking-wide uppercase shadow-lg shadow-accent/25 transition flex items-center justify-center gap-2 shrink-0 active:scale-95">
        <i class="ph-fill ph-play text-lg"></i>
        <span>Iniciar treino</span>
      </button>
    `;
    return;
  }

  card.className = "bg-bgCard border border-success/50 rounded-2xl p-4 flex flex-col sm:flex-row items-center justify-between gap-3 shadow-lg";
  card.innerHTML = `
    <div class="flex items-center gap-3 text-center sm:text-left">
      <div class="w-11 h-11 rounded-2xl bg-success/15 border border-success/40 text-success flex items-center justify-center text-2xl shrink-0">
        <i class="ph-fill ph-timer"></i>
      </div>
      <div>
        <span class="text-[10px] font-bold uppercase tracking-wider text-success block">Treino em andamento</span>
        <strong id="workoutClockValue" role="timer" aria-label="Tempo de treino" class="text-3xl sm:text-4xl font-display font-bold text-white tabular-nums leading-none block mt-0.5">${formatDuration(getWorkoutElapsedSeconds())}</strong>
        <span class="text-[10px] text-slate-400">horas : minutos : segundos</span>
      </div>
    </div>
    <button data-onclick="confirmCancelWorkoutClock()" aria-label="Zerar o tempo do treino"
      class="w-full sm:w-auto px-4 py-2.5 rounded-xl bg-bgInput border border-borderSubtle hover:border-warning/60 text-slate-300 hover:text-warning text-xs font-bold transition flex items-center justify-center gap-1.5 shrink-0">
      <i class="ph-bold ph-arrow-counter-clockwise"></i>
      <span>Zerar tempo</span>
    </button>
  `;
  if (!clockInterval) clockInterval = setInterval(tick, 1000);
}

// Ao voltar para o app (celular desbloqueado, aba reaberta) o relógio já mostra o tempo certo na hora
if (typeof document !== "undefined") {
  document.addEventListener("visibilitychange", () => {
    if (!document.hidden) tick();
  });
}
