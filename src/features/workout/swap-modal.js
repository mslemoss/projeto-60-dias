/**
 * Modal de substituição inteligente de exercícios
 */

import {
  getActiveDay,
  getExercise50ById,
  getHistoryForExercise,
  getSubstitutionPrefKey
} from "../../core/profile.js";
import { appState } from "../../core/state.js";
import { saveState } from "../../core/storage.js";
import { showToast } from "../../core/ui.js";
import { EXERCISES_50 } from "../../data/exercises.js";
import { SMART_SUBSTITUTIONS } from "../../data/substitutions.js";
import { renderActiveWorkout } from "./active-workout.js";

/*************************************************************************
 * 9. SISTEMA DE SUBSTITUIÇÃO INTELIGENTE (MODAL DOS 50 EXERCÍCIOS)
 *************************************************************************/
// Slot/exercício em troca no modal (antes eram globais implícitas)
let currentSwapSlotId = null;
let currentSwapOriginalName = null;

export function openSwapModal(slotId, originalName, muscleGroup) {
  currentSwapSlotId = slotId;
  currentSwapOriginalName = originalName;

  document.getElementById("swapOriginalName").textContent = originalName;
  document.getElementById("swapSearchInput").value = "";
  document.getElementById("swapModalMuscleFilter").value = muscleGroup || "ALL";

  // Verifica se já está substituído para mostrar botão de restaurar original
  const restoreBox = document.getElementById("restoreOriginalContainer");
  if (appState.substitutions[slotId] || (appState.substitutionPreferences && appState.substitutionPreferences[getSubstitutionPrefKey(originalName, muscleGroup)])) {
    restoreBox.classList.remove("hidden");
    document.getElementById("restoreOriginalLabel").textContent = originalName;
  } else {
    restoreBox.classList.add("hidden");
  }

  // 1. Monta Sugestões Biomecânicas Diretas (ESTRITAMENTE do mesmo grupo muscular!)
  let recommendedIds = (SMART_SUBSTITUTIONS[originalName] || []).filter(id => {
    const ex = getExercise50ById(id);
    return ex && (!muscleGroup || ex.muscle === muscleGroup);
  });
  if (recommendedIds.length < 4) {
    const extraIds = EXERCISES_50
      .filter(e => (!muscleGroup || e.muscle === muscleGroup) && !recommendedIds.includes(e.id))
      .map(e => e.id);
    recommendedIds = [...recommendedIds, ...extraIds].slice(0, 4);
  }

  const recContainer = document.getElementById("swapRecommendedList");
  recContainer.innerHTML = recommendedIds.map(id => {
    const ex = getExercise50ById(id);
    if (!ex) return "";
    const isCurrent = Number(appState.substitutions[slotId]) === ex.id;
    return `
      <div class="p-3 rounded-xl border transition flex items-start justify-between gap-2 ${
        isCurrent
          ? "bg-accent/15 border-accent text-white"
          : "bg-bgInput hover:bg-bgCardHover border-warning/40 text-slate-200"
      }">
        <button data-onclick="selectSubstitution(${ex.id})" class="text-left flex-1 min-w-0">
          <div class="flex items-center gap-1.5">
            <span class="px-1.5 py-0.5 rounded bg-warning/20 text-warning font-display font-bold text-[10px]">
              #${ex.id}
            </span>
            <span class="text-xs font-bold text-white truncate">${ex.name}</span>
          </div>
          <p class="text-[11px] text-slate-400 mt-1">${ex.equip} • ${ex.muscle}</p>
        </button>
        <div class="flex items-center gap-1.5 shrink-0">
          <button
            data-onclick="openDemoModal('${ex.name.replace(/'/g, "\\'")}', '${ex.muscle}', '${ex.equip}')"
            class="px-2 py-1 rounded-lg bg-accent2/15 text-accent2Fg border border-accent2/30 text-[10px] font-bold flex items-center gap-1 hover:bg-accent2/25"
            title="Ver demonstração deste exercício"
          >
            <i class="ph-fill ph-play"></i> Demo
          </button>
          <button data-onclick="selectSubstitution(${ex.id})" class="px-2.5 py-1 rounded-lg bg-accent text-white text-[10px] font-bold">
            Escolher
          </button>
        </div>
      </div>
    `;
  }).join("");

  // 2. Renderiza a lista completa filtrável dos 50 exercícios
  renderSwapAllList();

  document.getElementById("swapModal").classList.remove("hidden");
}

export function renderSwapAllList() {
  const search = (document.getElementById("swapSearchInput").value || "").toLowerCase().trim();
  const muscleFilter = document.getElementById("swapModalMuscleFilter").value;

  const filtered = EXERCISES_50.filter(ex => {
    const matchMuscle = muscleFilter === "ALL" || ex.muscle === muscleFilter;
    const matchSearch =
      !search ||
      ex.name.toLowerCase().includes(search) ||
      ex.equip.toLowerCase().includes(search) ||
      String(ex.id) === search;
    return matchMuscle && matchSearch;
  });

  const allContainer = document.getElementById("swapAllExercisesList");
  if (filtered.length === 0) {
    allContainer.innerHTML = `<p class="text-xs text-slate-400 col-span-2 py-4 text-center">Nenhum exercício encontrado para este filtro.</p>`;
    return;
  }

  allContainer.innerHTML = filtered.map(ex => {
    const isCurrent = Number(appState.substitutions[currentSwapSlotId]) === ex.id;
    return `
      <div class="p-2.5 rounded-xl border transition flex items-center justify-between gap-2 ${
        isCurrent
          ? "bg-accent/15 border-accent"
          : "bg-bgMain hover:bg-bgInput border-borderSubtle"
      }">
        <button data-onclick="selectSubstitution(${ex.id})" class="text-left min-w-0 flex-1">
          <p class="text-xs font-bold text-white truncate">
            <span class="text-accentFg">${ex.id}.</span> ${ex.name}
          </p>
          <span class="text-[10px] text-slate-400">${ex.muscle} • ${ex.equip}</span>
        </button>
        <div class="flex items-center gap-1 shrink-0">
          <button
            data-onclick="openDemoModal('${ex.name.replace(/'/g, "\\'")}', '${ex.muscle}', '${ex.equip}')"
            class="p-1.5 rounded-lg bg-accent2/15 text-accent2Fg border border-accent2/30 hover:bg-accent2/25"
            title="Ver Execução"
 aria-label="Ver Execução">
            <i class="ph-fill ph-play text-xs"></i>
          </button>
          <button data-onclick="selectSubstitution(${ex.id})" class="px-2.5 py-1 rounded-lg bg-bgCard text-[10px] font-bold text-accentFg border border-borderSubtle hover:border-accent">
            Usar
          </button>
        </div>
      </div>
    `;
  }).join("");
}

export function selectSubstitution(exercise50Id) {
  if (!currentSwapSlotId) return;
  if (!appState.substitutions) appState.substitutions = {};
  if (!appState.substitutionPreferences) appState.substitutionPreferences = {};
  appState.substitutions[currentSwapSlotId] = Number(exercise50Id);

  // Salva também para as próximas vezes que a pessoa for treinar este mesmo exercício/grupo muscular
  const day = getActiveDay();
  const slotMeta = day && day.exercises ? day.exercises.find(e => e.slotId === currentSwapSlotId) : null;
  const origName = currentSwapOriginalName || (slotMeta ? slotMeta.name : "");
  const origMuscle = slotMeta ? slotMeta.muscle : "";
  if (origName) {
    const prefKey = getSubstitutionPrefKey(origName, origMuscle);
    appState.substitutionPreferences[prefKey] = Number(exercise50Id);
  }

  const chosen = getExercise50ById(exercise50Id);

  // Se houver histórico de carga do novo exercício escolhido, carrega como sugestão nas séries não concluídas
  if (chosen) {
    const hist = getHistoryForExercise(chosen.name);
    if (hist && appState.activeSessionLogs[currentSwapSlotId]) {
      appState.activeSessionLogs[currentSwapSlotId].forEach(s => {
        if (!s.done) s.weight = String(hist.lastWeight);
      });
    }
  }

  saveState();
  closeSwapModal();
  renderActiveWorkout();
  if (chosen) {
    showToast(`Substituído por: ${chosen.id} - ${chosen.name}`, "success");
  }
}

export function restoreOriginalExercise() {
  if (!currentSwapSlotId) return;
  if (appState.substitutions) delete appState.substitutions[currentSwapSlotId];
  const day = getActiveDay();
  const slotMeta = day && day.exercises ? day.exercises.find(e => e.slotId === currentSwapSlotId) : null;
  const origName = currentSwapOriginalName || (slotMeta ? slotMeta.name : "");
  const origMuscle = slotMeta ? slotMeta.muscle : "";
  if (origName && appState.substitutionPreferences) {
    delete appState.substitutionPreferences[getSubstitutionPrefKey(origName, origMuscle)];
  }
  saveState();
  closeSwapModal();
  renderActiveWorkout();
  showToast("Exercício original da ficha restaurado!", "info");
}

export function closeSwapModal() {
  document.getElementById("swapModal").classList.add("hidden");
  currentSwapSlotId = null;
}
