/**
 * Backup (exportar/importar) e limpeza de dados
 */

import { STORAGE_KEY, appState, setAppState } from "../../core/state.js";
import { saveState } from "../../core/storage.js";
import { openCustomDialog, showToast } from "../../core/ui.js";
import { renderCatalog } from "../catalog.js";
import { renderModulesTab } from "../modules-tab.js";
import { renderHistoryTab } from "./report-tab.js";
import { openOnboardingWizard } from "../wizard.js";
import { renderActiveWorkout } from "../workout/active-workout.js";

// O backup guarda só dados de treino. Sem e-mail/chave da conta: o arquivo pode ser compartilhado,
// e importar um backup nunca deve trocar a conta ligada a este aparelho.
const ACCOUNT_FIELDS = ["cloudAccountEmail", "cloudAccountKey", "gasWebAppUrl"];

function stripAccountFields(state) {
  const copy = { ...state };
  ACCOUNT_FIELDS.forEach(k => delete copy[k]);
  return copy;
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
  const reader = new FileReader();
  reader.onload = function (e) {
    applyImportedJSON(e.target.result);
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
    if (!parsed || typeof parsed !== "object" || Array.isArray(parsed)) throw new Error("JSON inválido");
    // Confere o formato mínimo: sem isso um arquivo qualquer quebra as telas depois de importado
    const mustBeArray = ["completedWorkouts", "weightTimeline"];
    const mustBeObject = ["planProgress", "exerciseHistory", "exerciseLoadHistory", "activeSessionLogs"];
    const looksLikeBackup =
      ("completedWorkouts" in parsed || "planProgress" in parsed || "exerciseHistory" in parsed) &&
      mustBeArray.every(k => !(k in parsed) || Array.isArray(parsed[k])) &&
      mustBeObject.every(k => !(k in parsed) || (parsed[k] && typeof parsed[k] === "object" && !Array.isArray(parsed[k])));
    if (!looksLikeBackup) throw new Error("Formato de backup inválido");
    const imported = stripAccountFields(parsed);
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
