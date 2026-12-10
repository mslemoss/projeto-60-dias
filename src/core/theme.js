/**
 * Motor de aparência e tema personalizável.
 *
 * As cores do app são variáveis CSS (canais RGB, ex.: --c-accent: 71 114 255) usadas
 * pelo Tailwind (ver tailwind.config.js). Este módulo só recalcula essas variáveis a
 * partir do tema salvo do usuário; os padrões ficam em src/styles/main.css (:root).
 */

import { parseChannels, readableOn } from "./color.js";
import { appState } from "./state.js";
import { saveState } from "./storage.js";
import { showToast } from "./ui.js";

const THEME_VERSION = 2;

// =========================================================================
// MOTOR DE APARÊNCIA & ESTILO PERSONALIZÁVEL (SALVO POR USUÁRIO NA PLANILHA)
// =========================================================================
function getDefaultUserTheme() {
  return {
    v: THEME_VERSION,
    accentColor: "#4772FF",
    secondaryColor: "#A78BFA",
    bgStyle: "dark",
    cardStyle: "auto",
    radiusStyle: "rounded",
    fontScale: "normal"
  };
}

/** O visual padrão antigo (verde) era gravado no estado de quem abriu o app: migra para o novo. */
function isLegacyDefaultTheme(t) {
  return (
    !t.v &&
    String(t.accentColor || "").toUpperCase() === "#10B981" &&
    String(t.secondaryColor || "").toUpperCase() === "#06B6D4" &&
    (t.bgStyle || "dark") === "dark" &&
    (t.cardStyle || "auto") === "auto" &&
    (t.radiusStyle || "rounded") === "rounded"
  );
}

export function applyThemePreset(presetKey) {
  const presets = {
    premium_blue: { accentColor: "#4772FF", secondaryColor: "#A78BFA", bgStyle: "dark", cardStyle: "auto", radiusStyle: "rounded" },
    // chave antiga mantida: botões/estados salvos continuam funcionando (agora é o "Verde Clássico")
    classic_dark: { accentColor: "#10B981", secondaryColor: "#06B6D4", bgStyle: "dark", cardStyle: "auto", radiusStyle: "rounded" },
    clean_light:  { accentColor: "#2563EB", secondaryColor: "#0EA5E9", bgStyle: "light", cardStyle: "white", radiusStyle: "rounded" },
    pink_light:   { accentColor: "#EC4899", secondaryColor: "#8B5CF6", bgStyle: "light", cardStyle: "white", radiusStyle: "pill" },
    amoled_blue:  { accentColor: "#3B82F6", secondaryColor: "#06B6D4", bgStyle: "amoled", cardStyle: "black", radiusStyle: "rounded" }
  };
  const p = presets[presetKey];
  if (!p) return;
  appState.userTheme = { ...getDefaultUserTheme(), ...(appState.userTheme || {}), ...p, v: THEME_VERSION };
  applyUserTheme();
  saveState();
  showToast("Tema aplicado e salvo na sua conta!", "success");
}

/** "#4772FF" -> "71 114 255" (formato dos canais usados em rgb(var(--c-x) / alpha)). */
function hexToChannels(hex, fallback) {
  const m = /^#?([0-9a-f]{6})$/i.exec(String(hex || "").trim());
  if (!m) return fallback;
  const n = parseInt(m[1], 16);
  return `${(n >> 16) & 255} ${(n >> 8) & 255} ${n & 255}`;
}

/** Escurece um canal RGB (usado no hover/gradiente do botão principal). */
function darkenChannels(channels, factor = 0.8) {
  return channels
    .split(" ")
    .map((c) => Math.round(Number(c) * factor))
    .join(" ");
}

/** Cor para TEXTO sobre o card do tema: a de destaque, ajustada até ter contraste AA (4.5:1). */
function textChannels(colorChannels, cardChannels) {
  return readableOn(parseChannels(colorChannels), parseChannels(cardChannels)).join(" ");
}

export function applyUserTheme() {
  if (!appState.userTheme) appState.userTheme = getDefaultUserTheme();
  if (isLegacyDefaultTheme(appState.userTheme)) appState.userTheme = getDefaultUserTheme();
  const t = { ...getDefaultUserTheme(), ...appState.userTheme };
  let styleEl = document.getElementById("dynamicUserThemeStyles");
  if (!styleEl) {
    styleEl = document.createElement("style");
    styleEl.id = "dynamicUserThemeStyles";
  }
  if (document.body && styleEl.parentNode !== document.body) {
    document.body.appendChild(styleEl);
  }

  const accent = hexToChannels(t.accentColor, "71 114 255");
  const secondary = hexToChannels(t.secondaryColor, "167 139 250");

  // Superfícies (canais RGB) - padrão: grafite azulado, igual ao :root de main.css
  let bgMain = "10 14 22";
  let bgCard = "17 23 35";
  let bgCardHover = "24 32 49";
  let bgInput = "12 17 27";
  let borderCol = "34 43 62";
  let isLightSurface = false;

  if (t.bgStyle === "amoled") {
    bgMain = "0 0 0"; bgCard = "10 13 19"; bgCardHover = "18 22 31"; bgInput = "5 7 11"; borderCol = "31 39 55";
  } else if (t.bgStyle === "slate") {
    bgMain = "17 24 39"; bgCard = "31 41 55"; bgCardHover = "42 54 71"; bgInput = "15 23 42"; borderCol = "55 65 81";
  } else if (t.bgStyle === "light") {
    bgMain = "241 245 249"; bgCard = "255 255 255"; bgCardHover = "241 245 249"; bgInput = "248 250 252"; borderCol = "203 213 225"; isLightSurface = true;
  } else if (t.bgStyle === "cream") {
    bgMain = "250 247 242"; bgCard = "255 255 255"; bgCardHover = "243 239 232"; bgInput = "243 239 232"; borderCol = "226 217 200"; isLightSurface = true;
  }

  if (t.cardStyle === "white") {
    bgCard = "255 255 255"; bgCardHover = "241 245 249"; bgInput = "241 245 249"; borderCol = "203 213 225"; isLightSurface = true;
  } else if (t.cardStyle === "soft_gray") {
    bgCard = "226 232 240"; bgCardHover = "203 213 225"; bgInput = "248 250 252"; borderCol = "203 213 225"; isLightSurface = true;
  } else if (t.cardStyle === "navy") {
    bgCard = "17 23 35"; bgCardHover = "24 32 49"; bgInput = "12 17 27"; borderCol = "34 43 62"; isLightSurface = false;
  } else if (t.cardStyle === "charcoal") {
    bgCard = "31 41 55"; bgCardHover = "42 54 71"; bgInput = "17 24 39"; borderCol = "55 65 81"; isLightSurface = false;
  } else if (t.cardStyle === "black") {
    bgCard = "11 13 18"; bgCardHover = "20 24 32"; bgInput = "5 6 8"; borderCol = "31 41 55"; isLightSurface = false;
  }

  const radiusCard = t.radiusStyle === "pill" ? "1.65rem" : t.radiusStyle === "sharp" ? "0.45rem" : "1.125rem";
  const radiusBtn = t.radiusStyle === "pill" ? "1.15rem" : t.radiusStyle === "sharp" ? "0.35rem" : "0.8rem";
  const fontScaleCss = t.fontScale === "large" ? "html { font-size: 17.5px !important; }" : "";

  const pageIsLight = (t.bgStyle === "light" || t.bgStyle === "cream");

  const lightPageCss = pageIsLight ? `
    body, header, nav { color: #0F172A !important; }
    header h1, header p { color: #0F172A !important; }
  ` : "";

  // Superfícies claras: o app foi escrito para fundo escuro (text-white etc.), então
  // os textos e campos são invertidos aqui.
  const lightSurfaceCss = isLightSurface ? `
    .bg-bgCard, [class*="bg-bgCard"] {
      background-image: none !important;
      color: #0F172A !important;
      box-shadow: 0 2px 10px rgba(15, 23, 42, 0.06) !important;
    }
    .bg-bgInput, [class*="bg-bgInput"], .bg-bgMain, [class*="bg-bgMain"] { color: #0F172A !important; }
    .bg-slate-800, .bg-slate-900, .bg-slate-950 {
      background-color: #E2E8F0 !important;
      color: #0F172A !important;
    }
    .text-white, .text-slate-100, .text-slate-200 { color: #0F172A !important; }
    .text-slate-300, .text-slate-400, .text-slate-500 { color: #475569 !important; }
    input, select, textarea { color: #0F172A !important; }
    .bg-accent, .bg-accent *, .bg-success, .bg-success *, .bg-accent2, .bg-accent2 * { color: #FFFFFF !important; }
  ` : "";

  styleEl.textContent = `
    :root {
      --c-bg: ${bgMain};
      --c-card: ${bgCard};
      --c-card-hover: ${bgCardHover};
      --c-input: ${bgInput};
      --c-border: ${borderCol};
      --c-accent: ${accent};
      --c-accent-dark: ${darkenChannels(accent, 0.78)};
      --c-accent2: ${secondary};
      --c-accent-fg: ${textChannels(accent, bgCard)};
      --c-accent2-fg: ${textChannels(secondary, bgCard)};
      --r-card: ${radiusCard};
      --r-btn: ${radiusBtn};
      --page-glow: ${pageIsLight ? "0" : "1"};
    }
    ${fontScaleCss}
    ${lightPageCss}
    ${lightSurfaceCss}
    /* Bordas arredondadas (conforme o estilo escolhido) */
    .rounded-2xl, .rounded-3xl { border-radius: var(--r-card) !important; }
    .rounded-xl { border-radius: var(--r-btn) !important; }
  `;

  const hex = (v, d) => (/^#[0-9a-f]{6}$/i.test(v || "") ? v : d);
  const picker = document.getElementById("themeCustomColorPicker");
  const secPicker = document.getElementById("themeSecondaryColorPicker");
  const bgSel = document.getElementById("themeBgStyleSelect");
  const cardSel = document.getElementById("themeCardStyleSelect");
  const radSel = document.getElementById("themeRadiusStyleSelect");
  const fnNorm = document.getElementById("themeFontNormalBtn");
  const fnLarge = document.getElementById("themeFontLargeBtn");
  if (picker) picker.value = hex(t.accentColor, "#4772FF");
  if (secPicker) secPicker.value = hex(t.secondaryColor, "#A78BFA");
  if (bgSel) bgSel.value = t.bgStyle;
  if (cardSel) cardSel.value = t.cardStyle || "auto";
  if (radSel) radSel.value = t.radiusStyle;
  if (fnNorm && fnLarge) {
    const on = "py-2 rounded-xl border border-accent bg-accent/15 text-accentFg text-[11px] font-bold";
    const off = "py-2 rounded-xl border border-borderSubtle bg-bgMain text-slate-300 text-[11px] font-bold";
    fnLarge.className = t.fontScale === "large" ? on : off;
    fnNorm.className = t.fontScale === "large" ? off : on;
  }
}

function setUserThemeAccent(hexColor) {
  if (!appState.userTheme) appState.userTheme = getDefaultUserTheme();
  appState.userTheme.accentColor = hexColor;
  appState.userTheme.v = THEME_VERSION;
  applyUserTheme();
  saveState();
  showToast("Cor do aplicativo atualizada e salva!", "success");
}

export function setUserThemeOption(key, value) {
  if (!appState.userTheme) appState.userTheme = getDefaultUserTheme();
  appState.userTheme[key] = value;
  appState.userTheme.v = THEME_VERSION;
  applyUserTheme();
  saveState();
  showToast("Estilo salvo na sua conta!", "success");
}

export function resetUserThemeDefaults() {
  appState.userTheme = getDefaultUserTheme();
  applyUserTheme();
  saveState();
  showToast("Visual padrão restaurado!", "info");
}
