/**
 * Backup (exportar/importar) e limpeza de dados
 */

import { STORAGE_KEY, appState, setAppState } from "../../core/state.js";
import { ACCOUNT_FIELDS, stripAccountFields } from "../../core/merge-state.js";
import { saveState } from "../../core/storage.js";
import { openCustomDialog, showToast } from "../../core/ui.js";
import { sanitizeExternalUrl } from "../../core/utils.js";
import { renderCatalog } from "../catalog.js";
import { renderModulesTab } from "../modules-tab.js";
import { renderHistoryTab } from "./report-tab.js";
import { openOnboardingWizard } from "../wizard.js";
import { renderActiveWorkout } from "../workout/active-workout.js";

// O backup guarda só dados de treino. Sem e-mail/chave da conta: o arquivo pode ser compartilhado,
// e importar um backup nunca deve trocar a conta ligada a este aparelho.
const MAX_BACKUP_FILE_BYTES = 2 * 1024 * 1024;
const ALLOWED_BACKUP_FIELDS = new Set([
  "onboardingDone",
  "levelLocked",
  "userName",
  "genderProfile",
  "userWeight",
  "userHeight",
  "userGoal",
  "weightTimeline",
  "focusMode",
  "collapsedSlots",
  "activePlanId",
  "activeDayId",
  "planProgress",
  "soundEnabled",
  "substitutions",
  "substitutionPreferences",
  "customVideos",
  "activeSessionLogs",
  "exerciseHistory",
  "exerciseLoadHistory",
  "completedWorkouts",
  "deletedWorkoutIds",
  "deletedWeightIds",
  "trainingWeekdaysByLevel",
  "userTheme",
  "workoutSessionStartTime",
  "reviewTodayAnyway"
]);

const isPlainObj = v => Boolean(v && typeof v === "object" && !Array.isArray(v));

export function sanitizeImportedBackup(parsed) {
  if (!isPlainObj(parsed)) throw new Error("JSON inválido");
  const mustBeArray = ["completedWorkouts", "weightTimeline"];
  const mustBeObject = ["planProgress", "exerciseHistory", "exerciseLoadHistory", "activeSessionLogs"];
  const looksLikeBackup =
    ("completedWorkouts" in parsed || "planProgress" in parsed || "exerciseHistory" in parsed) &&
    mustBeArray.every(k => !(k in parsed) || Array.isArray(parsed[k])) &&
    mustBeObject.every(k => !(k in parsed) || isPlainObj(parsed[k]));
  if (!looksLikeBackup) throw new Error("Formato de backup inválido");

  const stripped = stripAccountFields(parsed);
  const out = {};
  Object.keys(stripped).forEach(k => {
    if (!ALLOWED_BACKUP_FIELDS.has(k) || ACCOUNT_FIELDS.includes(k)) return;
    const val = stripped[k];
    if (k === "completedWorkouts") {
      out[k] = val.filter(isPlainObj);
    } else if (k === "weightTimeline") {
      out[k] = val.filter(e => isPlainObj(e) && Number.isFinite(Number(e.weight)) && Number(e.weight) > 0);
    } else if (k === "customVideos") {
      if (!isPlainObj(val)) return;
      const cleanVideos = {};
      Object.entries(val).forEach(([exName, url]) => {
        const safe = sanitizeExternalUrl(url);
        if (safe) cleanVideos[exName] = safe;
      });
      out[k] = cleanVideos;
    } else if (k === "deletedWorkoutIds" || k === "deletedWeightIds") {
      if (!Array.isArray(val)) return;
      out[k] = val.map(String).slice(-300);
    } else if (k === "trainingWeekdaysByLevel") {
      if (!isPlainObj(val)) return;
      const cleanDays = {};
      Object.entries(val).forEach(([lvl, days]) => {
        if (Array.isArray(days)) {
          cleanDays[lvl] = days.map(Number).filter(d => Number.isInteger(d) && d >= 0 && d <= 6);
        }
      });
      out[k] = cleanDays;
    } else if (k === "userTheme") {
      if (!isPlainObj(val)) return;
      const cleanTheme = {};
      Object.entries(val).forEach(([tk, tv]) => {
        if (typeof tv === "string" && tv.length <= 40) cleanTheme[tk] = tv;
      });
      out[k] = cleanTheme;
    } else if (k === "substitutions" || k === "substitutionPreferences" || k === "collapsedSlots") {
      if (isPlainObj(val)) out[k] = val;
    } else if (k === "planProgress" || k === "exerciseHistory" || k === "exerciseLoadHistory" || k === "activeSessionLogs") {
      if (isPlainObj(val)) out[k] = val;
    } else {
      out[k] = val;
    }
  });
  return out;
}

export function exportBackupJSON() {
  const dataStr = JSON.stringify(stripAccountFields(appState), null, 2);
  const blob = new Blob([dataStr], { type: "application/json" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  const dateTag = new Date().toISOString().slice(0, 10);
  a.href = url;
  a.download = `backup_projeto_60_dias_${dateTag}.json`;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
  showToast("Arquivo de Backup (.JSON) baixado com sucesso!", "success");
}

// Copiar JSON para área de transferência (compatível com iFrame)
function copyBackupToClipboard() {
  const dataStr = JSON.stringify(stripAccountFields(appState));
  const tempArea = document.createElement("textarea");
  tempArea.value = dataStr;
  document.body.appendChild(tempArea);
  tempArea.select();
  try {
    document.execCommand("copy");
    showToast("Código de Backup JSON copiado para a área de transferência!", "success");
  } catch (e) {
    showToast("Não foi possível copiar automaticamente. Use o botão Baixar Backup.", "warning");
  }
  document.body.removeChild(tempArea);
}

// Importar de arquivo .JSON
export function importBackupFromFile(event) {
  const file = event.target.files[0];
  if (!file) return;
  if (file.size > MAX_BACKUP_FILE_BYTES) {
    showToast("Arquivo de backup muito grande (limite de 2 MB).", "warning");
    event.target.value = "";
    return;
  }
  const reader = new FileReader();
  reader.onload = function (e) {
    applyImportedJSON(e.target.result);
  };
  reader.onerror = function () {
    showToast("Erro ao ler o arquivo selecionado.", "warning");
  };
  reader.readAsText(file);
  event.target.value = "";
}

// Importar de texto colado
export function importBackupFromText() {
  const raw = document.getElementById("pasteJsonTextarea").value.trim();
  if (!raw) {
    showToast("Cole o código JSON antes de restaurar.", "warning");
    return;
  }
  applyImportedJSON(raw);
}

function applyImportedJSON(rawJsonString) {
  try {
    const parsed = JSON.parse(rawJsonString);
    const imported = sanitizeImportedBackup(parsed);
    delete imported.updatedAtTimestamp; // o saveState abaixo grava o carimbo de agora: o backup passa a ser a edição mais recente
    setAppState({
      ...appState,
      ...imported
    });
    saveState();
    renderActiveWorkout();
    renderModulesTab();
    renderCatalog();
    renderHistoryTab();
    showToast("Backup restaurado com sucesso!", "success");
  } catch (err) {
    showToast("Erro ao ler o arquivo JSON. Verifique se o backup é válido.", "warning");
  }
}

export function confirmClearAllData() {
  openCustomDialog(
    "Apagar Todos os Dados",
    "Tem certeza que deseja zerar todo o seu histórico de treinos, cargas e substituições? Faça um backup antes se desejar.",
    () => {
      localStorage.removeItem(STORAGE_KEY);
      location.reload();
    }
  );
}

export function confirmReconfigureProgressionTrack() {
  openCustomDialog(
    "Destrancar Escolha de Nível Inicial",
    "Deseja abrir o assistente para redefinir seu nível inicial? Seus recordes de carga (kg) e histórico de treinos continuarão salvos.",
    () => {
      appState.levelLocked = false;
      saveState();
      openOnboardingWizard(1);
    }
  );
}
