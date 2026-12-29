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

export function openPwaInstallModal() {
  const box = document.getElementById("pwaNativePromptBox");
  if (box) {
    if (deferredPwaPrompt) box.classList.remove("hidden");
    else box.classList.add("hidden");
  }
  document.getElementById("pwaInstallModal").classList.remove("hidden");
}

export function closePwaInstallModal() {
  document.getElementById("pwaInstallModal").classList.add("hidden");
}

export async function triggerNativePwaInstall() {
  if (!deferredPwaPrompt) {
    showToast("Use o menu do navegador (⋮) > Instalar aplicativo.", "info");
    return;
  }
  try {
    deferredPwaPrompt.prompt();
    const choice = await deferredPwaPrompt.userChoice;
    if (choice && choice.outcome === "accepted") {
      showToast("Aplicativo instalado na tela inicial com sucesso!", "success");
      closePwaInstallModal();
    }
  } catch (e) {
    showToast("Não foi possível abrir o prompt de instalação. Use o menu do navegador (⋮).", "info");
  } finally {
    deferredPwaPrompt = null;
  }
}

// Aviso "nova versão": o service worker novo assume sozinho, mas a página aberta continua com o código
// antigo até recarregar. Em vez de recarregar no meio de um treino, o app avisa e deixa o usuário escolher.
function showUpdateBanner() {
  if (document.getElementById("pwaUpdateBanner")) return;
  const banner = document.createElement("div");
  banner.id = "pwaUpdateBanner";
  banner.setAttribute("role", "status");
  banner.className =
    "fixed inset-x-3 bottom-24 z-[70] mx-auto max-w-md flex items-center gap-3 px-4 py-3 rounded-2xl bg-bgCard border border-accent/40 shadow-2xl";

  const icon = document.createElement("i");
  icon.className = "ph-fill ph-arrow-circle-up text-accentFg text-xl shrink-0";
  icon.setAttribute("aria-hidden", "true");

  const text = document.createElement("span");
  text.className = "text-xs sm:text-sm text-slate-200 flex-1";
  text.textContent = "Nova versão disponível.";

  const reload = document.createElement("button");
  reload.type = "button";
  reload.className = "px-3 py-1.5 rounded-lg bg-accent text-white text-xs font-bold shrink-0";
  reload.textContent = "Atualizar";
  reload.addEventListener("click", () => window.location.reload());

  const later = document.createElement("button");
  later.type = "button";
  later.className = "px-2 py-1.5 rounded-lg text-slate-400 hover:text-white text-xs font-semibold shrink-0";
  later.textContent = "Depois";
  later.addEventListener("click", () => banner.remove());

  banner.append(icon, text, reload, later);
  document.body.appendChild(banner);
}

let swRegistered = false;

export function registerPwaServiceWorker() {
  if (swRegistered) return;
  try {
    if (import.meta.env.PROD && "serviceWorker" in navigator && (window.location.protocol === "https:" || window.location.hostname === "localhost")) {
      swRegistered = true;
      const hadController = Boolean(navigator.serviceWorker.controller);
      navigator.serviceWorker.register("sw.js").then(registration => {
        // Procura versão nova ao voltar para o app e de hora em hora (PWA instalado pode ficar dias aberto)
        const check = () => registration.update().catch(() => {});
        document.addEventListener("visibilitychange", () => {
          if (document.visibilityState === "visible") check();
        });
        setInterval(check, 60 * 60 * 1000);
      }).catch(() => {});
      // Na 1ª instalação o controller aparece sem haver "versão antiga": só avisa quando já havia uma
      navigator.serviceWorker.addEventListener("controllerchange", () => {
        if (hadController) showUpdateBanner();
      });
    }
  } catch (e) {}
}
