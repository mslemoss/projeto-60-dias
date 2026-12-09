/**
 * Suporte PWA: service worker e prompt de instalação
 */

import { showToast } from "../core/ui.js";

// =========================================================================
// SUPORTE PWA NATIVO (MANIFEST + SERVICE WORKER + PROMPT DE INSTALAÇÃO)
// =========================================================================
let deferredPwaPrompt = null;

window.addEventListener("beforeinstallprompt", e => {
  e.preventDefault();
  deferredPwaPrompt = e;
  const box = document.getElementById("pwaNativePromptBox");
  if (box) box.classList.remove("hidden");
});

window.openPwaInstallModal = function () {
  const box = document.getElementById("pwaNativePromptBox");
  if (box) {
    if (deferredPwaPrompt) box.classList.remove("hidden");
    else box.classList.add("hidden");
  }
  document.getElementById("pwaInstallModal").classList.remove("hidden");
};

window.closePwaInstallModal = function () {
  document.getElementById("pwaInstallModal").classList.add("hidden");
};

window.triggerNativePwaInstall = async function () {
  if (!deferredPwaPrompt) {
    showToast("Use o menu do navegador (⋮) > Instalar aplicativo.", "info");
    return;
  }
  deferredPwaPrompt.prompt();
  const choice = await deferredPwaPrompt.userChoice;
  if (choice && choice.outcome === "accepted") {
    showToast("Aplicativo instalado na tela inicial com sucesso!", "success");
    closePwaInstallModal();
  }
  deferredPwaPrompt = null;
};

export function registerPwaServiceWorker() {
  try {
    if (import.meta.env.PROD && "serviceWorker" in navigator && (window.location.protocol === "https:" || window.location.hostname === "localhost")) {
      const swFile = "sw.js";
      navigator.serviceWorker.register(swFile).catch(() => {});
    }
  } catch (e) {}
}
