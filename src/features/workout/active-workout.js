/**
 * Renderização do treino ativo
 */

import {
  getActiveDay,
  getActivePlan,
  getEffectiveExerciseForSlot,
  getHistoryForExercise
} from "../../core/profile.js";
import { buildDynamic7DaySchedule, getShortWorkoutName } from "../../core/schedule.js";
import { appState } from "../../core/state.js";
import { persistLocal, saveState } from "../../core/storage.js";
import { showToast } from "../../core/ui.js";
import { escapeActionArg, escapeHtml, formatSessionDuration, isStrengthWorkout, parseDecimal, toLocalIsoDate } from "../../core/utils.js";
import { getProgressionRule } from "../../data/progression-rules.js";
import { renderCardioCards } from "./cardio.js";
import { renderHeaderSelectors } from "./header.js";
import { renderWorkoutClock } from "./session-clock.js";
import { handleSetInputChange, isTodayWorkoutAlreadyCompleted } from "./set-interactions.js";
import { isBodyweightOnlyExercise, parseTimedTargetSeconds } from "./timers.js";

export function toggleFocusMode() {
  appState.focusMode = !appState.focusMode;
  saveState();
  renderActiveWorkout();
  showToast(
    appState.focusMode
      ? "Modo Foco ativado: exercícios concluídos serão recolhidos automaticamente!"
      : "Modo Foco desativado: mostrando todos os exercícios abertos.",
    "info"
  );
}

// Exercício recolhido? Uma escolha manual do usuário (true/false) sempre vence; sem escolha, o Modo Foco
// recolhe sozinho os exercícios com todas as séries concluídas.
export function isSlotCollapsed(slotId, allSetsDone) {
  const manual = appState.collapsedSlots?.[slotId];
  return typeof manual === "boolean" ? manual : Boolean(appState.focusMode && allSetsDone);
}

// Inverte o que está sendo exibido agora (antes invertia só a escolha manual e, no Modo Foco, o
// exercício concluído nunca abria: ficava preso recolhido, sem como desfazer "Concluir Todas")
export function flipSlotCollapsed(slotId) {
  if (!appState.collapsedSlots) appState.collapsedSlots = {};
  const logs = appState.activeSessionLogs[slotId] || [];
  const allDone = logs.length > 0 && logs.every(s => s.done);
  appState.collapsedSlots[slotId] = !isSlotCollapsed(slotId, allDone);
}

export function toggleCollapseCard(slotId) {
  flipSlotCollapsed(slotId);
  saveState();
  renderActiveWorkout();
}

export function stepSetWeight(slotId, setIndex, deltaKg, cleanExerciseName) {
  if (isTodayWorkoutAlreadyCompleted()) {
    showToast("Modo somente leitura: você já concluiu o treino de hoje.", "warning");
    return;
  }
  if (!appState.activeSessionLogs[slotId]) return;
  const currentVal = parseDecimal(appState.activeSessionLogs[slotId][setIndex].weight) || 0;
  const nextVal = Math.max(0, currentVal + deltaKg);
  handleSetInputChange(slotId, setIndex, "weight", String(nextVal), cleanExerciseName);
  renderActiveWorkout();
}

export function renderActiveWorkout() {
  renderHeaderSelectors();
  const plan = getActivePlan();
  const day = getActiveDay();

  // Verifica se a pessoa JÁ MALHOU HOJE: se sim, mostra o RELATÓRIO DO TREINO DE HOJE em vez de mostrar o treino do próximo dia!
  const todayIso = toLocalIsoDate(new Date());
  const todayWorkouts = (appState.completedWorkouts || []).filter(w => w.isoDate === todayIso && isStrengthWorkout(w));
  const summaryWrapper = document.getElementById("todayCompletedSummaryWrapper");
  const executionWrapper = document.getElementById("activeWorkoutExecutionWrapper");

  if (todayWorkouts.length > 0 && !appState.reviewTodayAnyway) {
    const wToday = todayWorkouts[0];
    const dynamicSchedule = buildDynamic7DaySchedule(plan);
    const tomorrowSlot = dynamicSchedule[1];
    const nextTrainSlot = dynamicSchedule.slice(1).find(s => s.status === "train");

    if (executionWrapper) executionWrapper.classList.add("hidden");
    if (summaryWrapper) {
      summaryWrapper.classList.remove("hidden");
      const exDoneList = (wToday.exercisesDetails || []).map(item => `
        <div class="bg-bgCardHover border border-borderSubtle rounded-xl p-3 flex items-center justify-between gap-2">
          <div class="min-w-0">
            <span class="text-[10px] font-bold uppercase text-accentFg block">${escapeHtml(item.muscle)}</span>
            <strong class="text-xs sm:text-sm text-white truncate block">${escapeHtml(item.name)}</strong>
          </div>
          <div class="text-right shrink-0">
            <span class="text-xs font-display font-bold text-accentFg block">${escapeHtml(item.setsCount)} séries feitas</span>
            <span class="text-[10px] text-slate-400">${item.topWeight > 0 ? `Carga máx: ${escapeHtml(item.topWeight)} kg` : "Peso Corporal / Tempo"}</span>
          </div>
        </div>
      `).join("");

      summaryWrapper.innerHTML = `
        <div class="bg-bgCard border-2 border-accent/60 rounded-3xl p-5 sm:p-6 shadow-2xl space-y-5">
          <div class="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-borderSubtle pb-4">
            <div class="flex items-center gap-3">
              <div class="w-12 h-12 rounded-2xl bg-accent/20 border border-accent text-accentFg flex items-center justify-center text-2xl shrink-0">
                <i class="ph-fill ph-trophy"></i>
              </div>
              <div>
                <span class="text-[10px] font-bold uppercase tracking-wider px-2.5 py-0.5 rounded-full bg-accent/20 text-accentFg">
                  Treino de Hoje Concluído • ${escapeHtml(wToday.weekdayName)}
                </span>
                <h2 class="text-lg sm:text-2xl font-display font-bold text-white mt-1">
                  Relatório do Dia: ${escapeHtml(wToday.dayTitle)}
                </h2>
                <p class="text-xs text-slate-400">Finalizado às ${escapeHtml(wToday.timeFormatted || (wToday.date || "").split(" ")[1] || "hoje")} • ${escapeHtml(wToday.planName)}</p>
              </div>
            </div>
            <button data-onclick="switchTab('history')" class="px-4 py-2.5 rounded-xl bg-accent hover:bg-accentDark text-white font-display font-bold text-xs uppercase tracking-wider flex items-center gap-1.5 self-start sm:self-center shrink-0">
              <i class="ph-fill ph-chart-bar text-base"></i>
              <span>Abrir Relatório Geral</span>
            </button>
          </div>

          <!-- 3 Métricas do Treino de Hoje -->
          <div class="grid grid-cols-3 gap-3">
            <div class="bg-bgCardHover rounded-2xl p-3.5 text-center">
              <span class="text-[11px] text-slate-400 block">Duração</span>
              <strong class="text-xl sm:text-2xl font-display font-bold text-accentFg mt-0.5 block">${formatSessionDuration(wToday)}${wToday.durationEstimated ? ' <small class="text-xs font-semibold text-slate-400">(est.)</small>' : ""}</strong>
            </div>
            <div class="bg-bgCardHover rounded-2xl p-3.5 text-center">
              <span class="text-[11px] text-slate-400 block">Séries Feitas</span>
              <strong class="text-xl sm:text-2xl font-display font-bold text-success mt-0.5 block">${wToday.setsDone}</strong>
            </div>
            <div class="bg-bgCardHover rounded-2xl p-3.5 text-center">
              <span class="text-[11px] text-slate-400 block">Volume Total</span>
              <strong class="text-xl sm:text-2xl font-display font-bold text-warning mt-0.5 block">${(wToday.totalVolume || 0).toLocaleString("pt-BR")} kg</strong>
            </div>
          </div>

          <!-- Exercícios Executados Hoje -->
          ${
            exDoneList
              ? `<div class="space-y-2">
                   <h4 class="text-xs font-bold uppercase tracking-wider text-slate-300">Resumo dos Exercícios Realizados Hoje</h4>
                   <div class="grid grid-cols-1 sm:grid-cols-2 gap-2">${exDoneList}</div>
                 </div>`
              : ""
          }

          <!-- Orientação da Agenda para Amanhã -->
          <div class="bg-bgMain border border-borderSubtle rounded-2xl p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div class="flex items-center gap-3">
              <i class="ph-fill ${tomorrowSlot?.status === "rest" ? "ph-moon-stars text-accent2Fg" : "ph-calendar-check text-warning"} text-2xl"></i>
              <div>
                <span class="text-[10px] font-bold uppercase tracking-wider text-slate-400 block">Programação de Amanhã (${tomorrowSlot?.fullWeek || ""})</span>
                <strong class="text-xs sm:text-sm text-white">
                  ${
                    tomorrowSlot?.status === "rest"
                      ? `Amanhã é Dia de Descanso! Próximo treino (${nextTrainSlot?.label || ""}) programado para ${nextTrainSlot?.fullWeek || "depois"}.`
                      : `Próximo treino programado para amanhã: ${tomorrowSlot?.title || ""}`
                  }
                </strong>
              </div>
            </div>
            <button data-onclick="unlockNextDayPreview()" class="px-3.5 py-2 rounded-xl bg-bgCard border border-borderSubtle hover:border-slate-500 text-slate-300 text-xs font-semibold shrink-0">
              Espiar Próxima Ficha
            </button>
          </div>
        </div>
      `;
    }
    persistLocal();
    return;
  } else {
    if (summaryWrapper) summaryWrapper.classList.add("hidden");
    if (executionWrapper) executionWrapper.classList.remove("hidden");
  }

  const shortDayName = getShortWorkoutName(day);
  document.getElementById("currentDayBadge").textContent = `${plan.level} • ${shortDayName}`;
  document.getElementById("currentDayTitle").textContent = shortDayName;
  document.getElementById("currentDayNotes").textContent = day.notes;
  const isReadOnlyToday = isTodayWorkoutAlreadyCompleted() && appState.reviewTodayAnyway;
  const roBanner = document.getElementById("readOnlyPreviewBanner");
  const finishCard = document.getElementById("finishWorkoutActionCard");
  if (roBanner) roBanner.classList.toggle("hidden", !isReadOnlyToday);
  if (finishCard) finishCard.classList.toggle("hidden", isReadOnlyToday);
  const clockCard = document.getElementById("workoutClockCard");
  if (clockCard) clockCard.classList.toggle("hidden", isReadOnlyToday);
  if (!isReadOnlyToday) renderWorkoutClock();
  const miniSummary = document.getElementById("metaAccordionMiniSummary");
  if (miniSummary) {
    const doneS = appState.planProgress[plan.id]?.completedSessions || 0;
    const reqS = getProgressionRule(plan.id).requiredSessions;
    miniSummary.textContent = `${doneS}/${reqS} treinos na ficha • Toque para ver agenda e medidas`;
  }

  // Renderiza os Cards de Cárdio Pré-Treino (Aquecimento 5 min) e Pós-Treino (30/45/60 min)
  renderCardioCards(plan, day);

  const listContainer = document.getElementById("exercisesListContainer");
  let totalSetsCount = 0;
  let doneSetsCount = 0;
  let todayVolume = 0;
  let activeSubstitutionsCount = 0;

  const cardsHTML = day.exercises.map((ex, exIndex) => {
    const effective = getEffectiveExerciseForSlot(ex);
    if (effective.isSubstituted) activeSubstitutionsCount++;

    // Inicializa logs do slot caso não existam ou mudem de tamanho
    if (!appState.activeSessionLogs[ex.slotId] || appState.activeSessionLogs[ex.slotId].length !== ex.sets.length) {
      const hist = getHistoryForExercise(effective.cleanName);
      appState.activeSessionLogs[ex.slotId] = ex.sets.map(targetRep => {
        const timedSecs = parseTimedTargetSeconds(targetRep, effective.cleanName);
        const numericDefaultReps = parseInt(targetRep, 10);
        return {
          weight: hist ? String(hist.lastWeight) : "",
          reps: timedSecs ? targetRep : (!isNaN(numericDefaultReps) ? String(numericDefaultReps) : targetRep),
          done: false
        };
      });
    }

    const slotLogs = appState.activeSessionLogs[ex.slotId];
    const histRecord = getHistoryForExercise(effective.cleanName);
    const isBodyweight = isBodyweightOnlyExercise(effective.cleanName);

    // Contabiliza progresso e volume
    let slotDoneCount = 0;
    slotLogs.forEach(sLog => {
      totalSetsCount++;
      if (sLog.done) {
        doneSetsCount++;
        slotDoneCount++;
        if (!isBodyweight) {
          const w = parseDecimal(sLog.weight) || 0;
          const r = parseInt(sLog.reps, 10) || 10;
          todayVolume += w * r;
        }
      }
    });

    const allSetsDone = slotLogs.every(s => s.done);
    const isCollapsed = isSlotCollapsed(ex.slotId, allSetsDone);

    // Destaque visual se tiver técnica avançada (Drop-set, Bi-set, Isometria, Rest-Pause)
    const hasAdvancedTech = /drop|bi-set|isometria|rest-pause|rir 0|falha/i.test(ex.technique);

    const setsRowsHTML = ex.sets.map((targetMeta, sIdx) => {
      const logItem = slotLogs[sIdx];
      const isDropOrSpecial = /drop|rp|\+|min|falha|iso/i.test(targetMeta);
      const timedSeconds = parseTimedTargetSeconds(targetMeta, effective.cleanName);
      const safeSlotId = escapeActionArg(ex.slotId);
      const safeCleanNameArg = escapeActionArg(effective.cleanName);
      const safeTargetMeta = escapeHtml(targetMeta);
      const safeWeightVal = escapeHtml(logItem.weight);
      const safeRepsVal = escapeHtml(logItem.reps);

      // 1) Se for um exercício de tempo (ex: Prancha 45s, 60s, 2 min), exibe botão de Cronômetro de Execução dedicado!
      if (timedSeconds) {
        return `
          <div class="grid grid-cols-12 items-center gap-2 py-2.5 px-3 rounded-xl border transition ${
            logItem.done
              ? "bg-success/10 border-success/40"
              : "bg-bgInput/90 border-borderSubtle"
          }">
            <div class="col-span-2 flex items-center gap-1">
              <span class="w-6 h-6 rounded-lg text-[11px] font-display font-bold flex items-center justify-center ${
                logItem.done ? "bg-success text-bgMain" : "bg-slate-800 text-slate-400"
              }">
                ${sIdx + 1}ª
              </span>
            </div>

            <div class="col-span-4">
              <span class="text-xs font-bold text-warning flex items-center gap-1">
                <i class="ph-fill ph-clock-countdown"></i> ${safeTargetMeta}
              </span>
              <span class="text-[9px] text-slate-400 uppercase block">Tempo de Execução</span>
            </div>

            <div class="col-span-4">
              <button
                data-onclick="startExerciseExecutionTimer('${safeSlotId}', ${sIdx}, ${timedSeconds}, ${ex.rest}, '${safeCleanNameArg}')"
                class="w-full py-2 px-2.5 rounded-xl bg-warning/20 hover:bg-warning text-warning hover:text-bgMain border border-warning/40 font-display font-bold text-xs flex items-center justify-center gap-1.5 transition active:scale-95"
                title="Iniciar contagem regressiva de ${safeTargetMeta} para execução"
              >
                <i class="ph-fill ph-play-circle text-base"></i>
                <span>Iniciar ${safeTargetMeta}</span>
              </button>
            </div>

            <div class="col-span-2 flex justify-end">
              <button
                data-onclick="toggleSetCheck('${safeSlotId}', ${sIdx}, ${ex.rest}, '${safeCleanNameArg}')"
                class="w-10 h-10 rounded-xl flex items-center justify-center transition active:scale-90 ${
                  logItem.done
                    ? "bg-success text-bgMain shadow-md shadow-success/30"
                    : "bg-slate-800 hover:bg-slate-700 text-slate-300 border border-borderSubtle"
                }"
                title="Concluir série e iniciar descanso de ${ex.rest}s"
 aria-label="${logItem.done ? "Série " + (sIdx + 1) + " concluída. Tocar para desmarcar" : "Concluir série " + (sIdx + 1) + " e iniciar descanso de " + ex.rest + " segundos"}"
 aria-pressed="${logItem.done ? "true" : "false"}">
                <i class="ph-bold ph-check text-lg"></i>
              </button>
            </div>
          </div>
        `;
      }

      // 2) Se for um exercício de PESO CORPORAL (ex: Flexões de Braço no Solo, Abdominal Banco Reto, Hiperextensão Lombar, Passadas Livres), mostra APENAS a quantidade de repetições (sem campo de kg)!
      if (isBodyweight) {
        return `
          <div class="grid grid-cols-12 items-center gap-2 py-2 px-3 rounded-xl border transition ${
            logItem.done
              ? "bg-success/10 border-success/40"
              : "bg-bgInput/90 border-borderSubtle"
          }">
            <div class="col-span-2 flex items-center">
              <span class="w-6 h-6 rounded-lg text-[11px] font-display font-bold flex items-center justify-center ${
                logItem.done ? "bg-success text-bgMain" : "bg-slate-800 text-slate-400"
              }">
                ${sIdx + 1}ª
              </span>
            </div>

            <div class="col-span-4">
              <span class="text-xs font-bold text-accent2Fg block leading-tight">
                ${safeTargetMeta} reps
              </span>
              <span class="text-[9px] text-slate-400 uppercase">Peso Corporal</span>
            </div>

            <div class="col-span-4">
              <div class="flex items-center justify-center gap-1.5">
                <input
                  type="text"
                  inputmode="numeric"
                  placeholder="reps"
                aria-label="Repetições da série ${sIdx + 1}"
                  value="${safeRepsVal}"
                  data-oninput="handleSetInputChange('${safeSlotId}', ${sIdx}, 'reps', this.value, '${safeCleanNameArg}')"
                  class="w-20 bg-bgMain border border-borderSubtle focus:border-accent rounded-lg h-8 px-2 text-center text-xs sm:text-sm font-bold text-white outline-none"
                />
                <span class="text-[10px] text-slate-400 font-semibold">feitas</span>
              </div>
            </div>

            <div class="col-span-2 flex justify-end">
              <button
                data-onclick="toggleSetCheck('${safeSlotId}', ${sIdx}, ${ex.rest}, '${safeCleanNameArg}')"
                class="w-10 h-10 rounded-xl flex items-center justify-center transition active:scale-90 ${
                  logItem.done
                    ? "bg-success text-bgMain shadow-md shadow-success/30"
                    : "bg-slate-800 hover:bg-slate-700 text-slate-300 border border-borderSubtle"
                }"
                title="Concluir série e iniciar descanso de ${ex.rest}s"
 aria-label="${logItem.done ? "Série " + (sIdx + 1) + " concluída. Tocar para desmarcar" : "Concluir série " + (sIdx + 1) + " e iniciar descanso de " + ex.rest + " segundos"}"
 aria-pressed="${logItem.done ? "true" : "false"}">
                <i class="ph-bold ph-check text-lg"></i>
              </button>
            </div>
          </div>
        `;
      }

      // 3) Exercício com Carga (kg) + Repetições
      return `
        <div class="grid grid-cols-12 items-center gap-1.5 py-2 px-2.5 rounded-xl border transition ${
          logItem.done
            ? "bg-success/10 border-success/40"
            : "bg-bgInput/90 border-borderSubtle"
        }">
          <!-- Série # -->
          <div class="col-span-2 sm:col-span-1 flex items-center">
            <span class="w-6 h-6 rounded-lg text-[11px] font-display font-bold flex items-center justify-center ${
              logItem.done ? "bg-success text-bgMain" : "bg-slate-800 text-slate-400"
            }">
              ${sIdx + 1}ª
            </span>
          </div>

          <!-- Meta da Ficha -->
          <div class="col-span-2 sm:col-span-3">
            <span class="text-[11px] font-bold ${
              isDropOrSpecial ? "text-warning" : "text-slate-200"
            } block leading-tight" title="Meta de repetições da ficha">
              ${safeTargetMeta}
            </span>
            <span class="text-[9px] text-slate-400 uppercase">Meta</span>
          </div>

          <!-- Input Carga (kg) c/ Botões Rápidos -/+ -->
          <div class="col-span-4">
            <div class="flex items-center gap-0.5">
              <button
                type="button"
                data-onclick="stepSetWeight('${safeSlotId}', ${sIdx}, -2.5, '${safeCleanNameArg}')"
                class="w-8 sm:w-9 h-8 rounded-l-lg bg-slate-800 hover:bg-slate-700 text-slate-300 text-xs font-bold flex items-center justify-center shrink-0"
                title="-2.5 kg"
                aria-label="Diminuir 2,5 kg na série ${sIdx + 1}"
              >-</button>
              <input
                type="text"
                inputmode="decimal"
                autocomplete="off"
                placeholder="kg"
                aria-label="Carga da série ${sIdx + 1} em quilos"
                value="${safeWeightVal}"
                data-oninput="handleSetInputChange('${safeSlotId}', ${sIdx}, 'weight', this.value, '${safeCleanNameArg}')"
                class="w-full min-w-[2.25rem] bg-bgMain border-y border-borderSubtle focus:border-accent h-8 px-0.5 text-center text-xs sm:text-sm font-bold text-white outline-none"
              />
              <button
                type="button"
                data-onclick="stepSetWeight('${safeSlotId}', ${sIdx}, 2.5, '${safeCleanNameArg}')"
                class="w-8 sm:w-9 h-8 rounded-r-lg bg-slate-800 hover:bg-slate-700 text-accentFg text-xs font-bold flex items-center justify-center shrink-0"
                title="+2.5 kg"
                aria-label="Aumentar 2,5 kg na série ${sIdx + 1}"
              >+</button>
            </div>
            <span class="text-[9px] text-slate-400 block text-center mt-0.5">Carga (kg)</span>
          </div>

          <!-- Input Reps Feitas -->
          <div class="col-span-2">
            <div>
              <input
                type="text"
                inputmode="numeric"
                placeholder="reps"
                aria-label="Repetições da série ${sIdx + 1}"
                value="${safeRepsVal}"
                data-oninput="handleSetInputChange('${safeSlotId}', ${sIdx}, 'reps', this.value, '${safeCleanNameArg}')"
                class="w-full bg-bgMain border border-borderSubtle focus:border-accent rounded-lg h-8 px-1 text-center text-xs sm:text-sm font-bold text-white outline-none"
              />
              <span class="text-[9px] text-slate-400 block text-center mt-0.5">Feitas</span>
            </div>
          </div>

          <!-- Botão Check Concluir Série (Dispara Timer) -->
          <div class="col-span-2 flex justify-end">
            <button
              data-onclick="toggleSetCheck('${safeSlotId}', ${sIdx}, ${ex.rest}, '${safeCleanNameArg}')"
              class="w-10 h-10 rounded-xl flex items-center justify-center transition active:scale-90 ${
                logItem.done
                  ? "bg-success text-bgMain shadow-md shadow-success/30"
                  : "bg-slate-800 hover:bg-slate-700 text-slate-300 border border-borderSubtle"
              }"
              title="Concluir série e iniciar descanso de ${ex.rest}s"
 aria-label="${logItem.done ? "Série " + (sIdx + 1) + " concluída. Tocar para desmarcar" : "Concluir série " + (sIdx + 1) + " e iniciar descanso de " + ex.rest + " segundos"}"
 aria-pressed="${logItem.done ? "true" : "false"}">
              <i class="ph-bold ph-check text-lg"></i>
            </button>
          </div>
        </div>
      `;
    }).join("");

    const safeSlotId = escapeActionArg(ex.slotId);
    const safeCleanNameArg = escapeActionArg(effective.cleanName);
    const safeMuscleArg = escapeActionArg(effective.muscle);
    const safeEquipArg = escapeActionArg(effective.equip);
    const safeOrigNameArg = escapeActionArg(ex.name);
    const safeExMuscleArg = escapeActionArg(ex.muscle);

    return `
      <article class="bg-bgCard border ${
        allSetsDone ? "border-success/60" : "border-borderSubtle"
      } rounded-2xl p-4 flex flex-col justify-between shadow-lg transition">
        <div>
          <!-- Topo do Card: Ordem, Músculo, Descanso e Botão Trocar Exercício -->
          <div class="flex items-start justify-between gap-2">
            <div class="flex items-center flex-wrap gap-1.5">
              <span class="px-2 py-0.5 rounded-md bg-slate-800 text-slate-300 font-display font-bold text-xs">
                #${exIndex + 1}
              </span>
              <span class="px-2 py-0.5 rounded-md bg-accent/10 text-accentFg border border-accent/25 text-[11px] font-semibold">
                ${escapeHtml(effective.muscle)}
              </span>
              <span class="px-2 py-0.5 rounded-md bg-bgInput text-slate-300 border border-borderSubtle text-[11px] font-medium">
                ${escapeHtml(effective.equip)}
              </span>
              <button data-onclick="startRestTimer(${ex.rest}, '${safeCleanNameArg}')" class="px-2 py-0.5 rounded-md bg-accent2/15 text-accent2Fg border border-accent2/30 text-[11px] font-bold flex items-center gap-1 hover:bg-accent2/25 transition" title="Clique para disparar o timer de descanso manualmente">
                <i class="ph-fill ph-timer"></i> ${ex.rest}s
              </button>
            </div>

            <!-- Botões de Ação Rápida: Ver Execução, Trocar Aparelho e Recolher Card -->
            <div class="flex items-center gap-1 shrink-0">
              <button
                data-onclick="openDemoModal('${safeCleanNameArg}', '${safeMuscleArg}', '${safeEquipArg}')"
                class="px-2.5 py-1.5 rounded-xl text-xs font-bold flex items-center gap-1 bg-accent2/15 hover:bg-accent2/25 text-accent2Fg border border-accent2/40 transition"
                title="Ver animação biomecânica e vídeo de execução"
              >
                <i class="ph-fill ph-play-circle text-sm"></i>
                <span>Execução</span>
              </button>
              <button
                data-onclick="openSwapModal('${safeSlotId}', '${safeOrigNameArg}', '${safeExMuscleArg}')"
                class="px-2.5 py-1.5 rounded-xl text-xs font-bold flex items-center gap-1 transition ${
                  effective.isSubstituted
                    ? "bg-warning text-bgMain shadow-md shadow-warning/20"
                    : "bg-bgInput hover:bg-slate-800 text-warning border border-warning/40"
                }"
                title="Trocar por outro aparelho equivalente"
              >
                <i class="ph-bold ph-arrows-left-right text-sm"></i>
                <span class="hidden sm:inline">${effective.isSubstituted ? "Trocado" : "Trocar"}</span>
              </button>
              <button
                data-onclick="toggleCollapseCard('${safeSlotId}')"
                class="w-8 h-8 rounded-xl bg-bgInput border border-borderSubtle text-slate-400 hover:text-white flex items-center justify-center transition"
                title="Minimizar / Expandir Exercício"
 aria-label="Minimizar / Expandir Exercício">
                <i class="ph-bold ${isCollapsed ? "ph-caret-down" : "ph-caret-up"} text-sm"></i>
              </button>
            </div>
          </div>

          <!-- Nome do Exercício e Indicador de Substituição -->
          <button type="button" class="mt-2.5 w-full text-left flex items-center justify-between gap-2 cursor-pointer" data-onclick="toggleCollapseCard('${safeSlotId}')">
            <div>
              <h3 class="text-base sm:text-lg font-bold text-white leading-snug flex items-center gap-2">
                <span>${escapeHtml(effective.name)}</span>
                ${allSetsDone ? '<i class="ph-fill ph-check-circle text-success text-xl shrink-0"></i>' : ''}
              </h3>
              ${
                effective.isSubstituted
                  ? `<p class="text-[11px] text-warning mt-0.5 flex items-center gap-1">
                       <i class="ph-fill ph-swap"></i> Substituindo: <span class="underline">${escapeHtml(effective.originalName)}</span>
                     </p>`
                  : ""
              }
            </div>
            <span class="text-xs font-bold ${allSetsDone ? "text-success" : "text-slate-400"} shrink-0">
              ${slotDoneCount}/${ex.sets.length} séries
            </span>
          </button>

          ${
            isCollapsed
              ? `<div class="mt-2 pt-2 border-t border-borderSubtle/60 flex items-center justify-between text-xs text-slate-400">
                   <span>Exercício recolhido • ${slotDoneCount}/${ex.sets.length} concluídas</span>
                   <span class="flex items-center gap-3 shrink-0">
                     ${allSetsDone ? `<button data-onclick="completeAllSetsForSlot('${safeSlotId}', ${ex.rest}, '${safeCleanNameArg}')" class="text-warning font-bold hover:underline">Desmarcar todas</button>` : ""}
                     <button data-onclick="toggleCollapseCard('${safeSlotId}')" class="text-accentFg font-bold hover:underline">Expandir séries</button>
                   </span>
                 </div>`
              : `
                <!-- Badge de Técnica da Ficha + Última Carga Registrada -->
                <div class="mt-2.5 flex flex-wrap items-center justify-between gap-2 bg-bgInput/70 border border-borderSubtle rounded-xl px-3 py-2">
                  <div class="flex items-center gap-1.5 text-xs ${hasAdvancedTech ? "text-warning font-semibold" : "text-slate-300"}">
                    <i class="ph-fill ${hasAdvancedTech ? "ph-fire text-warning" : "ph-info text-accentFg"} text-sm shrink-0"></i>
                    <span>${escapeHtml(ex.technique)}</span>
                  </div>

                  <div class="text-[11px] font-semibold">
                    ${
                      isBodyweight
                        ? `<span class="px-2 py-0.5 rounded-md bg-accent2/15 border border-accent2/30 text-accent2Fg">Peso Corporal (Sem Carga)</span>`
                        : histRecord
                        ? `<span class="px-2 py-0.5 rounded-md bg-accent/10 border border-accent/30 text-accentFg">
                             Última: ${escapeHtml(histRecord.lastWeight)}kg (${escapeHtml(histRecord.lastReps)}r) • PR: ${escapeHtml(histRecord.maxWeight)}kg
                           </span>`
                        : `<span class="text-slate-400">Sem carga anterior</span>`
                    }
                  </div>
                </div>

                ${
                  effective.tip
                    ? `<p class="text-[11px] text-slate-400 mt-1.5 italic">💡 ${escapeHtml(effective.tip)}</p>`
                    : ""
                }

                <!-- Barra de Atalhos Rápidos Mobile para o Exercício -->
                <div class="mt-2.5 flex flex-wrap items-center justify-between gap-1.5">
                  <div class="flex flex-wrap items-center gap-1">
                    ${
                      !isBodyweight
                        ? `<button type="button" data-onclick="copyFirstSetWeightToAll('${safeSlotId}', '${safeCleanNameArg}')" class="px-2.5 py-1 rounded-lg bg-bgInput hover:bg-slate-800 border border-borderSubtle text-[10px] font-bold text-slate-300 hover:text-accent2Fg flex items-center gap-1 transition" title="Copiar peso e repetições da 1ª série para todas as séries">
                             <i class="ph-bold ph-copy"></i> Repetir 1ª Série
                           </button>
                           <button type="button" data-onclick="bumpAllSetsWeight('${safeSlotId}', 2.5, '${safeCleanNameArg}')" class="px-2.5 py-1 rounded-lg bg-bgInput hover:bg-slate-800 border border-borderSubtle text-[10px] font-bold text-accentFg flex items-center gap-1 transition" title="Subir +2.5kg em todas as séries deste exercício">
                             <i class="ph-bold ph-trend-up"></i> +2.5kg Todas
                           </button>`
                        : ""
                    }
                  </div>
                  <button type="button" data-onclick="completeAllSetsForSlot('${safeSlotId}', ${ex.rest}, '${safeCleanNameArg}')" class="px-2.5 py-1 rounded-lg ${allSetsDone ? "bg-warning/15 hover:bg-warning text-warning hover:text-bgMain border border-warning/40" : "bg-success/15 hover:bg-success text-success hover:text-bgMain border border-success/30"} text-[10px] font-bold flex items-center gap-1 transition">
                    <i class="ph-bold ph-checks"></i>
                    <span>${allSetsDone ? "Desmarcar Todas" : "Concluir Todas"}</span>
                  </button>
                </div>

                <!-- Lista de Séries -->
                <div id="slot_card_${escapeHtml(ex.slotId)}" class="mt-2 space-y-1.5">
                  ${setsRowsHTML}
                </div>
              `
          }
        </div>
      </article>
    `;
  }).join("");

  listContainer.innerHTML = cardsHTML;

  // Atualiza barra de progresso do dia
  const pct = totalSetsCount > 0 ? Math.round((doneSetsCount / totalSetsCount) * 100) : 0;
  document.getElementById("workoutProgressText").textContent = `${doneSetsCount}/${totalSetsCount} séries (${pct}%)`;
  document.getElementById("workoutProgressBar").style.width = `${pct}%`;
  document.getElementById("todayVolumeText").textContent = `${todayVolume.toLocaleString("pt-BR")} kg`;

  const subBadge = document.getElementById("substitutedCountBadge");
  if (activeSubstitutionsCount > 0) {
    subBadge.textContent = `${activeSubstitutionsCount} aparelho(s) adaptado(s)`;
    subBadge.classList.remove("hidden");
  } else {
    subBadge.classList.add("hidden");
  }

  // Render não é edição do usuário: só persiste local (ver persistLocal em storage.js)
  persistLocal();
}

// Renderiza os Cards de Cárdio Pré-Treino (Aquecimento 5 min na Esteira) e Pós-Treino (30, 45 ou 60 min conforme o PDF)
