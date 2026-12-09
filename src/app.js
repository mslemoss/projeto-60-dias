/**
 * Inicialização do aplicativo (carrega por último)
 */

import { updateSoundUI } from "./core/audio.js";
import { appState } from "./core/state.js";
import { loadState } from "./core/storage.js";
import { renderCatalog } from "./features/catalog.js";
import { initCloudFirebase } from "./features/cloud-sync.js";
import { renderModulesTab } from "./features/modules-tab.js";
import { registerPwaServiceWorker } from "./features/pwa.js";
import { renderHistoryTab } from "./features/report/report-tab.js";
import { openOnboardingWizard } from "./features/wizard.js";
import { renderActiveWorkout } from "./features/workout/active-workout.js";

/*************************************************************************
 * 17. INICIALIZAÇÃO DO APLICATIVO
 *************************************************************************/
window.onload = function () {
  registerPwaServiceWorker();
  loadState();
  updateSoundUI();
  initCloudFirebase();
  renderActiveWorkout();
  renderModulesTab();
  renderCatalog();
  renderHistoryTab();

  // Se ainda não estiver logado ou não tiver concluído o cadastro único na planilha, abre na tela de Login (Passo 0)
  if (!appState.onboardingDone || !appState.cloudAccountEmail) {
    openOnboardingWizard(0);
  }
};
