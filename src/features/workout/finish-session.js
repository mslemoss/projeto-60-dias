/**
 * Finalizar treino do dia e evolução automática de ficha
 */

import {
  ensurePlanProgressIntegrity,
  getActiveDay,
  getActivePlan,
  getEffectiveExerciseForSlot,
  updateExerciseHistoryRecord
} from "../../core/profile.js";
import { getShortWorkoutName } from "../../core/schedule.js";
import { appState } from "../../core/state.js";
import { saveState } from "../../core/storage.js";
import { openCustomDialog, showToast } from "../../core/ui.js";
import { WEEKDAYS_FULL_PT, WEEKDAYS_SHORT_PT, createUniqueId, formatDuration, parseDecimal, toLocalIsoDate } from "../../core/utils.js";
import { getProgressionRule } from "../../data/progression-rules.js";
import { WORKOUT_MODULES } from "../../data/workout-modules.js";
import { renderModulesTab } from "../modules-tab.js";
import { renderHistoryTab } from "../report/report-tab.js";
import { renderActiveWorkout } from "./active-workout.js";
import { STALE_SESSION_SECONDS, getWorkoutElapsedSeconds, isWorkoutSessionRunning } from "./session-clock.js";
import { isTodayWorkoutAlreadyCompleted } from "./set-interactions.js";
import { isBodyweightOnlyExercise, stopTimer } from "./timers.js";

/*************************************************************************
 * 10. FINALIZAR TREINO DO DIA E EVOLUÇÃO AUTOMÁTICA DE FICHA
 *************************************************************************/
export function finishWorkoutSession() {
  // Sem ter tocado em "Iniciar treino" não existe tempo medido: avisa e deixa o usuário decidir
  if (!isTodayWorkoutAlreadyCompleted() && !isWorkoutSessionRunning()) {
    const day = getActiveDay();
    const anySetDone = day.exercises.some(ex => (appState.activeSessionLogs[ex.slotId] || []).some(s => s.done));
    if (anySetDone) {
      openCustomDialog(
        "Treino sem cronômetro",
        "Você não tocou em Iniciar treino, então o tempo real não foi medido. Se finalizar assim, a duração será estimada pelas séries feitas. Finalizar mesmo assim?",
        () => completeWorkoutSession()
      );
      return;
    }
  }
  completeWorkoutSession();
}

function completeWorkoutSession() {
  if (isTodayWorkoutAlreadyCompleted()) {
    showToast("Você já registrou um treino hoje! Não é permitido fazer 2 treinos no mesmo dia.", "warning");
    appState.reviewTodayAnyway = false;
    renderActiveWorkout();
    return;
  }
  ensurePlanProgressIntegrity();
  const plan = getActivePlan();
  const day = getActiveDay();

  let setsCompleted = 0;
  let totalVolume = 0;
  const exercisesDetails = [];
  const musclesWorkedMap = {};

  day.exercises.forEach(ex => {
    const effective = getEffectiveExerciseForSlot(ex);
    const logs = appState.activeSessionLogs[ex.slotId] || [];
    let exSetsDone = 0;
    let topWeight = 0;

    logs.forEach(sLog => {
      if (sLog.done) {
        setsCompleted++;
        exSetsDone++;
        const w = parseDecimal(sLog.weight) || 0;
        const r = parseInt(sLog.reps, 10) || 10;
        if (!isBodyweightOnlyExercise(effective.cleanName)) {
          totalVolume += w * r;
        }
        if (w > topWeight) topWeight = w;
        if (w > 0) {
          updateExerciseHistoryRecord(effective.cleanName, w, sLog.reps);
        }
      }
    });

    if (exSetsDone > 0) {
      exercisesDetails.push({
        name: effective.cleanName,
        muscle: effective.muscle,
        setsCount: exSetsDone,
        topWeight: topWeight
      });
      musclesWorkedMap[effective.muscle] = (musclesWorkedMap[effective.muscle] || 0) + exSetsDone;
    }
  });

  if (setsCompleted === 0) {
    showToast("Marque pelo menos 1 série concluída (✓) antes de finalizar o treino!", "warning");
    return;
  }

  const now = new Date();
  const weekdayName = WEEKDAYS_FULL_PT[now.getDay()];
  const weekdayShort = WEEKDAYS_SHORT_PT[now.getDay()];
  const isoDate = toLocalIsoDate(now);

  // Duração real: do toque em "Iniciar treino" até agora (sem descartar tempo curto ou longo).
  // Só estima (3,5 min por série) quando o treino não foi iniciado ou o início é de um dia antigo.
  const measuredSec = getWorkoutElapsedSeconds();
  const durationEstimated = !isWorkoutSessionRunning() || measuredSec < 1 || measuredSec > STALE_SESSION_SECONDS;
  const durationSeconds = durationEstimated ? setsCompleted * 210 : measuredSec;
  const durationMin = Math.max(1, Math.round(durationSeconds / 60));
  const durationDisplay = formatDuration(durationSeconds);
  appState.workoutSessionStartTime = null;
  appState.reviewTodayAnyway = false;
  appState.collapsedSlots = {}; // o próximo treino começa com os exercícios abertos

  // Desmarca os checks do dia concluído mantendo as cargas para a próxima semana
  day.exercises.forEach(ex => {
    if (appState.activeSessionLogs[ex.slotId]) {
      appState.activeSessionLogs[ex.slotId].forEach(s => {
        s.done = false;
      });
    }
  });

  // Contabiliza +1 execução real na ficha atual
  if (!appState.planProgress[plan.id]) {
    appState.planProgress[plan.id] = { completedSessions: 0, unlocked: true, completedAt: null };
  }
  appState.planProgress[plan.id].completedSessions += 1;

  const rule = getProgressionRule(plan.id);
  const doneSessions = appState.planProgress[plan.id].completedSessions;
  const reqSessions = rule.requiredSessions;

  const timeFormatted = now.toLocaleTimeString("pt-BR", { hour: "2-digit", minute: "2-digit" });
  const shortMonthDay = now.toLocaleDateString("pt-BR", { month: "short", day: "2-digit" });
  const workoutShortName = getShortWorkoutName(day);

  const sessionEntry = {
    id: createUniqueId("sess"),
    isoDate: isoDate,
    timestamp: now.getTime(),
    weekdayName: weekdayName,
    weekdayShort: weekdayShort,
    timeFormatted: timeFormatted,
    shortMonthDay: shortMonthDay,
    date: now.toLocaleString("pt-BR", { dateStyle: "short", timeStyle: "short" }),
    planId: plan.id,
    planName: plan.name,
    level: plan.level,
    dayId: day.id,
    dayLabel: workoutShortName,
    dayTitle: workoutShortName,
    setsDone: setsCompleted,
    durationSeconds: durationSeconds,
    durationEstimated: durationEstimated,
    durationMin: durationMin,
    durationDisplay: durationDisplay,
    totalVolume: Math.round(totalVolume),
    exercisesDetails: exercisesDetails,
    musclesWorked: musclesWorkedMap,
    cycleProgressSnapshot: `${doneSessions}/${reqSessions}`
  };

  appState.completedWorkouts.unshift(sessionEntry);

  // VERIFICA SE ATINGIU O TOTAL DE TREINOS EXIGIDOS PELO PDF PARA EVOLUIR AUTOMATICAMENTE!
  const nextPlanId = rule.nextModuleByGender[appState.genderProfile || "Masculino"];
  const nextPlanObj = nextPlanId ? WORKOUT_MODULES.find(m => m.id === nextPlanId) : null;

  if (doneSessions >= reqSessions && nextPlanObj) {
    appState.planProgress[plan.id].completedAt = isoDate;
    appState.planProgress[nextPlanObj.id] = {
      completedSessions: appState.planProgress[nextPlanObj.id]?.completedSessions || 0,
      unlocked: true,
      completedAt: null
    };
    appState.activePlanId = nextPlanObj.id;
    appState.activeDayId = nextPlanObj.days[0].id;

    stopTimer();
    saveState();
    renderActiveWorkout();
    renderModulesTab();
    renderHistoryTab();

    openCustomDialog(
      "🏆 PARABÉNS! Você Evoluiu de Ficha Automaticamente!",
      `Você concluiu todos os ${reqSessions} treinos obrigatórios (${rule.weeks} semanas reais) da ficha "${plan.name}". Seu treino acaba de evoluir automaticamente para: "${nextPlanObj.name}"!`,
      () => {}
    );
    return;
  }

  // Avança internamente o ponteiro para o próximo Dia da ficha (que só será exibido no próximo dia de treino, pois hoje fica visível o Relatório do Dia!)
  const currentDayIdx = plan.days.findIndex(d => d.id === day.id);
  if (currentDayIdx !== -1 && plan.days.length > 1) {
    const nextDayIdx = (currentDayIdx + 1) % plan.days.length;
    appState.activeDayId = plan.days[nextDayIdx].id;
  }

  stopTimer();
  saveState();
  renderActiveWorkout();
  renderModulesTab();
  renderHistoryTab();
  showToast(
    `Treino finalizado! Exibindo o Relatório de Hoje (${doneSessions}/${reqSessions} da ficha concluídos).`,
    "success"
  );
}

export function confirmResetDay() {
  openCustomDialog(
    "Reiniciar Checks do Dia",
    "Deseja desmarcar as séries concluídas de hoje? Suas cargas (kg) anotadas serão mantidas.",
    () => {
      const day = getActiveDay();
      day.exercises.forEach(ex => {
        if (appState.activeSessionLogs[ex.slotId]) {
          appState.activeSessionLogs[ex.slotId].forEach(s => (s.done = false));
        }
      });
      stopTimer();
      appState.workoutSessionStartTime = null; // reiniciar o dia também zera o tempo do treino
      appState.collapsedSlots = {};
      saveState();
      renderActiveWorkout();
      showToast("Séries do dia desmarcadas e tempo do treino zerado.", "info");
    }
  );
}
