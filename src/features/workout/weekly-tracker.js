/**
 * Painel do ciclo semanal e resumo do atleta
 */

import { getActivePlan } from "../../core/profile.js";
import { buildDynamic7DaySchedule } from "../../core/schedule.js";
import { appState } from "../../core/state.js";
import { switchTab } from "../../core/ui.js";
import { escapeHtml, formatSessionDuration, getRelativeDaysLabel, isStrengthWorkout, parseDecimal, toLocalIsoDate } from "../../core/utils.js";

export function renderWeeklyAndLastWorkoutTracker() {
  const mainTextEl = document.getElementById("lastWorkoutMainText");
  const subTextEl = document.getElementById("lastWorkoutSubText");
  const suggestBox = document.getElementById("nextSuggestedDayBox");
  const suggestLabel = document.getElementById("nextSuggestedDayLabel");
  const suggestBtn = document.getElementById("nextSuggestedDayBtn");
  const weekGrid = document.getElementById("weeklyTrackerGrid");
  const weekBadge = document.getElementById("weekWorkoutCountBadge");

  if (!mainTextEl || !weekGrid) return;

  const plan = getActivePlan();
  const todayIso = toLocalIsoDate(new Date());
  const lastWorkout = appState.completedWorkouts && appState.completedWorkouts.length > 0
    ? appState.completedWorkouts.find(isStrengthWorkout) || appState.completedWorkouts[0]
    : null;
  const todayWorkout = (appState.completedWorkouts || []).find(w => w.isoDate === todayIso && isStrengthWorkout(w));

  // Gera os próximos 7 dias recalculados dinamicamente a partir de hoje
  const dynamicSchedule = buildDynamic7DaySchedule(plan);
  const todaySlot = dynamicSchedule[0];

  if (todayWorkout) {
    mainTextEl.innerHTML = `<span class="text-success">Treino de Hoje Concluído (${todayWorkout.weekdayName})</span> • ${escapeHtml(todayWorkout.dayTitle)}`;
    const nextTrainSlot = dynamicSchedule.slice(1).find(s => s.status === "train");
    const tomorrowSlot = dynamicSchedule[1];
    subTextEl.innerHTML = `Duração: <strong>${formatSessionDuration(todayWorkout)}</strong> • Volume: <strong>${(todayWorkout.totalVolume || 0).toLocaleString("pt-BR")} kg</strong> • Amanhã (${tomorrowSlot.fullWeek}): <strong class="${tomorrowSlot.status === "rest" ? "text-accent2Fg" : "text-warning"}">${tomorrowSlot.status === "rest" ? "Dia de Descanso" : tomorrowSlot.label}</strong>`;
    suggestBox.classList.remove("hidden");
    suggestLabel.textContent = `Concluído Hoje! Próximo: ${nextTrainSlot ? `${nextTrainSlot.shortWeek} (${nextTrainSlot.label})` : "Descanso"}`;
    suggestBtn.textContent = "Ver Relatório";
    suggestBtn.onclick = () => switchTab("history");
  } else if (lastWorkout) {
    const wDayName = lastWorkout.weekdayName || "Último treino";
    const relLabel = getRelativeDaysLabel(lastWorkout.isoDate);
    const relBadge = relLabel ? ` (${relLabel})` : "";

    mainTextEl.innerHTML = `Último: <span class="text-accentFg">${wDayName}${relBadge}</span> • ${escapeHtml(lastWorkout.dayTitle)}`;
    subTextEl.innerHTML = `Hoje (${todaySlot.fullWeek}): <strong class="${todaySlot.status === "rest" ? "text-accent2Fg" : "text-warning"}">${todaySlot.status === "rest" ? "Descanso Programado pelo PDF (ou treine se preferir)" : `Dia de malhar ${todaySlot.title}`}</strong>`;

    suggestBox.classList.remove("hidden");
    suggestLabel.textContent = todaySlot.status === "rest" ? "Hoje: Descanso" : `Hoje: ${todaySlot.label}`;
    suggestBtn.textContent = "Ver Relatório";
    suggestBtn.onclick = () => switchTab("history");
  } else {
    mainTextEl.innerHTML = `Começando Hoje (<span class="text-accentFg">${todaySlot.fullWeek}</span>) • ${todaySlot.title}`;
    subTextEl.textContent = "Se você começar hoje, os dias de treino e descanso da semana já estão calculados abaixo conforme o PDF!";
    suggestBox.classList.add("hidden");
  }

  // Renderiza os 7 cards da Agenda Dinâmica (mostrando exatamente Quinta: Dia 1, Sexta: Dia 2, Sábado: Descanso, Dom: Dia 1, Seg: Dia 2, Ter/Qua: Descanso)
  weekGrid.innerHTML = dynamicSchedule.map(slot => {
    const isDone = slot.status === "done";
    const isRest = slot.status === "rest";
    return `
      <div class="rounded-xl p-2 text-center border transition flex flex-col items-center justify-between min-h-[72px] ${
        isDone
          ? "bg-success/10 border-success/70 text-white"
          : slot.isToday
          ? "bg-accent/15 border-accent text-white ring-1 ring-accent/50"
          : isRest
          ? "bg-bgMain/60 border-borderSubtle text-slate-400"
          : "bg-bgInput border-warning/30 text-slate-200"
      }" title="${slot.fullWeek} (${slot.dayNum}): ${slot.title}">
        <div class="flex items-center gap-1">
          <span class="text-[10px] font-bold uppercase ${
            isDone ? "text-success" : slot.isToday ? "text-accentFg" : isRest ? "text-slate-400" : "text-warning"
          }">
            ${slot.shortWeek}
          </span>
          <span class="text-[9px] text-slate-400">${slot.dayNum}</span>
        </div>

        <div class="my-1">
          ${
            isDone
              ? `<i class="ph-fill ph-check-circle text-success text-base"></i>`
              : isRest
              ? `<i class="ph-fill ph-moon-stars text-accent2Fg/80 text-sm"></i>`
              : `<i class="ph-fill ph-barbell text-warning text-sm"></i>`
          }
        </div>

        <span class="text-[9px] font-display font-bold uppercase tracking-tight truncate w-full ${
          isDone ? "text-success" : isRest ? "text-accent2Fg/80" : "text-white"
        }">
          ${isDone ? "Feito ✓" : slot.label}
        </span>
      </div>
    `;
  }).join("");

  if (weekBadge) {
    const trainCount = dynamicSchedule.filter(s => s.status === "train" || s.status === "done").length;
    const restCount = dynamicSchedule.filter(s => s.status === "rest").length;
    weekBadge.textContent = `Próx. 7 dias: ${trainCount} treinos • ${restCount} descansos`;
  }
}

export function updateAthleteSummaryBanner() {
  const statsEl = document.getElementById("summaryGenderAndStats");
  const cardioEl = document.getElementById("summaryCardioBadge");
  const headerChip = document.getElementById("headerUserStatsChip");
  const focusBtn = document.getElementById("focusModeBtn");

  const w = parseDecimal(appState.userWeight);
  const h = parseDecimal(appState.userHeight);
  let bmiInfo = "";
  if (w > 0 && h > 0) {
    const bmi = (w / Math.pow(h / 100, 2)).toFixed(1);
    bmiInfo = ` • ${w}kg • ${h}cm (IMC ${bmi})`;
    if (headerChip) headerChip.textContent = `${w}kg`;
  } else {
    if (headerChip) headerChip.textContent = "Perfil";
  }

  if (statsEl) {
    statsEl.textContent = `Treino ${appState.genderProfile}${bmiInfo || " • Toque em Perfil p/ registrar Peso e Altura"}`;
  }

  // Prescrição de Cardio conforme objetivo das fichas do Projeto 60 Dias
  let cardioText = "Cardio da Ficha: 30 a 45 min (140 a 160 BPM)";
  if (appState.userGoal === "Ganho de Massa") {
    cardioText = "Cardio (Ganho de Massa): 30 min (130 a 145 BPM)";
  } else if (appState.userGoal === "Emagrecimento") {
    cardioText = "Cardio (Secar): 45 a 60 min (120 a 140 BPM constante)";
  } else {
    cardioText = "Cardio (Definição): 45 min (140 a 160 BPM)";
  }
  if (cardioEl) {
    cardioEl.innerHTML = `<i class="ph-fill ph-heartbeat text-accentFg"></i><span>${cardioText}</span>`;
  }

  if (focusBtn) {
    focusBtn.className = appState.focusMode
      ? "flex-1 sm:flex-initial justify-center px-3 py-2 rounded-xl bg-accent/20 border border-accent text-accentFg text-xs font-bold flex items-center gap-1.5 shrink-0 transition"
      : "flex-1 sm:flex-initial justify-center px-3 py-2 rounded-xl bg-bgCard border border-borderSubtle text-slate-200 hover:text-accentFg text-xs font-bold flex items-center gap-1.5 shrink-0 transition";
  }
}
