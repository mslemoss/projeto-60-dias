/**
 * Cards de cardio
 */

import { playTimerBeep } from "../../core/audio.js";
import { appState } from "../../core/state.js";
import { saveState } from "../../core/storage.js";
import { showToast } from "../../core/ui.js";
import { renderActiveWorkout } from "./active-workout.js";
import { isTodayWorkoutAlreadyCompleted } from "./set-interactions.js";

export function renderCardioCards(plan, day) {
  const preCard = document.getElementById("preWorkoutCardioCard");
  const postCard = document.getElementById("postWorkoutCardioCard");
  if (!preCard || !postCard) return;

  const preKey = `cardio_pre_${plan.id}_${day.id}`;
  const postKey = `cardio_post_${plan.id}_${day.id}`;
  if (!appState.activeSessionLogs[preKey]) appState.activeSessionLogs[preKey] = [{ done: false }];
  if (!appState.activeSessionLogs[postKey]) appState.activeSessionLogs[postKey] = [{ done: false }];

  const preDone = appState.activeSessionLogs[preKey][0].done;
  const postDone = appState.activeSessionLogs[postKey][0].done;

  // Calcula tempo de cárdio pós-treino conforme o PDF e o objetivo do usuário
  let postMinutes = 30;
  let bpmRange = "140 a 160 BPM";
  if (plan.id === "adapt_01") {
    postMinutes = 30;
    bpmRange = "120 a 140 BPM (Caminhada Leve)";
  } else if (plan.id === "adapt_02") {
    postMinutes = 45;
    bpmRange = "120 a 140 BPM (Caminhada Leve)";
  } else if (day.title.toLowerCase().includes("60 min")) {
    postMinutes = 60;
    bpmRange = "140 a 160 BPM (Esteira ou Transport)";
  } else if (appState.userGoal === "Emagrecimento") {
    postMinutes = 60;
    bpmRange = "120 a 140 BPM Constante";
  } else if (appState.userGoal === "Definição") {
    postMinutes = 45;
    bpmRange = "140 a 160 BPM";
  }

  preCard.innerHTML = `
    <div class="flex items-start gap-3">
      <div class="w-10 h-10 rounded-xl ${preDone ? "bg-neonGreen text-bgMain" : "bg-neonCyan/15 text-neonCyan border border-neonCyan/30"} flex items-center justify-center shrink-0 text-xl">
        <i class="ph-fill ph-person-simple-walk"></i>
      </div>
      <div>
        <span class="text-[10px] font-bold uppercase tracking-wider text-neonCyan block">
          Obrigatório Antes do Treino • Projeto 60 Dias
        </span>
        <h3 class="text-sm sm:text-base font-display font-bold text-white">
          Aquecimento: 5 Minutos na Esteira ou Bike (120 a 140 BPM)
        </h3>
        <p class="text-xs text-slate-400 mt-0.5">
          Aumenta a temperatura corporal e lubrifica as articulações antes da primeira série.
        </p>
      </div>
    </div>
    <div class="flex items-center gap-2 shrink-0">
      <button
        onclick="startExerciseExecutionTimer('${preKey}', 0, 300, 30, 'Aquecimento na Esteira - 5 min')"
        class="px-3.5 py-2.5 rounded-xl bg-neonCyan/15 hover:bg-neonCyan text-neonCyan hover:text-bgMain border border-neonCyan/40 font-display font-bold text-xs flex items-center gap-1.5 transition"
      >
        <i class="ph-fill ph-timer text-base"></i>
        <span>Abrir Timer 5 min</span>
      </button>
      <button
        onclick="toggleCardioCheck('${preKey}')"
        class="px-3.5 py-2.5 rounded-xl font-display font-bold text-xs flex items-center gap-1.5 transition ${
          preDone
            ? "bg-neonGreen text-bgMain shadow-md shadow-neonGreen/25"
            : "bg-bgInput hover:bg-slate-800 text-slate-300 border border-borderSubtle"
        }"
      >
        <i class="ph-bold ph-check text-sm"></i>
        <span>${preDone ? "Aquecido!" : "Marcar Feito"}</span>
      </button>
    </div>
  `;

  postCard.innerHTML = `
    <div class="flex items-start gap-3">
      <div class="w-10 h-10 rounded-xl ${postDone ? "bg-neonGreen text-bgMain" : "bg-neonAmber/15 text-neonAmber border border-neonAmber/30"} flex items-center justify-center shrink-0 text-xl">
        <i class="ph-fill ph-fire"></i>
      </div>
      <div>
        <span class="text-[10px] font-bold uppercase tracking-wider text-neonAmber block">
          Cárdio Pós-Treino da Ficha • Meta: ${appState.userGoal || "Definição"}
        </span>
        <h3 class="text-sm sm:text-base font-display font-bold text-white">
          Cárdio Final: ${postMinutes} Minutos na Esteira / Bike (${bpmRange})
        </h3>
        <p class="text-xs text-slate-400 mt-0.5">
          Prescrição oficial do PDF para sensibilidade à insulina, condicionamento cardíaco e queima de gordura.
        </p>
      </div>
    </div>
    <div class="flex items-center gap-2 shrink-0">
      <button
        onclick="startExerciseExecutionTimer('${postKey}', 0, ${postMinutes * 60}, 60, 'Cárdio Pós-Treino - ${postMinutes} min')"
        class="px-3.5 py-2.5 rounded-xl bg-neonAmber/15 hover:bg-neonAmber text-neonAmber hover:text-bgMain border border-neonAmber/40 font-display font-bold text-xs flex items-center gap-1.5 transition"
      >
        <i class="ph-fill ph-timer text-base"></i>
        <span>Timer ${postMinutes} min</span>
      </button>
      <button
        onclick="toggleCardioCheck('${postKey}')"
        class="px-3.5 py-2.5 rounded-xl font-display font-bold text-xs flex items-center gap-1.5 transition ${
          postDone
            ? "bg-neonGreen text-bgMain shadow-md shadow-neonGreen/25"
            : "bg-bgInput hover:bg-slate-800 text-slate-300 border border-borderSubtle"
        }"
      >
        <i class="ph-bold ph-check text-sm"></i>
        <span>${postDone ? "Cárdio Concluído!" : "Marcar Feito"}</span>
      </button>
    </div>
  `;
}

export function toggleCardioCheck(cardioSlotKey) {
  if (isTodayWorkoutAlreadyCompleted()) {
    showToast("Você já concluiu o treino de hoje! Volte amanhã para o próximo treino.", "warning");
    return;
  }
  if (!appState.activeSessionLogs[cardioSlotKey]) {
    appState.activeSessionLogs[cardioSlotKey] = [{ done: false }];
  }
  appState.activeSessionLogs[cardioSlotKey][0].done = !appState.activeSessionLogs[cardioSlotKey][0].done;
  if (appState.activeSessionLogs[cardioSlotKey][0].done) {
    playTimerBeep("check");
    showToast("Sessão de cárdio marcada como concluída!", "success");
  }
  saveState();
  renderActiveWorkout();
}
