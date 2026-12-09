/**
 * Aba Catálogo dos 50 exercícios
 */

import { getHistoryForExercise, updateExerciseHistoryRecord } from "../core/profile.js";
import { saveState } from "../core/storage.js";
import { showToast } from "../core/ui.js";
import { EXERCISES_50 } from "../data/exercises.js";
import { renderActiveWorkout } from "./workout/active-workout.js";

/*************************************************************************
 * 12. ABA 3: CATÁLOGO DOS 50 EXERCÍCIOS
 *************************************************************************/
export function renderCatalog() {
  const search = (document.getElementById("catalogSearchInput").value || "").toLowerCase().trim();
  const muscle = document.getElementById("catalogMuscleFilter").value;
  const equip = document.getElementById("catalogEquipFilter").value;

  const filtered = EXERCISES_50.filter(ex => {
    const matchMuscle = muscle === "ALL" || ex.muscle === muscle;
    const matchEquip = equip === "ALL" || ex.equip === equip;
    const matchSearch =
      !search ||
      ex.name.toLowerCase().includes(search) ||
      String(ex.id) === search ||
      ex.muscle.toLowerCase().includes(search);
    return matchMuscle && matchEquip && matchSearch;
  });

  const container = document.getElementById("catalogGridContainer");
  if (filtered.length === 0) {
    container.innerHTML = `<div class="col-span-full bg-bgCard border border-borderSubtle rounded-2xl p-8 text-center text-slate-400 text-sm">Nenhum exercício encontrado com os filtros selecionados.</div>`;
    return;
  }

  container.innerHTML = filtered.map(ex => {
    const hist = getHistoryForExercise(ex.name);
    return `
      <div class="bg-bgCard border border-borderSubtle hover:border-slate-600 rounded-2xl p-4 flex flex-col justify-between gap-3 transition">
        <div>
          <div class="flex items-center justify-between gap-2">
            <span class="px-2.5 py-0.5 rounded-lg bg-neonGreen/15 border border-neonGreen/30 text-neonGreen font-display font-bold text-xs">
              #${ex.id}
            </span>
            <div class="flex items-center gap-1.5">
              <span class="px-2 py-0.5 rounded-md bg-bgInput text-slate-300 text-[11px] font-semibold border border-borderSubtle">
                ${ex.muscle}
              </span>
              <span class="px-2 py-0.5 rounded-md bg-neonAmber/15 text-neonAmber text-[11px] font-semibold border border-neonAmber/30">
                ${ex.equip}
              </span>
            </div>
          </div>

          <div class="flex items-start justify-between gap-2 mt-2">
            <h3 class="text-base font-bold text-white leading-snug">${ex.name}</h3>
            <button
              onclick="openDemoModal('${ex.name.replace(/'/g, "\\'")}', '${ex.muscle}', '${ex.equip}')"
              class="px-2.5 py-1 rounded-lg bg-neonCyan/15 hover:bg-neonCyan/25 text-neonCyan border border-neonCyan/30 text-[11px] font-bold flex items-center gap-1 shrink-0 transition"
            >
              <i class="ph-fill ph-play-circle text-sm"></i>
              <span>Ver Execução</span>
            </button>
          </div>
          <p class="text-xs text-slate-400 mt-1.5 leading-relaxed">${ex.tip}</p>
        </div>

        <!-- Registro Rápido de Carga / PR direto no Catálogo -->
        <div class="pt-2.5 border-t border-borderSubtle flex items-center justify-between gap-2">
          <div class="text-xs">
            ${
              hist
                ? `<span class="text-slate-300">Última: <strong class="text-neonGreen">${hist.lastWeight} kg</strong> (${hist.lastReps}r)</span>`
                : `<span class="text-slate-500">Sem carga anotada</span>`
            }
          </div>
          <div class="flex items-center gap-1">
            <input
              type="number"
              step="0.5"
              placeholder="kg"
              id="catWeight_${ex.id}"
              value="${hist ? hist.lastWeight : ""}"
              class="w-16 bg-bgInput border border-borderSubtle focus:border-neonGreen rounded-lg px-2 py-1 text-xs text-center font-bold text-white outline-none"
            />
            <button
              onclick="saveQuickCatalogWeight(${ex.id}, '${ex.name.replace(/'/g, "\\'")}')"
              class="px-2.5 py-1 rounded-lg bg-neonGreen/20 hover:bg-neonGreen text-neonGreen hover:text-bgMain text-xs font-bold transition"
              title="Salvar carga atual deste exercício"
            >
              Salvar
            </button>
          </div>
        </div>
      </div>
    `;
  }).join("");
}

export function saveQuickCatalogWeight(id, exName) {
  const input = document.getElementById(`catWeight_${id}`);
  if (!input || !input.value) return;
  updateExerciseHistoryRecord(exName, input.value, "12");
  saveState();
  renderCatalog();
  renderActiveWorkout();
  showToast(`Carga de ${input.value}kg salva para ${exName}!`, "success");
}
