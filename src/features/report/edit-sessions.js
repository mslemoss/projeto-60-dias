/**
 * Edição e exclusão de treinos passados
 */

import { appState } from "../../core/state.js";
import { saveState } from "../../core/storage.js";
import { openCustomDialog, showToast } from "../../core/ui.js";
import { WEEKDAYS_FULL_PT, WEEKDAYS_SHORT_PT, formatDuration, toLocalIsoDate } from "../../core/utils.js";
import { WORKOUT_MODULES } from "../../data/workout-modules.js";
import { getProgressionRule } from "../../data/progression-rules.js";
import { renderModulesTab } from "../modules-tab.js";
import { renderHistoryTab } from "./report-tab.js";
import { renderActiveWorkout } from "../workout/active-workout.js";

// =========================================================================
// EDIÇÃO E EXCLUSÃO DE TREINOS PASSADOS NO HISTÓRICO
// =========================================================================
export function openEditWorkoutModal(sessionId) {
  const sess = (appState.completedWorkouts || []).find(w => w.id === sessionId);
  if (!sess) return;
  document.getElementById("editWorkoutSessionId").value = sess.id;
  document.getElementById("editWorkoutTitleInput").value = sess.dayTitle || "";
  document.getElementById("editWorkoutDateInput").value = sess.isoDate || toLocalIsoDate(new Date());
  document.getElementById("editWorkoutDurationInput").value = sess.durationMin || 45;
  document.getElementById("editWorkoutSetsInput").value = sess.setsDone || 12;
  document.getElementById("editWorkoutVolumeInput").value = sess.totalVolume || 0;
  document.getElementById("editWorkoutModal").classList.remove("hidden");
}

export function closeEditWorkoutModal() {
  document.getElementById("editWorkoutModal").classList.add("hidden");
}

export function saveEditedWorkoutSession() {
  const id = document.getElementById("editWorkoutSessionId").value;
  const sess = (appState.completedWorkouts || []).find(w => w.id === id);
  if (!sess) return;

  const newTitle = document.getElementById("editWorkoutTitleInput").value.trim() || sess.dayTitle;
  const newIsoDate = document.getElementById("editWorkoutDateInput").value || sess.isoDate;
  if (newIsoDate > toLocalIsoDate(new Date())) {
    showToast("A data do treino não pode ser no futuro.", "warning");
    return;
  }
  const newDur = Math.max(1, parseInt(document.getElementById("editWorkoutDurationInput").value, 10) || sess.durationMin || 45);
  const newSets = Math.max(1, parseInt(document.getElementById("editWorkoutSetsInput").value, 10) || sess.setsDone || 10);
  const newVol = Math.max(0, parseInt(document.getElementById("editWorkoutVolumeInput").value, 10) || 0);

  sess.dayTitle = newTitle;
  sess.dayLabel = newTitle;
  sess.isoDate = newIsoDate;
  // Só reescreve o tempo se o usuário mudou os minutos (senão preserva os segundos medidos)
  if (newDur !== sess.durationMin) {
    sess.durationSeconds = newDur * 60;
    sess.durationMin = newDur;
    sess.durationDisplay = formatDuration(sess.durationSeconds);
    sess.durationEstimated = false;
  }
  sess.setsDone = newSets;
  sess.totalVolume = newVol;

  const parts = newIsoDate.split("-").map(Number);
  if (parts.length === 3) {
    const dObj = new Date(parts[0], parts[1] - 1, parts[2]);
    sess.weekdayName = WEEKDAYS_FULL_PT[dObj.getDay()];
    sess.weekdayShort = WEEKDAYS_SHORT_PT[dObj.getDay()];
    sess.shortMonthDay = dObj.toLocaleDateString("pt-BR", { month: "short", day: "2-digit" });
  }

  // Mantém a lista da mais recente para a mais antiga: "último treino" e a agenda dependem disso
  appState.completedWorkouts.sort((a, b) =>
    (b.isoDate || "").localeCompare(a.isoDate || "") || (b.timestamp || 0) - (a.timestamp || 0)
  );

  saveState();
  closeEditWorkoutModal();
  renderActiveWorkout();
  renderHistoryTab();
  showToast("Registro de treino atualizado com sucesso!", "success");
}

export function confirmDeleteWorkoutSession(sessionId) {
  openCustomDialog(
    "Excluir Registro de Treino",
    "Deseja remover este treino do histórico? O contador de sessões da ficha também será ajustado automaticamente.",
    () => {
      const list = appState.completedWorkouts || [];
      const target = list.find(w => w.id === sessionId);
      const wasLatest = list.length > 0 && list[0].id === sessionId;
      appState.completedWorkouts = (appState.completedWorkouts || []).filter(w => w.id !== sessionId);
      // Lápide: sem ela a união com a nuvem/outro aparelho traria o treino de volta
      appState.deletedWorkoutIds = [...(appState.deletedWorkoutIds || []), sessionId].slice(-300);
      if (target && target.planId && appState.planProgress && appState.planProgress[target.planId]) {
        const nextCount = Math.max(
          0,
          (appState.planProgress[target.planId].completedSessions || 1) - 1
        );
        appState.planProgress[target.planId].completedSessions = nextCount;
        if (nextCount < getProgressionRule(target.planId).requiredSessions) {
          appState.planProgress[target.planId].completedAt = null;
        }
      }
      // Apagou o treino mais recente da ficha ativa: volta o ponteiro para esse dia, senão a agenda pularia um treino
      if (target && wasLatest && target.planId === appState.activePlanId && target.dayId) {
        const plan = WORKOUT_MODULES.find(m => m.id === target.planId);
        if (plan && plan.days.some(d => d.id === target.dayId)) {
          appState.activeDayId = target.dayId;
        }
      }
      saveState();
      renderActiveWorkout();
      renderModulesTab();
      renderHistoryTab();
      showToast("Treino removido do histórico.", "info");
    }
  );
}
