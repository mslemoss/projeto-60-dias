/**
 * Helpers de módulos, perfil, histórico de cargas e peso corporal
 */

import { appState } from "./state.js";
import { saveState } from "./storage.js";
import { showToast } from "./ui.js";
import { createUniqueId, normalizeStr, parseDecimal, toLocalIsoDate } from "./utils.js";
import { EXERCISES_50 } from "../data/exercises.js";
import { WORKOUT_MODULES } from "../data/workout-modules.js";
import { renderModulesTab } from "../features/modules-tab.js";
import { renderActiveWorkout } from "../features/workout/active-workout.js";

export function recordBodyWeightInTimeline(weightVal, customNote = "") {
  const w = parseDecimal(weightVal);
  if (isNaN(w) || w <= 0) return;
  if (!Array.isArray(appState.weightTimeline)) appState.weightTimeline = [];

  const now = new Date();
  const isoDate = toLocalIsoDate(now);
  const dateFormatted = now.toLocaleDateString("pt-BR");
  const h = parseDecimal(appState.userHeight);
  const bmi = h > 100 ? Number((w / Math.pow(h / 100, 2)).toFixed(1)) : null;
  const currentPlan = getActivePlan();
  const phaseLabel = currentPlan ? `${currentPlan.level}` : "Treino";

  // Evita duplicar o mesmo peso no mesmo dia se não houver nota nova
  const lastEntry = appState.weightTimeline[appState.weightTimeline.length - 1];
  if (lastEntry && lastEntry.isoDate === isoDate && Number(lastEntry.weight) === w && !customNote) {
    return;
  }

  appState.weightTimeline.push({
    id: createUniqueId("w"),
    isoDate: isoDate,
    date: dateFormatted,
    weight: w,
    bmi: bmi,
    phase: phaseLabel,
    note: customNote || (appState.weightTimeline.length === 0 ? "Peso Inicial" : "Atualização")
  });
  appState.userWeight = String(w);
}

// Garante que o objeto planProgress tenha a contagem das sessões já realizadas para cada ficha
export function ensurePlanProgressIntegrity() {
  if (!appState.planProgress) appState.planProgress = {};
  if (!Array.isArray(appState.weightTimeline)) appState.weightTimeline = [];
  if (appState.userWeight && appState.weightTimeline.length === 0) {
    recordBodyWeightInTimeline(appState.userWeight, "Peso Inicial");
  }
  const activeId = appState.activePlanId || "inic_01";
  if (!appState.planProgress[activeId]) {
    const countExisting = (appState.completedWorkouts || []).filter(w => w.planId === activeId).length;
    appState.planProgress[activeId] = {
      completedSessions: countExisting,
      unlocked: true,
      completedAt: null
    };
  } else {
    appState.planProgress[activeId].unlocked = true;
  }
}

/*************************************************************************
 * 6. FUNÇÕES AUXILIARES DE MÓDULOS, PERFIL E HISTÓRICO DE CARGAS
 *************************************************************************/
function getModulesForCurrentGender() {
  const gender = appState.genderProfile || "Masculino";
  return WORKOUT_MODULES.filter(m => m.gender === "Misto" || m.gender === gender);
}

export function getActivePlan() {
  const available = getModulesForCurrentGender();
  let plan = available.find(m => m.id === appState.activePlanId);
  if (!plan) {
    plan = WORKOUT_MODULES.find(m => m.id === appState.activePlanId) || available[0] || WORKOUT_MODULES[0];
    appState.activePlanId = plan.id;
  }
  return plan;
}

export function getActiveDay() {
  const plan = getActivePlan();
  return plan.days.find(d => d.id === appState.activeDayId) || plan.days[0];
}

export function updateGenderButtonsUI() {
  const modBadge = document.getElementById("modulesGenderBadge");
  if (modBadge) {
    modBadge.textContent = `Trilha ${appState.genderProfile}`;
    modBadge.className = appState.genderProfile === "Feminino"
      ? "px-3 py-1.5 rounded-xl bg-pink-500/15 border border-pink-500/30 text-pink-400 text-xs font-bold"
      : "px-3 py-1.5 rounded-xl bg-accent/15 border border-accent/30 text-accentFg text-xs font-bold";
  }
}

function setGenderProfile(gender) {
  if (appState.levelLocked && appState.onboardingDone) {
    showToast("Sua trilha está ativa! Para mudar de trilha, use 'Reconfigurar Nível' na aba Histórico.", "info");
    return;
  }
  appState.genderProfile = gender;
  saveState();
  updateGenderButtonsUI();
  renderActiveWorkout();
  renderModulesTab();
}

export function getExercise50ById(id) {
  return EXERCISES_50.find(e => e.id === Number(id)) || null;
}

export function getSubstitutionPrefKey(originalName, muscleGroup) {
  return `${normalizeStr(originalName)}__${normalizeStr(muscleGroup || "")}`;
}

export function getEffectiveExerciseForSlot(slotObj) {
  if (!appState.substitutions) appState.substitutions = {};
  if (!appState.substitutionPreferences) appState.substitutionPreferences = {};
  const prefKey = getSubstitutionPrefKey(slotObj.name, slotObj.muscle);
  const subId = appState.substitutions[slotObj.slotId] || appState.substitutionPreferences[prefKey];
  if (subId) {
    const subEx = getExercise50ById(subId);
    if (subEx) {
      return {
        isSubstituted: true,
        name: `${subEx.id} - ${subEx.name}`,
        cleanName: subEx.name,
        originalName: slotObj.name,
        muscle: subEx.muscle,
        equip: subEx.equip,
        tip: subEx.tip
      };
    }
  }
  const match50 = EXERCISES_50.find(e => e.name.toLowerCase() === slotObj.name.toLowerCase());
  return {
    isSubstituted: false,
    name: slotObj.name,
    cleanName: slotObj.name,
    originalName: slotObj.name,
    muscle: slotObj.muscle,
    equip: match50 ? match50.equip : "Padrão da Ficha",
    tip: match50 ? match50.tip : ""
  };
}

export function getHistoryForExercise(cleanName) {
  if (!appState.exerciseHistory) return null;
  return appState.exerciseHistory[cleanName] || null;
}

/**
 * Grava a carga de um exercício no histórico (recorde, última carga, gráfico).
 * `overwriteToday`: registro manual do usuário - substitui o ponto de hoje (mesmo que menor,
 * para corrigir erro de digitação) e recalcula o recorde a partir do gráfico.
 */
export function updateExerciseHistoryRecord(cleanName, weightVal, repsVal, overwriteToday = false) {
  const w = parseDecimal(weightVal);
  if (isNaN(w) || w <= 0 || !cleanName) return;
  if (!appState.exerciseHistory) appState.exerciseHistory = {};
  if (!appState.exerciseLoadHistory) appState.exerciseLoadHistory = {};

  const prev = appState.exerciseHistory[cleanName];
  let maxW = prev && prev.maxWeight > w ? prev.maxWeight : w;
  const now = new Date();
  const isoDate = toLocalIsoDate(now);
  const dateStr = now.toLocaleDateString("pt-BR");
  const repsNum = parseInt(repsVal, 10) || 10;
  const est1RM = Math.round(w * (1 + Math.min(repsNum, 20) / 30) * 10) / 10;

  appState.exerciseHistory[cleanName] = {
    lastWeight: w,
    lastReps: repsVal || "12",
    maxWeight: maxW,
    est1RM: est1RM,
    updatedAt: dateStr
  };

  if (!Array.isArray(appState.exerciseLoadHistory[cleanName])) {
    appState.exerciseLoadHistory[cleanName] = [];
  }
  const timeline = appState.exerciseLoadHistory[cleanName];
  const lastPt = timeline[timeline.length - 1];
  if (lastPt && lastPt.isoDate === isoDate) {
    if (overwriteToday || w >= lastPt.weight) {
      lastPt.weight = w;
      lastPt.reps = repsNum;
      lastPt.est1RM = est1RM;
    }
    if (overwriteToday) {
      maxW = timeline.reduce((m, pt) => Math.max(m, Number(pt.weight) || 0), 0);
      appState.exerciseHistory[cleanName].maxWeight = maxW;
    }
  } else {
    timeline.push({
      isoDate: isoDate,
      date: dateStr,
      weight: w,
      reps: repsNum,
      est1RM: est1RM
    });
  }
}
