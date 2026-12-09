/**
 * Motor de aparência e tema personalizável
 */

import { appState } from "./state.js";
import { saveState } from "./storage.js";
import { showToast } from "./ui.js";

// =========================================================================
// MOTOR DE APARÊNCIA & ESTILO PERSONALIZÁVEL (SALVO POR USUÁRIO NA PLANILHA)
// =========================================================================
function getDefaultUserTheme() {
  return {
    accentColor: "#10B981",
    secondaryColor: "#06B6D4",
    bgStyle: "dark",
    cardStyle: "auto",
    radiusStyle: "rounded",
    fontScale: "normal"
  };
}

export function applyThemePreset(presetKey) {
  const presets = {
    classic_dark: { accentColor: "#10B981", secondaryColor: "#06B6D4", bgStyle: "dark", cardStyle: "auto", radiusStyle: "rounded" },
    clean_light:  { accentColor: "#2563EB", secondaryColor: "#0EA5E9", bgStyle: "light", cardStyle: "white", radiusStyle: "rounded" },
    pink_light:   { accentColor: "#EC4899", secondaryColor: "#8B5CF6", bgStyle: "light", cardStyle: "white", radiusStyle: "pill" },
    amoled_blue:  { accentColor: "#3B82F6", secondaryColor: "#06B6D4", bgStyle: "amoled", cardStyle: "black", radiusStyle: "rounded" }
  };
  const p = presets[presetKey];
  if (!p) return;
  appState.userTheme = { ...getDefaultUserTheme(), ...(appState.userTheme || {}), ...p };
  applyUserTheme();
  saveState();
  showToast("Tema aplicado e salvo na sua conta!", "success");
}

export function applyUserTheme() {
  if (!appState.userTheme) appState.userTheme = getDefaultUserTheme();
  const t = { ...getDefaultUserTheme(), ...appState.userTheme };
  let styleEl = document.getElementById("dynamicUserThemeStyles");
  if (!styleEl) {
    styleEl = document.createElement("style");
    styleEl.id = "dynamicUserThemeStyles";
  }
  if (document.body && styleEl.parentNode !== document.body) {
    document.body.appendChild(styleEl);
  }

  const accent = t.accentColor || "#10B981";
  const secondary = t.secondaryColor || "#06B6D4";

  let bgMain = "#0B0F17";
  let bgCard = "#151C28";
  let bgInput = "#0E131D";
  let borderCol = "#232F42";
  let isLightSurface = false;

  if (t.bgStyle === "amoled") {
    bgMain = "#000000"; bgCard = "#0D1117"; bgInput = "#06080C"; borderCol = "#1F2937";
  } else if (t.bgStyle === "slate") {
    bgMain = "#111827"; bgCard = "#1F2937"; bgInput = "#0F172A"; borderCol = "#374151";
  } else if (t.bgStyle === "light") {
    bgMain = "#F1F5F9"; bgCard = "#FFFFFF"; bgInput = "#F8FAFC"; borderCol = "#CBD5E1"; isLightSurface = true;
  } else if (t.bgStyle === "cream") {
    bgMain = "#FAF7F2"; bgCard = "#FFFFFF"; bgInput = "#F3EFE8"; borderCol = "#E2D9C8"; isLightSurface = true;
  }

  if (t.cardStyle === "white") {
    bgCard = "#FFFFFF"; bgInput = "#F1F5F9"; borderCol = "#CBD5E1"; isLightSurface = true;
  } else if (t.cardStyle === "soft_gray") {
    bgCard = "#E2E8F0"; bgInput = "#F8FAFC"; borderCol = "#CBD5E1"; isLightSurface = true;
  } else if (t.cardStyle === "navy") {
    bgCard = "#151C28"; bgInput = "#0E131D"; borderCol = "#232F42"; isLightSurface = false;
  } else if (t.cardStyle === "charcoal") {
    bgCard = "#1F2937"; bgInput = "#111827"; borderCol = "#374151"; isLightSurface = false;
  } else if (t.cardStyle === "black") {
    bgCard = "#0B0D12"; bgInput = "#050608"; borderCol = "#1F2937"; isLightSurface = false;
  }

  const radiusCard = t.radiusStyle === "pill" ? "1.65rem" : t.radiusStyle === "sharp" ? "0.45rem" : "1rem";
  const radiusBtn = t.radiusStyle === "pill" ? "1.15rem" : t.radiusStyle === "sharp" ? "0.35rem" : "0.75rem";
  const fontScaleCss = t.fontScale === "large" ? "html { font-size: 17.5px !important; }" : "";

  const pageIsLight = (t.bgStyle === "light" || t.bgStyle === "cream");

  const lightPageCss = pageIsLight ? `
    body, header, nav { background-color: ${bgMain} !important; color: #0F172A !important; }
    header h1, header p { color: #0F172A !important; }
  ` : "";

  const cardSurfaceCss = isLightSurface ? `
    .bg-bgCard, [class*="bg-bgCard"], [class*="bg-[#181B24]"] {
      background-color: ${bgCard} !important;
      background-image: none !important;
      border-color: ${borderCol} !important;
      color: #0F172A !important;
      box-shadow: 0 2px 10px rgba(15, 23, 42, 0.06) !important;
    }
    .bg-bgInput, [class*="bg-bgInput"], [class*="bg-[#202430]"], [class*="bg-[#252A38]"] {
      background-color: ${bgInput} !important;
      border-color: ${borderCol} !important;
      color: #0F172A !important;
    }
    .bg-bgMain, [class*="bg-bgMain"], [class*="bg-[#0B0F17]"] {
      background-color: ${bgMain} !important;
      border-color: ${borderCol} !important;
      color: #0F172A !important;
    }
    .bg-slate-800, .bg-slate-900, .bg-slate-950 {
      background-color: #E2E8F0 !important;
      color: #0F172A !important;
    }
    [class*="bg-emerald-950"] {
      background-color: ${accent}1F !important;
      border-color: ${accent}66 !important;
    }
    .text-white, .text-slate-100, .text-slate-200 { color: #0F172A !important; }
    .text-slate-300, .text-slate-400, .text-slate-500 { color: #475569 !important; }
    input, select, textarea {
      color: #0F172A !important;
      background-color: #FFFFFF !important;
      border-color: ${borderCol} !important;
    }
  ` : `
    .bg-bgCard, [class*="bg-bgCard"] {
      background-color: ${bgCard} !important;
      border-color: ${borderCol} !important;
    }
    .bg-bgInput, [class*="bg-bgInput"] {
      background-color: ${bgInput} !important;
      border-color: ${borderCol} !important;
    }
    .bg-bgMain, [class*="bg-bgMain"] {
      background-color: ${bgMain} !important;
    }
  `;

  styleEl.textContent = `
    ${fontScaleCss}
    body { background-color: ${bgMain} !important; }
    .border-borderSubtle { border-color: ${borderCol} !important; }
    ${lightPageCss}
    ${cardSurfaceCss}

    /* Cor Principal (substitui 100% do verde de realce em botões, badges, barra e textos) */
    .text-neonGreen, [class*="text-neonGreen"] { color: ${accent} !important; }
    .bg-neonGreen, .bg-neonGreenDark { background-color: ${accent} !important; color: #FFFFFF !important; }
    button.bg-neonGreen, a.bg-neonGreen { color: #FFFFFF !important; }
    .bg-neonGreen * { color: #FFFFFF !important; }
    [class*="bg-neonGreen/"] { background-color: ${accent}24 !important; }
    [class*="border-neonGreen"] { border-color: ${accent} !important; }
    .from-neonGreen.to-emerald-700, .from-neonGreen.to-emerald-400, .from-neonGreen.to-neonCyan {
      background-image: linear-gradient(135deg, ${accent}, ${secondary}) !important;
    }
    .bg-clip-text.from-neonGreen {
      background-image: linear-gradient(to right, ${accent}, ${secondary}) !important;
      -webkit-background-clip: text !important;
      color: transparent !important;
    }

    /* Cor Secundária (botões de Execução, Relatório e destaques Ciano) */
    .text-neonCyan, [class*="text-neonCyan"] { color: ${secondary} !important; }
    .bg-neonCyan { background-color: ${secondary} !important; color: #FFFFFF !important; }
    [class*="bg-neonCyan/"] { background-color: ${secondary}24 !important; }
    [class*="border-neonCyan"] { border-color: ${secondary} !important; }

    /* Bordas arredondadas */
    .rounded-2xl, .rounded-3xl { border-radius: ${radiusCard} !important; }
    .rounded-xl { border-radius: ${radiusBtn} !important; }
  `;

  const picker = document.getElementById("themeCustomColorPicker");
  const secPicker = document.getElementById("themeSecondaryColorPicker");
  const bgSel = document.getElementById("themeBgStyleSelect");
  const cardSel = document.getElementById("themeCardStyleSelect");
  const radSel = document.getElementById("themeRadiusStyleSelect");
  const fnNorm = document.getElementById("themeFontNormalBtn");
  const fnLarge = document.getElementById("themeFontLargeBtn");
  if (picker) picker.value = accent;
  if (secPicker) secPicker.value = secondary;
  if (bgSel) bgSel.value = t.bgStyle;
  if (cardSel) cardSel.value = t.cardStyle || "auto";
  if (radSel) radSel.value = t.radiusStyle;
  if (fnNorm && fnLarge) {
    if (t.fontScale === "large") {
      fnLarge.className = "py-2 rounded-xl border border-neonGreen bg-neonGreen/15 text-neonGreen text-[11px] font-bold";
      fnNorm.className = "py-2 rounded-xl border border-borderSubtle bg-bgMain text-slate-300 text-[11px] font-bold";
    } else {
      fnNorm.className = "py-2 rounded-xl border border-neonGreen bg-neonGreen/15 text-neonGreen text-[11px] font-bold";
      fnLarge.className = "py-2 rounded-xl border border-borderSubtle bg-bgMain text-slate-300 text-[11px] font-bold";
    }
  }
}

function setUserThemeAccent(hexColor) {
  if (!appState.userTheme) appState.userTheme = getDefaultUserTheme();
  appState.userTheme.accentColor = hexColor;
  applyUserTheme();
  saveState();
  showToast("Cor do aplicativo atualizada e salva!", "success");
}

export function setUserThemeOption(key, value) {
  if (!appState.userTheme) appState.userTheme = getDefaultUserTheme();
  appState.userTheme[key] = value;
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
