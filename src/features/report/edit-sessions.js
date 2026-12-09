/**
 * Edição e exclusão de treinos passados
 */

import { appState } from "../../core/state.js";
import { saveState } from "../../core/storage.js";
import { openCustomDialog, showToast } from "../../core/ui.js";
import { WEEKDAYS_FULL_PT, WEEKDAYS_SHORT_PT, toLocalIsoDate } from "../../core/utils.js";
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
  const newDur = Math.max(1, parseInt(document.getElementById("editWorkoutDurationInput").value, 10) || sess.durationMin || 45);
  const newSets = Math.max(1, parseInt(document.getElementById("editWorkoutSetsInput").value, 10) || sess.setsDone || 10);
  const newVol = Math.max(0, parseInt(document.getElementById("editWorkoutVolumeInput").value, 10) || 0);

  sess.dayTitle = newTitle;
  sess.dayLabel = newTitle;
  sess.isoDate = newIsoDate;
  sess.durationMin = newDur;
  sess.durationDisplay = `${newDur}:00`;
  sess.setsDone = newSets;
  sess.totalVolume = newVol;

  const parts = newIsoDate.split("-").map(Number);
  if (parts.length === 3) {
    const dObj = new Date(parts[0], parts[1] - 1, parts[2]);
    sess.weekdayName = WEEKDAYS_FULL_PT[dObj.getDay()];
    sess.weekdayShort = WEEKDAYS_SHORT_PT[dObj.getDay()];
    sess.shortMonthDay = dObj.toLocaleDateString("pt-BR", { month: "short", day: "2-digit" });
  }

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
      const target = (appState.completedWorkouts || []).find(w => w.id === sessionId);
      appState.completedWorkouts = (appState.completedWorkouts || []).filter(w => w.id !== sessionId);
      if (target && target.planId && appState.planProgress && appState.planProgress[target.planId]) {
        appState.planProgress[target.planId].completedSessions = Math.max(
          0,
          (appState.planProgress[target.planId].completedSessions || 1) - 1
        );
      }
      saveState();
      renderActiveWorkout();
      renderModulesTab();
      renderHistoryTab();
      showToast("Treino removido do histórico.", "info");
    }
  );
}
