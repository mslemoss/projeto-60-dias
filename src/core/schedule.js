/**
 * Ciclo semanal: padrões de divisão e agenda de 7 dias
 */

import { appState } from "./state.js";
import { WEEKDAYS_FULL_PT, WEEKDAYS_SHORT_PT, isStrengthWorkout, toLocalIsoDate } from "./utils.js";

function getSplitCyclePattern(plan) {
  const numDays = plan && plan.days ? plan.days.length : 3;
  if (numDays === 2) {
    // AB (Adaptação 01 e 02): 2 dias treino, 1 descanso, 2 dias treino, 2 descansos
    return [
      { type: "train", dayIdx: 0 },
      { type: "train", dayIdx: 1 },
      { type: "rest", restDays: 1 },
      { type: "train", dayIdx: 0 },
      { type: "train", dayIdx: 1 },
      { type: "rest", restDays: 2 }
    ];
  }
  if (numDays === 3) {
    // ABC (Adaptação 03, Iniciante 01/02/03, Interm 01): 3 dias treino, 1 descanso, 2/3 dias treino, 1 descanso
    return [
      { type: "train", dayIdx: 0 },
      { type: "train", dayIdx: 1 },
      { type: "train", dayIdx: 2 },
      { type: "rest", restDays: 1 }
    ];
  }
  if (numDays === 4) {
    // ABCD (Intermediário 02/04, Feminino ABCD): 2 dias treino, 1 descanso, 2 dias treino, 2 descansos
    return [
      { type: "train", dayIdx: 0 },
      { type: "train", dayIdx: 1 },
      { type: "rest", restDays: 1 },
      { type: "train", dayIdx: 2 },
      { type: "train", dayIdx: 3 },
      { type: "rest", restDays: 2 }
    ];
  }
  // ABCDE (5 dias): 5 dias treino, 2 descansos
  return [
    { type: "train", dayIdx: 0 },
    { type: "train", dayIdx: 1 },
    { type: "train", dayIdx: 2 },
    { type: "train", dayIdx: 3 },
    { type: "train", dayIdx: 4 },
    { type: "rest", restDays: 2 }
  ];
}

// Formata o nome curto do treino (Ex: "Peito/Costas/Bíceps" em vez de "Dia 1")
export function getShortWorkoutName(dayObj) {
  if (!dayObj) return "Treino";
  if (dayObj.shortName) return dayObj.shortName;
  const raw = (dayObj.title || dayObj.label || "Treino")
    .replace(/\(\d+.*?\)/g, "")
    .replace(/•.*$/g, "")
    .replace(/& Abdômen/gi, "")
    .replace(/\+ Abdômen/gi, "")
    .replace(/Completo/gi, "")
    .replace(/Ênfase/gi, "")
    .trim();
  const parts = raw
    .split(/[,+&/]+/)
    .map(s => s.trim())
    .filter(Boolean);
  if (parts.length >= 2) {
    return parts.slice(0, 3).join("/");
  }
  return raw.slice(0, 28) || dayObj.label;
}

// Gera os próximos 7 dias de agenda dinâmica recalculando automaticamente caso o usuário tenha faltado!
export function buildDynamic7DaySchedule(plan) {
  const now = new Date();
  const todayIso = toLocalIsoDate(now);
  const workouts = appState.completedWorkouts || [];
  const trainedToday = workouts.find(w => w.isoDate === todayIso && isStrengthWorkout(w));

  // Descobre quantos treinos seguidos a pessoa fez nos últimos dias sem descansar
  let consecutiveTrainDays = 0;
  let checkDate = new Date(now.getFullYear(), now.getMonth(), now.getDate() - (trainedToday ? 0 : 1));
  while (consecutiveTrainDays < 6) {
    const iso = toLocalIsoDate(checkDate);
    const didTrain = workouts.some(w => w.isoDate === iso && isStrengthWorkout(w));
    if (didTrain) {
      consecutiveTrainDays++;
      checkDate.setDate(checkDate.getDate() - 1);
    } else {
      break;
    }
  }

  // Define o limite de dias seguidos antes do descanso obrigatório segundo o PDF
  const numDays = plan.days.length;
  const maxStreakBeforeRest = numDays === 2 ? 2 : numDays === 4 ? 2 : numDays === 3 ? 3 : 5;

  // Índice do treino atual na ficha
  let nextDayIndex = plan.days.findIndex(d => d.id === appState.activeDayId);
  if (nextDayIndex === -1) nextDayIndex = 0;

  const customWeekdays = (appState.trainingWeekdaysByLevel && Array.isArray(appState.trainingWeekdaysByLevel[plan.level]) && appState.trainingWeekdaysByLevel[plan.level].length > 0)
    ? appState.trainingWeekdaysByLevel[plan.level]
    : null;

  if (customWeekdays) {
    const customSchedule = [];
    for (let offset = 0; offset < 7; offset++) {
      const dObj = new Date(now.getFullYear(), now.getMonth(), now.getDate() + offset);
      const dIso = toLocalIsoDate(dObj);
      const shortWeek = WEEKDAYS_SHORT_PT[dObj.getDay()];
      const fullWeek = WEEKDAYS_FULL_PT[dObj.getDay()];
      const dayNum = String(dObj.getDate()).padStart(2, "0");

      if (offset === 0 && trainedToday) {
        customSchedule.push({
          isoDate: dIso, shortWeek, fullWeek, dayNum, isToday: true,
          status: "done", label: trainedToday.dayLabel || "Feito", title: trainedToday.dayTitle
        });
        continue;
      }

      if (customWeekdays.includes(dObj.getDay())) {
        const dObjPlan = plan.days[nextDayIndex % plan.days.length];
        customSchedule.push({
          isoDate: dIso, shortWeek, fullWeek, dayNum, isToday: offset === 0,
          status: "train", label: getShortWorkoutName(dObjPlan), title: dObjPlan.title, dayId: dObjPlan.id
        });
        nextDayIndex++;
      } else {
        customSchedule.push({
          isoDate: dIso, shortWeek, fullWeek, dayNum, isToday: offset === 0,
          status: "rest", label: "Descanso", title: "Dia de Descanso"
        });
      }
    }
    return customSchedule;
  }

  const schedule7Days = [];
  let simStreak = consecutiveTrainDays;
  let restPending = 0;
  // Alterna entre 1 e 2 dias de descanso nos treinos AB/ABCD. A fase vem do histórico (blocos de treino
  // já concluídos e seguidos de descanso), senão o padrão recomeçaria do zero a cada abertura do app.
  const sessionsInPlan = (appState.planProgress && appState.planProgress[plan.id] && appState.planProgress[plan.id].completedSessions) || 0;
  let restBlockNumber = Math.max(0, Math.floor((sessionsInPlan - consecutiveTrainDays) / maxStreakBeforeRest));
  const restDaysForBlock = n => ((numDays === 2 || numDays === 4) && n % 2 === 1 ? 2 : 1);

  for (let offset = 0; offset < 7; offset++) {
    const dObj = new Date(now.getFullYear(), now.getMonth(), now.getDate() + offset);
    const dIso = toLocalIsoDate(dObj);
    const shortWeek = WEEKDAYS_SHORT_PT[dObj.getDay()];
    const fullWeek = WEEKDAYS_FULL_PT[dObj.getDay()];
    const dayNum = String(dObj.getDate()).padStart(2, "0");

    if (offset === 0 && trainedToday) {
      // Hoje já foi treinado!
      schedule7Days.push({
        isoDate: dIso,
        shortWeek,
        fullWeek,
        dayNum,
        isToday: true,
        status: "done",
        label: trainedToday.dayLabel || "Feito",
        title: trainedToday.dayTitle
      });
      if (simStreak >= maxStreakBeforeRest) {
        restPending = restDaysForBlock(restBlockNumber);
        restBlockNumber++;
        simStreak = 0;
      }
      continue;
    }

    // Se já atingiu a sequência de dias de treino (ex: malhou Quinta e Sexta na Adaptação), Sábado é Descanso!
    if (offset === 0 && !trainedToday && simStreak >= maxStreakBeforeRest) {
      restPending = restDaysForBlock(restBlockNumber);
      restBlockNumber++;
      simStreak = 0;
    }

    if (restPending > 0) {
      schedule7Days.push({
        isoDate: dIso,
        shortWeek,
        fullWeek,
        dayNum,
        isToday: offset === 0,
        status: "rest",
        label: "Descanso",
        title: "Dia de Descanso e Recuperação Muscular"
      });
      restPending--;
      simStreak = 0;
    } else {
      const targetDay = plan.days[nextDayIndex % plan.days.length];
      const workoutName = getShortWorkoutName(targetDay);
      schedule7Days.push({
        isoDate: dIso,
        shortWeek,
        fullWeek,
        dayNum,
        isToday: offset === 0,
        status: "train",
        label: workoutName,
        title: workoutName,
        dayId: targetDay.id
      });
      nextDayIndex = (nextDayIndex + 1) % plan.days.length;
      simStreak++;
      if (simStreak >= maxStreakBeforeRest) {
        restPending = restDaysForBlock(restBlockNumber);
        restBlockNumber++;
        simStreak = 0;
      }
    }
  }

  return schedule7Days;
}

// Garante que o histórico de peso (weightTimeline) esteja sincronizado com o peso do perfil
