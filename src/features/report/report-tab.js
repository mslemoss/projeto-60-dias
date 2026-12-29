/**
 * Aba Relatório: histórico, gráfico semanal e mapa muscular
 */

import { appState } from "../../core/state.js";
import { escapeActionArg, escapeHtml, formatSessionDuration, toLocalIsoDate } from "../../core/utils.js";
import { populateExerciseLoadSelector } from "./load-chart.js";
import { renderWeightTimelineSection } from "./weight-timeline.js";

/*************************************************************************
 * 13. ABA RELATÓRIO COMPLETO (IDÊNTICO À IMAGEM ENVIADA PELO USUÁRIO)
 *************************************************************************/
export function renderHistoryTab() {
  const workouts = appState.completedWorkouts || [];
  const totalWorkouts = workouts.length;
  const totalSets = workouts.reduce((acc, w) => acc + (w.setsDone || 0), 0);
  const totalMinutes = workouts.reduce((acc, w) => acc + (w.durationMin || Math.max(25, (w.setsDone || 8) * 3)), 0);
  const totalVolumeKg = workouts.reduce((acc, w) => acc + (w.totalVolume || 0), 0);
  const trackedExercisesCount = Object.keys(appState.exerciseHistory || {}).length;

  // 1. Topo Total: Treinos | Tempo(min) | Volume(kg)
  document.getElementById("statTotalWorkouts").textContent = totalWorkouts;
  const minEl = document.getElementById("statTotalMinutes");
  if (minEl) minEl.textContent = totalMinutes;

  let formattedVol = `${totalVolumeKg}`;
  if (totalVolumeKg >= 1000) {
    formattedVol = `${(totalVolumeKg / 1000).toFixed(2)}K`;
  }
  document.getElementById("statTotalVolume").textContent = formattedVol;

  const setsEl = document.getElementById("statTotalSets");
  if (setsEl) setsEl.textContent = `${totalSets} séries concluídas`;
  const trkEl = document.getElementById("statTrackedExercises");
  if (trkEl) trkEl.textContent = trackedExercisesCount;

  // 2. Gráfico de Barras "Número de treinos por semana" (Últimas 8 semanas)
  renderWeeklyBarChart(workouts);

  // 3. Seção "Esta semana" (Seg a Dom + Hoje(min) + Média semanal(min))
  renderReportThisWeekSection(workouts);

  // 4. Seção "Frequência dos treinos" (Mapa Anatômico Frente e Costas em tons de Azul)
  renderAnatomicalMuscleMap(workouts);

  // 5. Seção "Histórico" (Cards no estilo escuro da imagem: Nome / Hora + Data | Duração | Volume)
  const sessContainer = document.getElementById("completedSessionsContainer");
  if (totalWorkouts === 0) {
    sessContainer.innerHTML = `
      <div class="bg-bgCard border border-borderSubtle rounded-3xl p-6 text-center text-xs text-slate-400">
        Nenhum treino finalizado ainda. Ao concluir suas séries na aba <strong>Treino</strong>, toque em "Finalizar Treino do Dia".
      </div>
    `;
  } else {
    sessContainer.innerHTML = workouts.map(sess => {
      const titleClean = (sess.dayTitle || "Treino").replace(/^Dia \d+\s*-\s*/i, "");
      const timeStr = sess.timeFormatted || (sess.date && sess.date.split(" ")[1]) || "--:--";
      const dateShort = sess.shortMonthDay || (sess.date && sess.date.split(",")[0]) || "hoje";
      const durStr = formatSessionDuration(sess) + (sess.durationEstimated ? " (est.)" : "");
      const volNum = (sess.totalVolume || 0).toLocaleString("pt-BR");

      return `
        <div class="bg-bgCard border border-borderSubtle rounded-3xl p-4 sm:p-5 space-y-3 shadow-lg">
          <div class="flex items-center justify-between gap-2">
            <div class="min-w-0">
              <h4 class="text-sm sm:text-base font-bold text-white truncate">${escapeHtml(titleClean)}</h4>
              <span class="text-[11px] font-semibold text-accentFg">${escapeHtml(sess.weekdayName || sess.dayLabel || "")} • ${escapeHtml(sess.planName || "")}</span>
            </div>
            <div class="flex items-center gap-1.5 shrink-0">
              <button data-onclick="openEditWorkoutModal('${escapeActionArg(sess.id)}')" class="w-8 h-8 rounded-xl bg-bgCardHover hover:bg-accent text-slate-300 hover:text-white flex items-center justify-center transition" title="Editar este treino passado" aria-label="Editar este treino passado">
                <i class="ph-bold ph-pencil-simple text-xs"></i>
              </button>
              <button data-onclick="confirmDeleteWorkoutSession('${escapeActionArg(sess.id)}')" class="w-8 h-8 rounded-xl bg-bgCardHover hover:bg-red-500/30 text-slate-400 hover:text-red-400 flex items-center justify-center transition" title="Excluir este treino" aria-label="Excluir este treino">
                <i class="ph-bold ph-trash text-xs"></i>
              </button>
            </div>
          </div>
          <div class="grid grid-cols-3 gap-2 pt-1">
            <div>
              <strong class="text-xs sm:text-sm font-bold text-slate-100 block">${escapeHtml(timeStr)}</strong>
              <span class="text-[11px] text-slate-400">${escapeHtml(dateShort)} (${escapeHtml(sess.setsDone || 0)} séries)</span>
            </div>
            <div class="border-l border-borderSubtle pl-3">
              <strong class="text-xs sm:text-sm font-bold text-slate-100 block">${escapeHtml(durStr)}</strong>
              <span class="text-[11px] text-slate-400">Duração</span>
            </div>
            <div class="border-l border-borderSubtle pl-3">
              <strong class="text-xs sm:text-sm font-bold text-slate-100 block">${escapeHtml(volNum)} kg</strong>
              <span class="text-[11px] text-slate-400">Volume</span>
            </div>
          </div>
        </div>
      `;
    }).join("");
  }

  // 5B. Gráfico de Evolução de Carga por Exercício
  populateExerciseLoadSelector();

  // 6. Seção "Meu peso" (Atual, Últimos 30 dias, Gráfico de Área Azul)
  renderWeightTimelineSection();

  // Lista de Recordes por Exercício (dentro do acordeão auxiliar)
  const recContainer = document.getElementById("exerciseRecordsContainer");
  const entries = Object.entries(appState.exerciseHistory || {});
  if (recContainer) {
    if (entries.length === 0) {
      recContainer.innerHTML = `<p class="text-xs text-slate-400 text-center py-2">Sem cargas registradas ainda.</p>`;
    } else {
      recContainer.innerHTML = entries
        .sort((a, b) => (b[1].maxWeight || 0) - (a[1].maxWeight || 0))
        .map(([exName, data]) => `
          <div class="bg-bgMain border border-borderSubtle rounded-xl p-2.5 flex items-center justify-between gap-2">
            <span class="text-xs font-bold text-white truncate">${escapeHtml(exName)}</span>
            <span class="text-xs text-accentFg font-bold shrink-0">Última: ${escapeHtml(data.lastWeight)}kg • PR: ${escapeHtml(data.maxWeight)}kg</span>
          </div>
        `).join("");
    }
  }
}

// Gráfico de Barras "Número de treinos por semana" (Últimas 8 semanas igual à imagem)
function renderWeeklyBarChart(workouts) {
  const container = document.getElementById("weeklyWorkoutsBarChart");
  if (!container) return;

  const now = new Date();
  const dayOfWeek = now.getDay();
  const diffToMonday = dayOfWeek === 0 ? -6 : 1 - dayOfWeek;
  const currentMonday = new Date(now.getFullYear(), now.getMonth(), now.getDate() + diffToMonday);

  const monthsShort = ["JAN", "FEV", "MAR", "ABR", "MAI", "JUN", "JUL", "AGO", "SET", "OUT", "NOV", "DEZ"];
  const weeksData = [];

  for (let w = 7; w >= 0; w--) {
    const start = new Date(currentMonday.getFullYear(), currentMonday.getMonth(), currentMonday.getDate() - w * 7);
    const end = new Date(start.getFullYear(), start.getMonth(), start.getDate() + 6);
    const startIso = toLocalIsoDate(start);
    const endIso = toLocalIsoDate(end);

    const count = workouts.filter(sess => {
      const iso = sess.isoDate || "";
      return iso >= startIso && iso <= endIso;
    }).length;

    weeksData.push({
      dayNum: start.getDate(),
      monthLabel: monthsShort[start.getMonth()],
      count: count,
      isCurrent: w === 0
    });
  }

  const maxScale = 8;
  container.innerHTML = `
    <div class="relative flex-1 flex items-end justify-between pl-6 pr-2 pt-4 pb-1 border-b border-slate-700/50">
      <!-- Eixo Y (2, 4, 6, 8) e Linhas Pontilhadas -->
      <div class="absolute inset-0 flex flex-col justify-between pointer-events-none pr-2 pb-1">
        ${[8, 6, 4, 2].map(val => `
          <div class="flex items-center gap-2 w-full">
            <span class="text-[10px] text-slate-400 w-4 text-right">${val}</span>
            <div class="flex-1 border-b border-dashed border-slate-700/50"></div>
          </div>
        `).join("")}
        <div class="h-0"></div>
      </div>

      <!-- Barras das 8 Semanas -->
      ${weeksData.map(wk => {
        const pctHeight = Math.min(100, (wk.count / maxScale) * 100);
        return `
          <div class="relative z-10 flex flex-col items-center justify-end h-full flex-1">
            ${wk.count > 0 ? `<span class="text-[10px] font-bold text-white mb-1">${wk.count}</span>` : ""}
            <div
              class="w-3 sm:w-4 rounded-full transition-all duration-500 ${
                wk.isCurrent ? "bg-accent" : "bg-accent"
              }"
              style="height: ${wk.count > 0 ? Math.max(12, pctHeight) : 0}%"
            ></div>
          </div>
        `;
      }).join("")}
    </div>

    <!-- Rótulos das Semanas no Eixo X -->
    <div class="flex items-center justify-between pl-6 pr-2 pt-2">
      ${weeksData.map(wk => `
        <div class="flex-1 text-center leading-tight">
          <span class="text-[10px] text-slate-400 block">${wk.dayNum}</span>
          <span class="text-[9px] text-slate-400 uppercase block">${wk.monthLabel}</span>
        </div>
      `).join("")}
    </div>
  `;
}

// Seção "Esta semana" (Pílulas Seg a Dom + Hoje(min) e Média Semanal(min))
function renderReportThisWeekSection(workouts) {
  const pillsEl = document.getElementById("reportThisWeekPills");
  const todayMinEl = document.getElementById("reportTodayMinutes");
  const avgMinEl = document.getElementById("reportWeeklyAvgMinutes");
  if (!pillsEl) return;

  const now = new Date();
  const todayIso = toLocalIsoDate(now);
  const dayOfWeek = now.getDay();
  const diffToMonday = dayOfWeek === 0 ? -6 : 1 - dayOfWeek;
  const monday = new Date(now.getFullYear(), now.getMonth(), now.getDate() + diffToMonday);

  const labels = ["Seg", "Ter", "Quar", "Quin", "Sex", "Sáb", "Dom"];
  let weekTotalMinutes = 0;
  let todayMinutes = 0;

  const htmlPills = [];
  for (let i = 0; i < 7; i++) {
    const d = new Date(monday.getFullYear(), monday.getMonth(), monday.getDate() + i);
    const iso = toLocalIsoDate(d);
    const dayWorkouts = workouts.filter(w => w.isoDate === iso);
    const didTrain = dayWorkouts.length > 0;

    const minsOnDay = dayWorkouts.reduce((acc, w) => acc + (w.durationMin || 50), 0);
    weekTotalMinutes += minsOnDay;
    if (iso === todayIso) todayMinutes = minsOnDay;

    htmlPills.push(`
      <div class="flex flex-col items-center gap-2">
        <span class="text-xs text-slate-400">${labels[i]}</span>
        <div class="w-9 h-9 sm:w-10 sm:h-10 rounded-full flex items-center justify-center font-display font-bold text-xs sm:text-sm transition ${
          didTrain
            ? "bg-accent text-white shadow-lg shadow-accent/30"
            : iso === todayIso
            ? "bg-bgCardHover text-white border border-accent"
            : "bg-bgCardHover text-slate-300"
        }">
          ${d.getDate()}
        </div>
      </div>
    `);
  }

  pillsEl.innerHTML = htmlPills.join("");
  if (todayMinEl) todayMinEl.textContent = todayMinutes;
  if (avgMinEl) avgMinEl.textContent = (weekTotalMinutes / 7).toFixed(1);
}

// Mapa Anatômico Muscular Frente e Costas (Colorindo Músculos Trabalhados em Azul como na Imagem)
function renderAnatomicalMuscleMap(workouts) {
  const mapContainer = document.getElementById("anatomicalMuscleMapContainer");
  const chipsContainer = document.getElementById("muscleFrequencyChips");
  const periodSelect = document.getElementById("muscleHeatmapPeriodSelect");
  if (!mapContainer) return;

  const period = periodSelect ? periodSelect.value : "week";
  const now = new Date();
  const todayStart = new Date(now.getFullYear(), now.getMonth(), now.getDate());
  const filteredWorkouts = workouts.filter(w => {
    if (period === "all" || !w.isoDate) return true;
    const parts = w.isoDate.split("-").map(Number);
    const wDate = new Date(parts[0], parts[1] - 1, parts[2]);
    const diffDays = Math.round((todayStart - wDate) / (1000 * 60 * 60 * 24));
    return diffDays >= 0 && (period === "week" ? diffDays <= 7 : diffDays <= 30);
  });

  const counts = {
    Peito: 0,
    Costas: 0,
    Ombros: 0,
    Bíceps: 0,
    Tríceps: 0,
    Pernas: 0,
    Abdômen: 0
  };

  filteredWorkouts.forEach(w => {
    if (w.musclesWorked) {
      Object.entries(w.musclesWorked).forEach(([m, sets]) => {
        if (counts[m] !== undefined) counts[m] += sets;
      });
    } else if (w.dayTitle) {
      const t = w.dayTitle.toLowerCase();
      if (t.includes("peito")) counts.Peito += 12;
      if (t.includes("costas")) counts.Costas += 12;
      if (t.includes("ombro")) counts.Ombros += 10;
      if (t.includes("braço") || t.includes("bíceps")) { counts.Bíceps += 8; counts.Tríceps += 8; }
      if (t.includes("perna") || t.includes("glúteo") || t.includes("quadríceps")) counts.Pernas += 16;
      if (t.includes("abdômen")) counts.Abdômen += 6;
    }
  });

  // Retorna cor de intensidade azul conforme volume de séries no período
  function getMuscleFill(muscleKey) {
    const val = counts[muscleKey] || 0;
    if (val >= 14) return "#4772FF"; // Alta
    if (val >= 7) return "#314CB6";  // Média
    if (val >= 1) return "#23326E";  // Baixa
    return "#2B303C";                // Inativo
  }

  mapContainer.innerHTML = `
    <!-- SILHUETA ANATÔMICA FRONTAL -->
    <svg viewBox="0 0 140 260" role="img" aria-label="Mapa muscular frontal" class="w-36 sm:w-44 h-auto drop-shadow-lg">
      <!-- Cabeça e Pescoço -->
      <circle cx="70" cy="24" r="14" fill="#363B48" />
      <rect x="64" y="36" width="12" height="8" rx="3" fill="#363B48" />

      <!-- Ombros (Deltoides) -->
      <path d="M40 46 Q50 42 54 56 L42 64 Q36 54 40 46 Z" fill="${getMuscleFill("Ombros")}" />
      <path d="M100 46 Q90 42 86 56 L98 64 Q104 54 100 46 Z" fill="${getMuscleFill("Ombros")}" />

      <!-- Peitoral Maior -->
      <path d="M53 45 L69 45 L69 68 L51 64 Z" rx="4" fill="${getMuscleFill("Peito")}" />
      <path d="M87 45 L71 45 L71 68 L89 64 Z" rx="4" fill="${getMuscleFill("Peito")}" />

      <!-- Abdômen (Core / 6-Pack e Oblíquos) -->
      <rect x="57" y="70" width="11" height="10" rx="2" fill="${getMuscleFill("Abdômen")}" />
      <rect x="72" y="70" width="11" height="10" rx="2" fill="${getMuscleFill("Abdômen")}" />
      <rect x="57" y="82" width="11" height="10" rx="2" fill="${getMuscleFill("Abdômen")}" />
      <rect x="72" y="82" width="11" height="10" rx="2" fill="${getMuscleFill("Abdômen")}" />
      <rect x="58" y="94" width="10" height="11" rx="2" fill="${getMuscleFill("Abdômen")}" />
      <rect x="72" y="94" width="10" height="11" rx="2" fill="${getMuscleFill("Abdômen")}" />

      <!-- Bíceps e Antebraços -->
      <path d="M39 66 L50 66 L46 92 L35 90 Z" fill="${getMuscleFill("Bíceps")}" />
      <path d="M101 66 L90 66 L94 92 L105 90 Z" fill="${getMuscleFill("Bíceps")}" />
      <path d="M34 94 L45 94 L39 122 L30 118 Z" fill="${getMuscleFill("Bíceps")}" />
      <path d="M106 94 L95 94 L101 122 L110 118 Z" fill="${getMuscleFill("Bíceps")}" />

      <!-- Quadríceps & Adutores -->
      <path d="M52 108 L68 108 L65 168 L49 164 Z" fill="${getMuscleFill("Pernas")}" />
      <path d="M88 108 L72 108 L75 168 L91 164 Z" fill="${getMuscleFill("Pernas")}" />

      <!-- Panturrilhas / Tibiais -->
      <path d="M50 172 L64 172 L61 232 L52 232 Z" fill="${getMuscleFill("Pernas")}" />
      <path d="M90 172 L76 172 L79 232 L88 232 Z" fill="${getMuscleFill("Pernas")}" />
    </svg>

    <!-- SILHUETA ANATÔMICA DORSAL (COSTAS) -->
    <svg viewBox="0 0 140 260" role="img" aria-label="Mapa muscular posterior" class="w-36 sm:w-44 h-auto drop-shadow-lg">
      <!-- Cabeça e Nuca -->
      <circle cx="70" cy="24" r="14" fill="#363B48" />
      <rect x="64" y="36" width="12" height="8" rx="3" fill="#363B48" />

      <!-- Deltoide Posterior -->
      <path d="M40 46 Q50 42 54 56 L42 64 Q36 54 40 46 Z" fill="${getMuscleFill("Ombros")}" />
      <path d="M100 46 Q90 42 86 56 L98 64 Q104 54 100 46 Z" fill="${getMuscleFill("Ombros")}" />

      <!-- Trapézio, Dorsal (V-Taper) e Lombar -->
      <polygon points="54,44 86,44 70,68" fill="${getMuscleFill("Costas")}" />
      <path d="M52 54 L68 68 L68 104 L56 98 Z" fill="${getMuscleFill("Costas")}" />
      <path d="M88 54 L72 68 L72 104 L84 98 Z" fill="${getMuscleFill("Costas")}" />

      <!-- Tríceps Braquial -->
      <path d="M39 66 L50 66 L46 92 L35 90 Z" fill="${getMuscleFill("Tríceps")}" />
      <path d="M101 66 L90 66 L94 92 L105 90 Z" fill="${getMuscleFill("Tríceps")}" />
      <path d="M34 94 L45 94 L39 122 L30 118 Z" fill="#363B48" />
      <path d="M106 94 L95 94 L101 122 L110 118 Z" fill="#363B48" />

      <!-- Glúteos e Posteriores de Coxa (Isquiotibiais) -->
      <ellipse cx="61" cy="116" rx="10" ry="11" fill="${getMuscleFill("Pernas")}" />
      <ellipse cx="79" cy="116" rx="10" ry="11" fill="${getMuscleFill("Pernas")}" />
      <path d="M52 128 L67 128 L64 170 L50 166 Z" fill="${getMuscleFill("Pernas")}" />
      <path d="M88 128 L73 128 L76 170 L90 166 Z" fill="${getMuscleFill("Pernas")}" />

      <!-- Panturrilhas (Gastrocnêmio / Sóleo) -->
      <path d="M50 174 L64 174 L61 232 L52 232 Z" fill="${getMuscleFill("Pernas")}" />
      <path d="M90 174 L76 174 L79 232 L88 232 Z" fill="${getMuscleFill("Pernas")}" />
    </svg>
  `;

  if (chipsContainer) {
    chipsContainer.innerHTML = Object.entries(counts)
      .map(([m, c]) => `
        <span class="px-2.5 py-1 rounded-full text-[10px] font-bold border ${
          c > 0
            ? "bg-accent/20 border-accent text-white"
            : "bg-bgCardHover border-borderSubtle text-slate-400"
        }">
          ${m}: ${c} séries
        </span>
      `).join("");
  }
}

// Renderiza a Seção "Meu peso" idêntica à imagem (Atual grande em azul, variação 30 dias e gráfico de área azul com balão)
