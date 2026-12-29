/**
 * Motor de treino HIIT e Tabata
 */

import { playTimerBeep } from "../core/audio.js";
import { appState } from "../core/state.js";
import { saveState } from "../core/storage.js";
import { showToast } from "../core/ui.js";
import { WEEKDAYS_FULL_PT, WEEKDAYS_SHORT_PT, createUniqueId, formatDuration, toLocalIsoDate } from "../core/utils.js";
import { renderHistoryTab } from "./report/report-tab.js";
import { triggerVibration } from "./workout/timers.js";

/*************************************************************************
 * 14D. MOTOR DE TREINO HIIT & TABATA (EXERCÍCIOS SEM APARELHOS)
 *************************************************************************/
const HIIT_BODYWEIGHT_EXERCISES = [
  { id: "hiit_1", name: "Polichinelo (Jumping Jacks)", focus: "Corpo Todo • Cardio", level: "Iniciante", tip: "Salte abrindo pernas e elevando os braços acima da cabeça em ritmo contínuo." },
  { id: "hiit_2", name: "Burpee Completo (ou Sprawl)", focus: "Corpo Todo • Explosão", level: "Intenso", tip: "Agache, apoie as mãos no chão, jogue os pés atrás, volte e salte para cima." },
  { id: "hiit_3", name: "Escalador (Mountain Climber)", focus: "Abdômen • Cardio", level: "Moderado", tip: "Em posição de prancha alta, traga os joelhos alternadamente em direção ao peito rápido." },
  { id: "hiit_4", name: "Corrida Estacionária (Skipping Alto)", focus: "Cardio • Pernas", level: "Iniciante", tip: "Corra no lugar elevando os joelhos na linha do quadril e coordenando os braços." },
  { id: "hiit_5", name: "Agachamento com Salto (Jump Squat)", focus: "Quadríceps • Glúteos", level: "Intenso", tip: "Agache até 90° com coluna firme e salte verticalmente amortecendo a queda nos joelhos." },
  { id: "hiit_6", name: "Avanço Alternado (com ou sem Salto)", focus: "Pernas • Glúteos", level: "Moderado", tip: "Dê um passo à frente flexionando ambos os joelhos a 90° e alterne as pernas." },
  { id: "hiit_7", name: "Flexão de Braços no Solo", focus: "Peito • Tríceps • Core", level: "Moderado", tip: "Mãos na largura dos ombros, cotovelos a 45° para trás, desça o peito próximo ao solo." },
  { id: "hiit_8", name: "Prancha com Toque no Ombro", focus: "Core • Estabilidade", level: "Iniciante", tip: "Em prancha alta, toque o ombro oposto alternando as mãos sem girar o quadril." },
  { id: "hiit_9", name: "Abdominal Bicicleta", focus: "Abdômen • Oblíquos", level: "Iniciante", tip: "Deitado, gire o tronco aproximando o cotovelo do joelho oposto em movimento contínuo." },
  { id: "hiit_10", name: "Salto Lateral (Skater Jump)", focus: "Agilidade • Glúteo Médio", level: "Moderado", tip: "Salte lateralmente de uma perna para a outra levando o pé livre atrás para equilibrar." },
  { id: "hiit_11", name: "Sprawl (Meio Burpee sem Flexão)", focus: "Corpo Todo • Rápido", level: "Moderado", tip: "Apoie as mãos no solo, estenda os pés atrás em prancha, puxe de volta e fique de pé." },
  { id: "hiit_12", name: "Prancha Abre e Fecha (Plank Jacks)", focus: "Core • Cardio", level: "Moderado", tip: "Em prancha nos antebraços ou mãos, salte abrindo e fechando os pés mantendo a lombar firme." }
];

let hiitConfig = {
  mode: "tabata",        // "tabata" ou "custom"
  tabataBlocks: 1,       // 1 bloco = 8 rounds de 20s/10s (4 min)
  totalMinutes: 10,
  exerciseCount: 5,
  workSeconds: 30,
  restSeconds: 30,
  selectedIds: ["hiit_1", "hiit_3", "hiit_4", "hiit_5", "hiit_2"]
};

let hiitRuntime = {
  active: false,
  paused: false,
  steps: [],
  currentIndex: 0,
  stepEndTimestamp: 0,
  stepRemainingSec: 0,
  stepTotalSec: 0,
  intervalId: null,
  lastBeepSecond: -1,
  startedAt: 0,
  pausedAt: 0,
  pausedTotalMs: 0
};

export function validateHiitCustomConfig({ totalMin, exCount, workSec, restSec }) {
  if (!Number.isFinite(totalMin) || !Number.isFinite(workSec) || !Number.isFinite(restSec) || !Number.isFinite(exCount)) {
    return { valid: false, message: "Preencha valores numéricos válidos para o HIIT personalizado." };
  }
  if (totalMin <= 0 || workSec <= 0) {
    return { valid: false, message: "Informe um tempo total e um tempo por exercício maiores que zero." };
  }
  if (exCount < 1) {
    return { valid: false, message: "Informe pelo menos 1 exercício para o HIIT." };
  }
  if (restSec < 0) {
    return { valid: false, message: "O tempo de descanso não pode ser negativo." };
  }
  const totalHiitSeconds = totalMin * 60;
  if (workSec > totalHiitSeconds) {
    return {
      valid: false,
      message: `Tempo inválido: o tempo de cada exercício (${workSec}s) não pode ser maior que o tempo total do HIIT (${totalHiitSeconds}s / ${totalMin} min).`
    };
  }
  const cycleSec = workSec + restSec;
  if (cycleSec <= 0) {
    return { valid: false, message: "A duração de cada ciclo deve ser maior que zero." };
  }
  const roundsCount = Math.max(1, Math.floor(totalHiitSeconds / cycleSec));
  return { valid: true, roundsCount, cycleSec, totalHiitSeconds };
}

export function renderHiitSection() {
  const grid = document.getElementById("hiitExercisesGrid");
  const countLbl = document.getElementById("hiitSelectedCountLabel");
  if (!grid) return;

  if (countLbl) countLbl.textContent = hiitConfig.selectedIds.length;

  grid.innerHTML = HIIT_BODYWEIGHT_EXERCISES.map(ex => {
    const isSel = hiitConfig.selectedIds.includes(ex.id);
    return `
      <div data-onclick="toggleHiitExercise('${ex.id}')" class="cursor-pointer p-3.5 rounded-2xl border transition flex items-start justify-between gap-2.5 ${
        isSel
          ? "bg-warning/15 border-warning text-white shadow"
          : "bg-bgInput border-borderSubtle hover:border-slate-500 text-slate-300"
      }">
        <div class="min-w-0 flex-1">
          <div class="flex items-center gap-1.5 flex-wrap">
            <strong class="text-xs sm:text-sm font-bold text-white">${ex.name}</strong>
            <span class="text-[9px] px-1.5 py-0.5 rounded bg-bgMain text-accent2Fg border border-borderSubtle font-bold uppercase">${ex.level}</span>
          </div>
          <span class="text-[10px] text-warning font-semibold block mt-0.5">${ex.focus}</span>
          <p class="text-[11px] text-slate-400 mt-1 leading-snug">${ex.tip}</p>
        </div>
        <div class="w-6 h-6 rounded-lg flex items-center justify-center shrink-0 mt-0.5 ${
          isSel ? "bg-warning text-bgMain" : "bg-bgMain border border-borderSubtle text-slate-400"
        }">
          <i class="ph-bold ph-check text-xs"></i>
        </div>
      </div>
    `;
  }).join("");

  onHiitCustomConfigChange();
}

export function setHiitMode(mode) {
  hiitConfig.mode = mode;
  const btnTab = document.getElementById("hiitModeBtnTabata");
  const btnCus = document.getElementById("hiitModeBtnCustom");
  const cardTab = document.getElementById("hiitTabataOptionsCard");
  const cardCus = document.getElementById("hiitCustomOptionsCard");

  if (mode === "tabata") {
    btnTab.className = "py-2.5 px-3 rounded-xl text-xs font-display font-bold uppercase tracking-wider bg-warning text-bgMain transition flex items-center justify-center gap-1.5 shadow";
    btnCus.className = "py-2.5 px-3 rounded-xl text-xs font-display font-bold uppercase tracking-wider text-slate-300 hover:text-white transition flex items-center justify-center gap-1.5";
    cardTab.classList.remove("hidden");
    cardCus.classList.add("hidden");
  } else {
    btnCus.className = "py-2.5 px-3 rounded-xl text-xs font-display font-bold uppercase tracking-wider bg-accent2 text-bgMain transition flex items-center justify-center gap-1.5 shadow";
    btnTab.className = "py-2.5 px-3 rounded-xl text-xs font-display font-bold uppercase tracking-wider text-slate-300 hover:text-white transition flex items-center justify-center gap-1.5";
    cardCus.classList.remove("hidden");
    cardTab.classList.add("hidden");
  }
  onHiitCustomConfigChange();
}

export function selectTabataBlocks(blocks) {
  hiitConfig.tabataBlocks = blocks;
  document.querySelectorAll(".tabata-block-btn").forEach(btn => {
    const b = Number(btn.dataset.tblocks);
    if (b === blocks) {
      btn.className = "tabata-block-btn py-2.5 rounded-xl border-2 border-warning bg-warning/15 text-white font-display font-bold text-xs";
    } else {
      btn.className = "tabata-block-btn py-2.5 rounded-xl border border-borderSubtle bg-bgInput text-slate-300 font-display font-bold text-xs";
    }
  });
  onHiitCustomConfigChange();
}

export function toggleHiitExercise(exId) {
  const idx = hiitConfig.selectedIds.indexOf(exId);
  if (idx !== -1) {
    if (hiitConfig.selectedIds.length <= 1) {
      showToast("Mantenha pelo menos 1 exercício selecionado para o HIIT!", "warning");
      return;
    }
    hiitConfig.selectedIds.splice(idx, 1);
  } else {
    hiitConfig.selectedIds.push(exId);
  }
  renderHiitSection();
}

export function randomizeHiitSelection() {
  const targetCount = hiitConfig.mode === "custom"
    ? Math.min(HIIT_BODYWEIGHT_EXERCISES.length, Math.max(1, parseInt(document.getElementById("hiitExerciseCountInput")?.value, 10) || 5))
    : 4;
  const shuffled = [...HIIT_BODYWEIGHT_EXERCISES].sort(() => Math.random() - 0.5);
  hiitConfig.selectedIds = shuffled.slice(0, targetCount).map(e => e.id);
  renderHiitSection();
  showToast(`${targetCount} exercícios sem aparelhos sorteados!`, "info");
}

export function onHiitCustomConfigChange() {
  const feedbackBox = document.getElementById("hiitValidationFeedback");
  const feedbackText = document.getElementById("hiitValidationText");
  const startBtn = document.getElementById("startHiitBtn");
  const startBtnText = document.getElementById("startHiitBtnText");

  if (hiitConfig.mode === "tabata") {
    const totalMin = hiitConfig.tabataBlocks * 4;
    if (startBtn) {
      startBtn.disabled = false;
      startBtn.classList.remove("opacity-50", "cursor-not-allowed");
    }
    if (startBtnText) startBtnText.textContent = `Iniciar Tabata (${totalMin} min • ${hiitConfig.tabataBlocks * 8} rounds)`;
    return true;
  }

  const readInt = (id, fallback) => {
    const raw = document.getElementById(id)?.value;
    if (raw === undefined || raw === null || String(raw).trim() === "") return fallback;
    return parseInt(raw, 10);
  };
  const totalMin = readInt("hiitTotalMinutesInput", 0);
  const exCount = readInt("hiitExerciseCountInput", 1);
  const workSec = readInt("hiitWorkSecondsInput", 0);
  const restSec = readInt("hiitRestSecondsInput", 0);

  hiitConfig.totalMinutes = totalMin;
  hiitConfig.exerciseCount = exCount;
  hiitConfig.workSeconds = workSec;
  hiitConfig.restSeconds = restSec;

  const check = validateHiitCustomConfig({ totalMin, exCount, workSec, restSec });
  if (!check.valid) {
    if (feedbackBox) feedbackBox.className = "bg-red-950/60 border border-red-500 rounded-2xl p-3 text-xs text-red-200 flex items-center gap-2";
    if (feedbackText) feedbackText.textContent = check.message;
    if (startBtn) { startBtn.disabled = true; startBtn.classList.add("opacity-50", "cursor-not-allowed"); }
    return false;
  }

  const roundsCount = check.roundsCount;
  if (feedbackBox) feedbackBox.className = "bg-bgMain border border-accent/40 rounded-2xl p-3 text-xs text-slate-200 flex items-center gap-2";
  if (feedbackText) {
    feedbackText.innerHTML = `<strong>Treino pronto:</strong> ${roundsCount} rounds de ${workSec}s esforço + ${restSec}s descanso alternando ${exCount} exercícios (${totalMin} min).`;
  }
  if (startBtn) {
    startBtn.disabled = false;
    startBtn.classList.remove("opacity-50", "cursor-not-allowed");
  }
  if (startBtnText) startBtnText.textContent = `Iniciar HIIT Personalizado (${totalMin} min)`;
  return true;
}

export function startHiitWorkout() {
  if (!onHiitCustomConfigChange()) {
    showToast("Corrija o tempo do exercício antes de iniciar!", "warning");
    return;
  }

  let pool = HIIT_BODYWEIGHT_EXERCISES.filter(e => hiitConfig.selectedIds.includes(e.id));
  if (pool.length === 0) pool = HIIT_BODYWEIGHT_EXERCISES.slice(0, 4);

  const steps = [];
  // Preparação inicial de 5s
  steps.push({
    type: "prep",
    label: "PREPARE-SE",
    duration: 5,
    exercise: pool[0],
    roundInfo: "Aquecimento Inicial"
  });

  if (hiitConfig.mode === "tabata") {
    const totalRounds = hiitConfig.tabataBlocks * 8;
    for (let r = 0; r < totalRounds; r++) {
      const ex = pool[r % pool.length];
      steps.push({
        type: "work",
        label: "ESFORÇO MÁXIMO",
        duration: 20,
        exercise: ex,
        roundInfo: `Round ${r + 1} de ${totalRounds} (Tabata)`
      });
      if (r < totalRounds - 1) {
        steps.push({
          type: "rest",
          label: "DESCANSO",
          duration: 10,
          exercise: pool[(r + 1) % pool.length],
          roundInfo: `Descanso • Round ${r + 1}/${totalRounds}`
        });
      }
    }
  } else {
    const exLimit = Math.min(pool.length, hiitConfig.exerciseCount);
    const activePool = pool.slice(0, exLimit);
    const totalSec = hiitConfig.totalMinutes * 60;
    const cycleSec = hiitConfig.workSeconds + hiitConfig.restSeconds;
    const totalRounds = Math.max(1, Math.floor(totalSec / cycleSec));

    for (let r = 0; r < totalRounds; r++) {
      const ex = activePool[r % activePool.length];
      steps.push({
        type: "work",
        label: "ESFORÇO",
        duration: hiitConfig.workSeconds,
        exercise: ex,
        roundInfo: `Round ${r + 1} de ${totalRounds}`
      });
      if (r < totalRounds - 1 && hiitConfig.restSeconds > 0) {
        steps.push({
          type: "rest",
          label: "DESCANSO",
          duration: hiitConfig.restSeconds,
          exercise: activePool[(r + 1) % activePool.length],
          roundInfo: `Descanso • Round ${r + 1}/${totalRounds}`
        });
      }
    }
  }

  if (hiitRuntime.intervalId) clearInterval(hiitRuntime.intervalId);
  hiitRuntime = {
    active: true,
    paused: false,
    steps: steps,
    currentIndex: 0,
    stepEndTimestamp: Date.now() + steps[0].duration * 1000,
    stepRemainingSec: steps[0].duration,
    stepTotalSec: steps[0].duration,
    intervalId: null,
    lastBeepSecond: -1,
    startedAt: Date.now(),
    pausedAt: 0,
    pausedTotalMs: 0
  };

  document.getElementById("hiitSetupContainer").classList.add("hidden");
  document.getElementById("hiitActivePlayerCard").classList.remove("hidden");
  playTimerBeep("check");
  renderHiitPlayerUI();

  hiitRuntime.intervalId = setInterval(tickHiitTimer, 200);
}

function tickHiitTimer() {
  if (!hiitRuntime.active || hiitRuntime.paused) return;
  const diffMs = hiitRuntime.stepEndTimestamp - Date.now();
  const remSec = Math.max(0, Math.ceil(diffMs / 1000));
  hiitRuntime.stepRemainingSec = remSec;

  if (remSec <= 3 && remSec >= 1 && hiitRuntime.lastBeepSecond !== remSec) {
    hiitRuntime.lastBeepSecond = remSec;
    playTimerBeep("check");
  }

  if (remSec <= 0) {
    advanceHiitStep();
    return;
  }
  renderHiitPlayerUI();
}

function advanceHiitStep() {
  hiitRuntime.currentIndex++;
  if (hiitRuntime.currentIndex >= hiitRuntime.steps.length) {
    stopHiitWorkout(true);
    return;
  }
  const nextStep = hiitRuntime.steps[hiitRuntime.currentIndex];
  hiitRuntime.stepTotalSec = nextStep.duration;
  hiitRuntime.stepRemainingSec = nextStep.duration;
  hiitRuntime.stepEndTimestamp = Date.now() + nextStep.duration * 1000;
  hiitRuntime.lastBeepSecond = -1;

  playTimerBeep("finish");
  triggerVibration(nextStep.type === "work" ? [250, 80, 250] : [180]);
  renderHiitPlayerUI();
}

function renderHiitPlayerUI() {
  const step = hiitRuntime.steps[hiitRuntime.currentIndex];
  if (!step) return;

  const card = document.getElementById("hiitActivePlayerCard");
  const badge = document.getElementById("hiitPhaseBadge");
  const roundBadge = document.getElementById("hiitRoundCounterBadge");
  const clock = document.getElementById("hiitTimerClock");
  const exName = document.getElementById("hiitCurrentExerciseName");
  const exTip = document.getElementById("hiitCurrentExerciseTip");
  const bar = document.getElementById("hiitIntervalProgressBar");
  const nextUp = document.getElementById("hiitNextUpText");
  const totalRemEl = document.getElementById("hiitTotalRemainingText");

  const mins = Math.floor(hiitRuntime.stepRemainingSec / 60);
  const secs = hiitRuntime.stepRemainingSec % 60;
  clock.textContent = `${String(mins).padStart(2, "0")}:${String(secs).padStart(2, "0")}`;
  roundBadge.textContent = step.roundInfo;

  if (step.type === "work") {
    card.className = "bg-gradient-to-br from-bgCard via-bgCard to-accent/10 border-2 border-accent rounded-3xl p-5 sm:p-6 shadow-2xl space-y-4";
    badge.className = "px-3 py-1 rounded-full text-xs font-display font-bold uppercase tracking-wider bg-accent text-white";
    bar.className = "h-full bg-accent transition-all duration-200";
    exName.className = "text-xl sm:text-2xl font-display font-bold text-accentFg";
    exName.textContent = step.exercise.name;
    exTip.textContent = step.exercise.tip;
  } else if (step.type === "rest") {
    card.className = "bg-gradient-to-br from-bgCard via-bgCard to-accent2/10 border-2 border-accent2 rounded-3xl p-5 sm:p-6 shadow-2xl space-y-4";
    badge.className = "px-3 py-1 rounded-full text-xs font-display font-bold uppercase tracking-wider bg-accent2 text-bgMain";
    bar.className = "h-full bg-accent2 transition-all duration-200";
    exName.className = "text-xl sm:text-2xl font-display font-bold text-accent2Fg";
    exName.textContent = "Respire e Recupere";
    exTip.textContent = `Próximo movimento: ${step.exercise.name}`;
  } else {
    card.className = "bg-gradient-to-br from-bgCard via-bgCard to-amber-950/40 border-2 border-warning rounded-3xl p-5 sm:p-6 shadow-2xl space-y-4";
    badge.className = "px-3 py-1 rounded-full text-xs font-display font-bold uppercase tracking-wider bg-warning text-bgMain";
    bar.className = "h-full bg-warning transition-all duration-200";
    exName.className = "text-xl sm:text-2xl font-display font-bold text-warning";
    exName.textContent = `Prepare-se: ${step.exercise.name}`;
    exTip.textContent = step.exercise.tip;
  }
  badge.textContent = step.label;

  const pct = step.duration > 0 ? Math.max(0, (hiitRuntime.stepRemainingSec / step.duration) * 100) : 0;
  bar.style.width = `${pct}%`;

  const upcoming = hiitRuntime.steps.slice(hiitRuntime.currentIndex + 1).find(s => s.type === "work");
  nextUp.textContent = upcoming ? `A seguir: ${upcoming.exercise.name}` : "Última etapa!";

  const remFutureSec = hiitRuntime.steps
    .slice(hiitRuntime.currentIndex + 1)
    .reduce((acc, s) => acc + s.duration, 0) + hiitRuntime.stepRemainingSec;
  const rMin = Math.floor(remFutureSec / 60);
  const rSec = remFutureSec % 60;
  totalRemEl.textContent = `Restante: ${String(rMin).padStart(2, "0")}:${String(rSec).padStart(2, "0")}`;
}

export function togglePauseHiit() {
  if (!hiitRuntime.active) return;
  hiitRuntime.paused = !hiitRuntime.paused;
  const icon = document.getElementById("hiitPauseIcon");
  const lbl = document.getElementById("hiitPauseLabel");
  if (hiitRuntime.paused) {
    hiitRuntime.pausedAt = Date.now();
    icon.className = "ph-fill ph-play text-base text-warning";
    lbl.textContent = "Retomar";
  } else {
    if (hiitRuntime.pausedAt > 0) {
      hiitRuntime.pausedTotalMs += Math.max(0, Date.now() - hiitRuntime.pausedAt);
      hiitRuntime.pausedAt = 0;
    }
    hiitRuntime.stepEndTimestamp = Date.now() + hiitRuntime.stepRemainingSec * 1000;
    icon.className = "ph-fill ph-pause text-base";
    lbl.textContent = "Pausar";
  }
}

export function skipHiitStep() {
  if (!hiitRuntime.active) return;
  advanceHiitStep();
}

export function stopHiitWorkout(completedNaturally = false) {
  if (hiitRuntime.intervalId) {
    clearInterval(hiitRuntime.intervalId);
    hiitRuntime.intervalId = null;
  }
  const wasActive = hiitRuntime.active;
  hiitRuntime.active = false;
  document.getElementById("hiitActivePlayerCard").classList.add("hidden");
  document.getElementById("hiitSetupContainer").classList.remove("hidden");

  if (completedNaturally && wasActive) {
    playTimerBeep("finish");
    triggerVibration([300, 120, 300, 120, 400]);
    const extraPausedMs = hiitRuntime.paused && hiitRuntime.pausedAt > 0 ? Math.max(0, Date.now() - hiitRuntime.pausedAt) : 0;
    const activeMs = Math.max(0, Date.now() - hiitRuntime.startedAt - hiitRuntime.pausedTotalMs - extraPausedMs);
    const elapsedSec = Math.max(1, Math.round(activeMs / 1000));
    const elapsedMin = Math.max(1, Math.round(elapsedSec / 60));
    const now = new Date();
    const title = hiitConfig.mode === "tabata"
      ? `HIIT Tabata (${hiitConfig.tabataBlocks * 4} min)`
      : `HIIT Personalizado (${elapsedMin} min)`;
    const roundsDone = hiitRuntime.steps.filter(s => s.type === "work").length;

    appState.completedWorkouts.unshift({
      id: createUniqueId("hiit"),
      isoDate: toLocalIsoDate(now),
      timestamp: now.getTime(),
      weekdayName: WEEKDAYS_FULL_PT[now.getDay()],
      weekdayShort: WEEKDAYS_SHORT_PT[now.getDay()],
      timeFormatted: now.toLocaleTimeString("en-US", { hour: "2-digit", minute: "2-digit" }),
      shortMonthDay: now.toLocaleDateString("pt-BR", { month: "short", day: "2-digit" }),
      date: now.toLocaleString("pt-BR", { dateStyle: "short", timeStyle: "short" }),
      planId: "hiit_cardio",
      planName: "HIIT Sem Aparelhos",
      level: "HIIT",
      dayId: "hiit",
      dayLabel: title,
      dayTitle: title,
      setsDone: roundsDone,
      durationSeconds: elapsedSec,
      durationMin: elapsedMin,
      durationDisplay: formatDuration(elapsedSec),
      totalVolume: 0,
      exercisesDetails: [],
      musclesWorked: { Pernas: 4, Abdômen: 4 }
    });
    saveState();
    renderHistoryTab();
    showToast(`🏆 ${title} concluído e salvo no Relatório!`, "success");
  }
}
