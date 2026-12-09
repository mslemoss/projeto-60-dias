/**
 * Aba Trilha de Evolução (módulos)
 */

import { ensurePlanProgressIntegrity } from "../core/profile.js";
import { appState } from "../core/state.js";
import { switchTab } from "../core/ui.js";
import { getOrderedTrackForGender, getProgressionRule } from "../data/progression-rules.js";
import { WORKOUT_MODULES } from "../data/workout-modules.js";
import { handlePlanChange } from "./workout/set-interactions.js";

/*************************************************************************
 * 11. ABA 2: TRILHA DE EVOLUÇÃO AUTOMÁTICA (BLOQUEIO DAS FASES FUTURAS)
 *************************************************************************/
export function renderModulesTab() {
  ensurePlanProgressIntegrity();
  const container = document.getElementById("modulesGridContainer");
  if (!container) return;

  const trackIds = getOrderedTrackForGender(appState.genderProfile || "Masculino");
  const orderedModules = trackIds
    .map(id => WORKOUT_MODULES.find(m => m.id === id))
    .filter(Boolean);

  const activeIdx = orderedModules.findIndex(m => m.id === appState.activePlanId);

  container.innerHTML = orderedModules.map((mod, idx) => {
    const isActive = mod.id === appState.activePlanId;
    const rule = getProgressionRule(mod.id);
    const prog = appState.planProgress[mod.id] || { completedSessions: 0, unlocked: false };
    const doneSess = prog.completedSessions || 0;
    const reqSess = rule.requiredSessions;
    const pct = Math.min(100, Math.round((doneSess / reqSess) * 100));

    const isCompleted = idx < activeIdx || Boolean(prog.completedAt) || doneSess >= reqSess;
    const isLocked = !isActive && !isCompleted && !prog.unlocked;
    const totalExercises = mod.days.reduce((acc, d) => acc + d.exercises.length, 0);

    return `
      <div class="bg-bgCard border ${
        isActive
          ? "border-neonGreen shadow-lg shadow-neonGreen/15"
          : isCompleted
          ? "border-neonCyan/50"
          : "border-borderSubtle opacity-75"
      } rounded-2xl p-5 flex flex-col justify-between gap-4 relative overflow-hidden">
        <div>
          <div class="flex items-center justify-between gap-2">
            <div class="flex items-center gap-1.5">
              <span class="px-2.5 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wider ${
                isActive
                  ? "bg-neonGreen text-bgMain"
                  : isCompleted
                  ? "bg-neonCyan/20 text-neonCyan border border-neonCyan/40"
                  : "bg-slate-800 text-slate-400 border border-borderSubtle"
              }">
                Etapa ${idx + 1} • ${mod.level}
              </span>
              <span class="px-2 py-0.5 rounded-full text-[10px] font-bold uppercase bg-bgInput text-slate-300 border border-borderSubtle">
                ${rule.weeks} Semanas (${reqSess} Treinos)
              </span>
            </div>

            <span class="text-xs font-bold flex items-center gap-1 ${
              isActive ? "text-neonGreen" : isCompleted ? "text-neonCyan" : "text-slate-500"
            }">
              <i class="ph-fill ${isActive ? "ph-play-circle" : isCompleted ? "ph-check-circle" : "ph-lock-key"} text-base"></i>
              ${isActive ? "Em Execução" : isCompleted ? "Concluída" : "Bloqueada"}
            </span>
          </div>

          <h3 class="text-lg font-display font-bold text-white mt-2">${mod.name}</h3>
          <p class="text-xs text-slate-400 mt-1">${mod.description}</p>

          <!-- Barra de Progresso de Treinos desta Ficha -->
          <div class="mt-3 bg-bgMain border border-borderSubtle rounded-xl p-3">
            <div class="flex items-center justify-between text-xs mb-1">
              <span class="text-slate-400">Progresso Obrigatório:</span>
              <strong class="text-neonGreen font-display">${doneSess} / ${reqSess} treinos feitos (${pct}%)</strong>
            </div>
            <div class="w-full h-2 bg-slate-800 rounded-full overflow-hidden">
              <div class="h-full bg-neonGreen transition-all duration-300" style="width: ${pct}%"></div>
            </div>
          </div>

          <!-- Resumo dos Dias da Ficha -->
          <div class="mt-3 space-y-1.5 bg-bgInput/80 border border-borderSubtle rounded-xl p-3">
            ${mod.days.map(d => `
              <div class="flex items-center justify-between text-xs">
                <span class="text-slate-200 font-medium"><strong class="text-neonGreen">${d.label}:</strong> ${d.title}</span>
                <span class="text-slate-400 text-[11px]">${d.exercises.length} ex.</span>
              </div>
            `).join("")}
          </div>
        </div>

        <div class="flex items-center justify-between pt-2 border-t border-borderSubtle">
          <span class="text-xs text-slate-400">${mod.days.length} dias na divisão • ${totalExercises} exercícios</span>
          ${
            isActive
              ? `<button onclick="switchTab('workout')" class="px-4 py-2.5 rounded-xl bg-neonGreen text-bgMain font-display font-bold text-xs uppercase tracking-wider flex items-center gap-1.5">
                   <i class="ph-bold ph-barbell"></i>
                   <span>Continuar Treinando</span>
                 </button>`
              : isCompleted
              ? `<button onclick="selectModuleAndGo('${mod.id}')" class="px-3.5 py-2 rounded-xl bg-neonCyan/15 border border-neonCyan/40 text-neonCyan font-display font-bold text-xs uppercase tracking-wider flex items-center gap-1.5">
                   <i class="ph-bold ph-clock-counter-clockwise"></i>
                   <span>Rever Ficha Concluída</span>
                 </button>`
              : `<span class="px-3.5 py-2 rounded-xl bg-bgInput border border-borderSubtle text-slate-500 font-display font-bold text-xs uppercase flex items-center gap-1.5">
                   <i class="ph-fill ph-lock-key"></i>
                   <span>Conclua a etapa atual</span>
                 </span>`
          }
        </div>
      </div>
    `;
  }).join("");
}

export function selectModuleAndGo(planId) {
  handlePlanChange(planId);
  switchTab("workout");
}
