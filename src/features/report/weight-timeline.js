/**
 * Linha do tempo de peso corporal
 */

import { ensurePlanProgressIntegrity, recordBodyWeightInTimeline } from "../../core/profile.js";
import { appState } from "../../core/state.js";
import { saveState } from "../../core/storage.js";
import { showToast } from "../../core/ui.js";
import { escapeActionArg, escapeHtml, parseDecimal } from "../../core/utils.js";
import { renderHistoryTab } from "./report-tab.js";
import { renderActiveWorkout } from "../workout/active-workout.js";

export function renderWeightTimelineSection() {
  ensurePlanProgressIntegrity();
  const currentBigEl = document.getElementById("reportCurrentWeightBig");
  const diff30El = document.getElementById("reportWeight30DaysDiff");
  const monthLabelEl = document.getElementById("reportWeightMonthLabel");
  const chartEl = document.getElementById("weightChartSvgContainer");
  const listEl = document.getElementById("weightTimelineListContainer");
  if (!chartEl) return;

  const logs = appState.weightTimeline || [];
  const now = new Date();
  const monthName = now.toLocaleDateString("pt-BR", { month: "long" });
  if (monthLabelEl) monthLabelEl.textContent = monthName;

  if (logs.length === 0) {
    if (currentBigEl) currentBigEl.textContent = appState.userWeight || "--";
    if (diff30El) diff30El.innerHTML = `Últimos 30 dias: <span class="text-slate-400">Sem registros</span>`;
    chartEl.innerHTML = `<p class="text-xs text-slate-400">Digite seu peso e toque em REGISTRAR para gerar o gráfico.</p>`;
    if (listEl) listEl.innerHTML = "";
    return;
  }

  const latestLog = logs[logs.length - 1];
  // "Últimos 30 dias": compara com a pesagem de ~30 dias antes da última (ou a primeira dentro
  // da janela, se não houver nenhuma mais antiga).
  const logTime = entry => {
    const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(entry.isoDate || "") || /^(\d{2})\/(\d{2})\/(\d{4})/.exec(entry.date || "");
    if (!m) return null;
    return entry.isoDate ? new Date(+m[1], +m[2] - 1, +m[3]).getTime() : new Date(+m[3], +m[2] - 1, +m[1]).getTime();
  };
  const latestTime = logTime(latestLog);
  let baselineLog = logs[0];
  if (latestTime !== null) {
    const windowStart = latestTime - 30 * 24 * 60 * 60 * 1000;
    const before = logs.filter(l => { const t = logTime(l); return t !== null && t < windowStart; });
    const inWindow = logs.filter(l => { const t = logTime(l); return t !== null && t >= windowStart; });
    baselineLog = before.length ? before[before.length - 1] : (inWindow[0] || logs[0]);
  }
  const diff = Number((latestLog.weight - baselineLog.weight).toFixed(1));
  const diffSign = diff > 0 ? `+${diff}` : `${diff}`;

  if (currentBigEl) currentBigEl.textContent = latestLog.weight.toFixed(1);
  if (diff30El) {
    diff30El.innerHTML = `Últimos 30 dias <span class="text-accentFg font-bold ml-1">${diff <= 0 ? "▾" : "▴"} ${diffSign}</span>`;
  }

  // Gráfico de Área Azul com Balão de Destaque no Ponto Atual
  const weights = logs.map(l => Number(l.weight));
  const minW = Math.floor(Math.min(...weights) - 2);
  const maxW = Math.ceil(Math.max(...weights) + 2);
  const width = 460;
  const height = 175;
  const padX = 40;
  const padY = 26;

  const points = logs.map((item, idx) => {
    const x = logs.length === 1
      ? width / 2
      : padX + (idx / (logs.length - 1)) * (width - padX * 2);
    const y = maxW === minW
      ? height / 2
      : height - padY - ((item.weight - minW) / (maxW - minW)) * (height - padY * 2);
    return { x: Math.round(x), y: Math.round(y), item };
  });

  const polylinePoints = points.map(p => `${p.x},${p.y}`).join(" ");
  const lastPt = points[points.length - 1];
  const areaPoints = `${points[0].x},${height - padY} ${polylinePoints} ${lastPt.x},${height - padY}`;

  const ySteps = [
    maxW,
    Math.round(minW + (maxW - minW) * 0.66),
    Math.round(minW + (maxW - minW) * 0.33),
    minW
  ];

  chartEl.innerHTML = `
    <svg viewBox="0 0 ${width} ${height}" role="img" aria-label="Gráfico de evolução do peso corporal" class="w-full h-full overflow-visible">
      <defs>
        <linearGradient id="blueWeightGrad" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stop-color="#3B66F5" stop-opacity="0.45"/>
          <stop offset="100%" stop-color="#3B66F5" stop-opacity="0.02"/>
        </linearGradient>
      </defs>

      <!-- Linhas Horizontais Pontilhadas e Eixo Y -->
      ${ySteps.map((val, i) => {
        const yPos = padY + (i / 3) * (height - padY * 2);
        return `
          <g>
            <text x="8" y="${yPos + 4}" fill="#64748B" font-size="10">${val}</text>
            <line x1="${padX}" y1="${yPos}" x2="${width - 12}" y2="${yPos}" stroke="#252A38" stroke-dasharray="3 3" stroke-width="1"/>
          </g>
        `;
      }).join("")}

      <!-- Área Preenchida e Curva Azul -->
      ${logs.length > 1 ? `<polygon points="${areaPoints}" fill="url(#blueWeightGrad)" />` : ""}
      ${logs.length > 1 ? `<polyline fill="none" stroke="#4772FF" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round" points="${polylinePoints}" />` : ""}

      <!-- Linha Tracejada Vertical do Peso Atual -->
      <line x1="${lastPt.x}" y1="${lastPt.y}" x2="${lastPt.x}" y2="${height - padY}" stroke="#4772FF" stroke-dasharray="3 3" stroke-width="1.5"/>

      <!-- Pontos e Datas -->
      ${points.map((p, idx) => `
        <g>
          <circle cx="${p.x}" cy="${p.y}" r="${idx === points.length - 1 ? 5 : 3.5}" fill="#181B24" stroke="#4772FF" stroke-width="2.5" />
          <text x="${p.x}" y="${height - 6}" text-anchor="middle" fill="#64748B" font-size="10">${escapeHtml(String(p.item.date || "").slice(0, 5))}</text>
        </g>
      `).join("")}

      <!-- Balão Azul do Peso Atual (Igual ao Print) -->
      <g transform="translate(${lastPt.x - 24}, ${Math.max(4, lastPt.y - 30)})">
        <rect width="48" height="20" rx="10" fill="#3B66F5" />
        <text x="24" y="13.5" text-anchor="middle" fill="#FFFFFF" font-size="10" font-weight="bold">${latestLog.weight.toFixed(1)}</text>
      </g>
    </svg>
  `;

  if (listEl) {
    listEl.innerHTML = [...logs].reverse().map(entry => `
      <div class="bg-bgMain border border-borderSubtle rounded-xl p-2 flex items-center justify-between text-xs">
        <span class="text-white font-bold">${escapeHtml(entry.weight)} kg <span class="text-slate-400 font-normal">em ${escapeHtml(entry.date)}</span></span>
        <button data-onclick="deleteWeightTimelineEntry('${escapeActionArg(entry.id)}')" class="text-slate-400 hover:text-red-400" aria-label="Excluir esta pesagem">
          <i class="ph ph-trash"></i>
        </button>
      </div>
    `).join("");
  }
}

export function addNewBodyWeightEntry() {
  const wInput = document.getElementById("newWeightLogInput");
  const noteInput = document.getElementById("newWeightNoteInput");
  if (!wInput || !wInput.value) {
    showToast("Digite o peso em kg para adicionar na linha do tempo!", "warning");
    return;
  }
  const wVal = parseDecimal(wInput.value);
  if (isNaN(wVal) || wVal < 25 || wVal > 300) {
    showToast("Informe um peso válido em kg (ex: 78.5).", "warning");
    return;
  }

  const note = noteInput ? noteInput.value.trim() : "";
  recordBodyWeightInTimeline(wVal, note || "Pesagem manual");
  wInput.value = "";
  if (noteInput) noteInput.value = "";

  saveState();
  renderActiveWorkout();
  renderHistoryTab();
  showToast(`Peso de ${wVal} kg adicionado à sua Linha do Tempo!`, "success");
}

export function deleteWeightTimelineEntry(entryId) {
  if (!Array.isArray(appState.weightTimeline)) return;
  appState.weightTimeline = appState.weightTimeline.filter(e => e.id !== entryId);
  appState.deletedWeightIds = [...(appState.deletedWeightIds || []), entryId].slice(-300); // lápide para o merge
  // Sem nenhuma pesagem, limpa o peso do perfil: senão ensurePlanProgressIntegrity recria "Peso Inicial"
  appState.userWeight = appState.weightTimeline.length > 0
    ? String(appState.weightTimeline[appState.weightTimeline.length - 1].weight)
    : "";
  saveState();
  renderActiveWorkout();
  renderHistoryTab();
  showToast("Registro removido da linha do tempo.", "info");
}

// Exportar Backup JSON (Download de arquivo)
