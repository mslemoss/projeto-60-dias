/**
 * Persistência: carregar/salvar estado no localStorage
 */

import { ensurePlanProgressIntegrity } from "./profile.js";
import { STORAGE_KEY, appState, setAppState } from "./state.js";
import { applyUserTheme } from "./theme.js";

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
  try {
    appState.updatedAtTimestamp = Date.now();
    localStorage.setItem(STORAGE_KEY, JSON.stringify(appState));
    if (!skipCloudPush && typeof window.syncStateToCloud === "function") {
      window.syncStateToCloud(appState);
    }
  } catch (err) {
    console.error("Erro ao salvar LocalStorage:", err);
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
  }
}
