/**
 * Web Audio API: beep do cronômetro
 */

import { appState } from "./state.js";
import { saveState } from "./storage.js";
import { applyUserTheme } from "./theme.js";
import { showToast } from "./ui.js";

/*************************************************************************
 * 5. WEB AUDIO API (BEEP SONORO QUANDO ACABAR O DESCANSO)
 *************************************************************************/
let audioCtx = null;

export function playTimerBeep(type = "finish") {
  if (!appState.soundEnabled) return;
  try {
    if (!audioCtx) {
      const AudioContextClass = window.AudioContext || window.webkitAudioContext;
      audioCtx = new AudioContextClass();
    }
    if (audioCtx.state === "suspended") {
      audioCtx.resume();
    }

    if (type === "finish") {
      // Triplo Beep Energético de Fim de Descanso
      [0, 0.22, 0.44].forEach((delay, idx) => {
        const osc = audioCtx.createOscillator();
        const gain = audioCtx.createGain();
        osc.type = "triangle";
        osc.frequency.setValueAtTime(idx === 2 ? 1046.5 : 880, audioCtx.currentTime + delay);
        gain.gain.setValueAtTime(0.25, audioCtx.currentTime + delay);
        gain.gain.exponentialRampToValueAtTime(0.001, audioCtx.currentTime + delay + 0.18);
        osc.connect(gain);
        gain.connect(audioCtx.destination);
        osc.start(audioCtx.currentTime + delay);
        osc.stop(audioCtx.currentTime + delay + 0.19);
      });
    } else if (type === "check") {
      // Beep curto ao marcar série
      const osc = audioCtx.createOscillator();
      const gain = audioCtx.createGain();
      osc.type = "sine";
      osc.frequency.setValueAtTime(660, audioCtx.currentTime);
      gain.gain.setValueAtTime(0.12, audioCtx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.001, audioCtx.currentTime + 0.08);
      osc.connect(gain);
      gain.connect(audioCtx.destination);
      osc.start();
      osc.stop(audioCtx.currentTime + 0.09);
    }
  } catch (e) {
    console.warn("Web Audio não disponível:", e);
  }
}

export function toggleSound() {
  appState.soundEnabled = !appState.soundEnabled;
  saveState();
  if (typeof applyUserTheme === 'function') applyUserTheme();
  updateSoundUI();
  showToast(appState.soundEnabled ? "Alerta sonoro do timer ativado!" : "Alerta sonoro silenciado.", "info");
}

export function updateSoundUI() {
  const icon = document.getElementById("soundIcon");
  const label = document.getElementById("soundTextLabel");
  const btn = document.getElementById("soundToggleBtn");
  if (!icon) return;
  if (appState.soundEnabled) {
    icon.className = "ph-fill ph-speaker-high text-base text-neonGreen";
    if (label) label.textContent = "Som";
    if (btn) btn.classList.remove("opacity-60");
  } else {
    icon.className = "ph-fill ph-speaker-slash text-base text-red-400";
    if (label) label.textContent = "Mudo";
    if (btn) btn.classList.add("opacity-60");
  }
}
