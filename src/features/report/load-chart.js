/**
 * Gráfico de evolução de carga por exercício
 */

import {
  getActivePlan,
  getEffectiveExerciseForSlot,
  updateExerciseHistoryRecord
} from "../../core/profile.js";
import { appState } from "../../core/state.js";
import { saveState } from "../../core/storage.js";
import { showToast } from "../../core/ui.js";
import { escapeHtml, parseDecimal, toLocalIsoDate } from "../../core/utils.js";
import { EXERCISES_50 } from "../../data/exercises.js";
import { renderHistoryTab } from "./report-tab.js";
import { renderActiveWorkout } from "../workout/active-workout.js";
import { isBodyweightOnlyExercise } from "../workout/timers.js";

/*************************************************************************
 * 15. GRÁFICO DE EVOLUÇÃO DE CARGA POR EXERCÍCIO + EDIÇÃO DE TREINOS PASSADOS
 *************************************************************************/
function getExerciseTimelinePoints(exName) {
  if (!exName) return [];
  if (!appState.exerciseLoadHistory) appState.exerciseLoadHistory = {};
  let pts = Array.isArray(appState.exerciseLoadHistory[exName])
    ? [...appState.exerciseLoadHistory[exName]]
    : [];

  // Reconstrói também pontos a partir dos treinos concluídos caso ainda não estejam na linha do tempo
  const workouts = [...(appState.completedWorkouts || [])].reverse();
  workouts.forEach(w => {
    if (Array.isArray(w.exercisesDetails)) {
      w.exercisesDetails.forEach(ed => {
        if (ed.name === exName && ed.topWeight > 0) {
          const iso = w.isoDate || toLocalIsoDate(new Date());
          const exists = pts.some(p => p.isoDate === iso && Number(p.weight) === Number(ed.topWeight));
          if (!exists) {
            pts.push({
              isoDate: iso,
              date: (w.date || "").split(",")[0] || iso,
              weight: Number(ed.topWeight),
              reps: 12,
              est1RM: Math.round(Number(ed.topWeight) * 1.4 * 10) / 10
            });
          }
        }
      });
    }
  });

  // Se só tiver o registro em exerciseHistory, adiciona como ponto inicial
  const hist = appState.exerciseHistory && appState.exerciseHistory[exName];
  if (pts.length === 0 && hist && hist.lastWeight > 0) {
    pts.push({
      isoDate: toLocalIsoDate(new Date()),
      date: hist.updatedAt || new Date().toLocaleDateString("pt-BR"),
      weight: Number(hist.lastWeight),
      reps: parseInt(hist.lastReps, 10) || 12,
      est1RM: hist.est1RM || Math.round(Number(hist.lastWeight) * 1.4 * 10) / 10
    });
  }

  pts.sort((a, b) => String(a.isoDate).localeCompare(String(b.isoDate)));
  return pts;
}

export function populateExerciseLoadSelector() {
  const selectEl = document.getElementById("exerciseLoadChartSelect");
  if (!selectEl) return;

  const trackedNames = Object.keys(appState.exerciseHistory || {});
  const plan = getActivePlan();
  const planExNames = [];
  if (plan && Array.isArray(plan.days)) {
    plan.days.forEach(d => {
      d.exercises.forEach(e => {
        const eff = getEffectiveExerciseForSlot(e);
        if (!isBodyweightOnlyExercise(eff.cleanName) && !planExNames.includes(eff.cleanName)) {
          planExNames.push(eff.cleanName);
        }
      });
    });
  }

  const allNames = [...new Set([...trackedNames, ...planExNames, ...EXERCISES_50.map(e => e.name)])];
  const currentVal = selectEl.value;

  selectEl.innerHTML = allNames.map(name => {
    const hasData = trackedNames.includes(name);
    const safeName = escapeHtml(name);
    return `<option value="${safeName}" class="bg-bgCard">${hasData ? "⭐ " : ""}${safeName}</option>`;
  }).join("");

  if (currentVal && allNames.includes(currentVal)) {
    selectEl.value = currentVal;
  } else if (trackedNames.length > 0) {
    selectEl.value = trackedNames[0];
  } else if (planExNames.length > 0) {
    selectEl.value = planExNames[0];
  }

  renderExerciseLoadProgressionChart(selectEl.value);
}

export function renderExerciseLoadProgressionChart(exName) {
  const svgContainer = document.getElementById("exerciseLoadSvgContainer");
  const startEl = document.getElementById("exChartStartWeight");
  const lastEl = document.getElementById("exChartLastWeight");
  const maxEl = document.getElementById("exChartMaxWeight");
  const rmEl = document.getElementById("exChartEst1RM");
  if (!svgContainer) return;

  const pts = getExerciseTimelinePoints(exName);
  if (pts.length === 0) {
    if (startEl) startEl.textContent = "-- kg";
    if (lastEl) lastEl.textContent = "-- kg";
    if (maxEl) maxEl.textContent = "-- kg";
    if (rmEl) rmEl.textContent = "-- kg";
    svgContainer.innerHTML = `
      <div class="text-center space-y-1">
        <i class="ph-fill ph-chart-line-up text-2xl text-slate-400"></i>
        <p class="text-xs text-slate-400">Nenhuma carga anotada para <strong class="text-white">${escapeHtml(exName || "este exercício")}</strong> ainda.</p>
        <p class="text-[11px] text-slate-400">Anote durante o treino ou digite a carga no campo acima e clique em "+ Salvar".</p>
      </div>
    `;
    return;
  }

  const weights = pts.map(p => Number(p.weight));
  const firstW = weights[0];
  const lastW = weights[weights.length - 1];
  const maxW = Math.max(...weights);
  const best1RM = Math.max(...pts.map(p => Number(p.est1RM) || Math.round(Number(p.weight) * 1.33)));

  if (startEl) startEl.textContent = `${firstW} kg`;
  if (lastEl) lastEl.textContent = `${lastW} kg`;
  if (maxEl) maxEl.textContent = `${maxW} kg`;
  if (rmEl) rmEl.textContent = `${best1RM} kg`;

  const minScale = Math.max(0, Math.floor(Math.min(...weights) - 5));
  const maxScale = Math.ceil(Math.max(...weights) + 5);
  const width = 460;
  const height = 165;
  const padX = 42;
  const padY = 24;

  const coords = pts.map((p, idx) => {
    const x = pts.length === 1
      ? width / 2
      : padX + (idx / (pts.length - 1)) * (width - padX * 2);
    const y = maxScale === minScale
      ? height / 2
      : height - padY - ((p.weight - minScale) / (maxScale - minScale)) * (height - padY * 2);
    return { x: Math.round(x), y: Math.round(y), pt: p };
  });

  const polyStr = coords.map(c => `${c.x},${c.y}`).join(" ");
  const lastCoord = coords[coords.length - 1];
  const areaStr = `${coords[0].x},${height - padY} ${polyStr} ${lastCoord.x},${height - padY}`;

  svgContainer.innerHTML = `
    <svg viewBox="0 0 ${width} ${height}" role="img" aria-label="Gráfico de evolução de carga para ${escapeHtml(exName)}" class="w-full h-full overflow-visible">
      <defs>
        <linearGradient id="exLoadGrad" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stop-color="#10B981" stop-opacity="0.45"/>
          <stop offset="100%" stop-color="#10B981" stop-opacity="0.02"/>
        </linearGradient>
      </defs>
      ${[maxScale, Math.round((maxScale + minScale) / 2), minScale].map((val, i) => {
        const yPos = padY + (i / 2) * (height - padY * 2);
        return `
          <g>
            <text x="6" y="${yPos + 4}" fill="#64748B" font-size="10">${val}kg</text>
            <line x1="${padX}" y1="${yPos}" x2="${width - 12}" y2="${yPos}" stroke="#2E3648" stroke-dasharray="3 3" stroke-width="1"/>
          </g>
        `;
      }).join("")}
      ${coords.length > 1 ? `<polygon points="${areaStr}" fill="url(#exLoadGrad)" />` : ""}
      ${coords.length > 1 ? `<polyline fill="none" stroke="#10B981" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round" points="${polyStr}" />` : ""}
      ${coords.map((c, idx) => `
        <g>
          <circle cx="${c.x}" cy="${c.y}" r="${idx === coords.length - 1 ? 5 : 3.5}" fill="#0B0F17" stroke="#10B981" stroke-width="2.5" />
          <text x="${c.x}" y="${Math.max(12, c.y - 8)}" text-anchor="middle" fill="#E2E8F0" font-size="9" font-weight="bold">${c.pt.weight}kg</text>
          <text x="${c.x}" y="${height - 5}" text-anchor="middle" fill="#64748B" font-size="9">${escapeHtml(String(c.pt.date).slice(0, 5))}</text>
        </g>
      `).join("")}
    </svg>
  `;
}

export function addExerciseLoadPointFromChart() {
  const selectEl = document.getElementById("exerciseLoadChartSelect");
  const wInput = document.getElementById("quickChartWeightInput");
  const rInput = document.getElementById("quickChartRepsInput");
  if (!selectEl || !selectEl.value || !wInput || !wInput.value) {
    showToast("Digite a carga em kg para registrar no gráfico!", "warning");
    return;
  }
  const exName = selectEl.value;
  const wVal = parseDecimal(wInput.value);
  const rVal = rInput && rInput.value ? rInput.value : "12";
  if (isNaN(wVal) || wVal <= 0) {
    showToast("Informe um peso válido maior que zero.", "warning");
    return;
  }
  updateExerciseHistoryRecord(exName, wVal, rVal, true);
  wInput.value = "";
  saveState();
  renderHistoryTab();
  renderActiveWorkout();
  showToast(`Carga de ${wVal}kg registrada para ${exName}!`, "success");
}
