/**
 * Persistência: carregar/salvar estado no localStorage
 */

import { ensurePlanProgressIntegrity } from "./profile.js";
import { STORAGE_KEY, appState, setAppState } from "./state.js";
import { applyUserTheme } from "./theme.js";
import { showToast } from "./ui.js";

let cloudSyncHandler = null;
let lastStorageErrorToastAt = 0;

export function registerCloudSyncHandler(fn) {
  cloudSyncHandler = typeof fn === "function" ? fn : null;
}

function notifyStorageError(message) {
  if (Date.now() - lastStorageErrorToastAt > 30000) {
    lastStorageErrorToastAt = Date.now();
    showToast(message, "warning");
  }
}

// Carregar estado do LocalStorage
export function loadState() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      delete parsed.gasWebAppUrl; // legado: a URL vem do build (VITE_GAS_URL), não do estado
      setAppState({ ...appState, ...parsed });
    }
    ensurePlanProgressIntegrity();
    if (typeof applyUserTheme === 'function') applyUserTheme();
  } catch (err) {
    console.error("Erro ao carregar LocalStorage:", err);
  }
}

// Salvar estado no LocalStorage e disparar salvamento em Nuvem (quando autenticado)
export function saveState(skipCloudPush = false) {
  appState.updatedAtTimestamp = Date.now();
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(appState));
  } catch (err) {
    console.error("Erro ao salvar LocalStorage:", err);
    notifyStorageError(
      skipCloudPush
        ? "Armazenamento local cheio! Faça um backup ou libere espaço no navegador."
        : "Armazenamento local cheio! Tentando salvar seus dados direto na nuvem."
    );
  }
  if (!skipCloudPush && cloudSyncHandler) {
    cloudSyncHandler(appState);
  }
}

/**
 * Grava só no aparelho, SEM atualizar o carimbo de data e SEM enviar à nuvem.
 * Use para persistir o que não é uma edição do usuário (ex.: logs inicializados ao
 * renderizar, estado recém-baixado da nuvem). Só edições reais devem usar saveState,
 * senão um aparelho com dados antigos "parece" mais novo que a nuvem e a sobrescreve.
 */
export function persistLocal() {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(appState));
  } catch (err) {
    console.error("Erro ao salvar LocalStorage:", err);
    notifyStorageError("Armazenamento local cheio! Não foi possível salvar o estado neste aparelho.");
  }
}
