/**
 * Navegação entre abas, diálogo de confirmação e toasts
 */

import { escapeHtml } from "./utils.js";
import { renderHiitSection } from "../features/hiit.js";
import { renderHistoryTab } from "../features/report/report-tab.js";
import { renderActiveWorkout } from "../features/workout/active-workout.js";

/*************************************************************************
 * 14. NAVEGAÇÃO ENTRE ABAS (TREINO | RELATÓRIO), DIALOG E TOASTS
 *************************************************************************/
export function switchTab(tabId) {
  const targetTab = (tabId === "modules" || tabId === "catalog") ? "workout" : tabId;
  const tabs = ["workout", "hiit", "history"];
  tabs.forEach(t => {
    const sec = document.getElementById(`tab-${t}`);
    const navBtn = document.getElementById(`nav-${t}`);
    if (!sec || !navBtn) return;
    navBtn.setAttribute("aria-current", t === targetTab ? "page" : "false");
    if (t === targetTab) {
      sec.classList.remove("hidden");
      navBtn.className = t === "history"
        ? "nav-btn flex flex-col items-center justify-center gap-0.5 py-2 rounded-xl font-semibold transition text-accentFg bg-accent/15 ring-1 ring-accent/30"
        : t === "hiit"
        ? "nav-btn flex flex-col items-center justify-center gap-0.5 py-2 rounded-xl font-semibold transition text-warning bg-warning/15 ring-1 ring-warning/30"
        : "nav-btn flex flex-col items-center justify-center gap-0.5 py-2 rounded-xl font-semibold transition text-accentFg bg-accent/15 ring-1 ring-accent/30";
    } else {
      sec.classList.add("hidden");
      navBtn.className = "nav-btn flex flex-col items-center justify-center gap-0.5 py-2 rounded-xl text-slate-400 hover:text-slate-200 hover:bg-white/5 font-medium transition";
    }
  });

  const headerSelectors = document.getElementById("headerWorkoutSelectors");
  if (targetTab === "workout") {
    headerSelectors.classList.remove("hidden");
    renderActiveWorkout();
  } else {
    headerSelectors.classList.add("hidden");
  }

  if (targetTab === "hiit") renderHiitSection();
  if (targetTab === "history") renderHistoryTab();

  window.scrollTo({ top: 0, behavior: "smooth" });
}

// Modal de Diálogo Customizado (Substitui alert/confirm nativo)
export function openCustomDialog(title, message, onConfirmCallback) {
  document.getElementById("dialogTitle").textContent = title;
  document.getElementById("dialogMessage").textContent = message;
  const confirmBtn = document.getElementById("dialogConfirmBtn");
  confirmBtn.onclick = () => {
    closeCustomDialog();
    if (typeof onConfirmCallback === "function") onConfirmCallback();
  };
  document.getElementById("customDialogModal").classList.remove("hidden");
}

export function closeCustomDialog() {
  document.getElementById("customDialogModal").classList.add("hidden");
}

// Toast Notification
export function showToast(message, type = "success") {
  const container = document.getElementById("toastContainer");
  if (!container) return;
  const toast = document.createElement("div");
  const colors = {
    success: "bg-bgCard border-success text-white",
    info: "bg-bgCard border-accent2 text-white",
    warning: "bg-bgCard border-warning text-white"
  };
  const icons = {
    success: "ph-fill ph-check-circle text-success",
    info: "ph-fill ph-info text-accent2Fg",
    warning: "ph-fill ph-warning text-warning"
  };

  toast.className = `pointer-events-auto flex items-center gap-2.5 px-4 py-3 rounded-xl border-l-4 shadow-2xl text-xs sm:text-sm font-medium transition-all duration-300 ${colors[type] || colors.success}`;
  toast.innerHTML = `
    <i class="${icons[type] || icons.success} text-lg shrink-0"></i>
    <span>${escapeHtml(message)}</span>
  `;
  container.appendChild(toast);

  setTimeout(() => {
    toast.classList.add("opacity-0", "translate-x-5");
    setTimeout(() => toast.remove(), 300);
  }, 3200);
}
