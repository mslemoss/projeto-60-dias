/**
 * Modal de demonstração (animação 2D + vídeo + passo a passo)
 */

import { appState } from "../../core/state.js";
import { saveState } from "../../core/storage.js";
import { showToast } from "../../core/ui.js";
import { escapeHtml, normalizeStr, sanitizeExternalUrl } from "../../core/utils.js";
import { EXERCISES_50 } from "../../data/exercises.js";
import { OFFICIAL_BALESTRIN_VIDEOS } from "../../data/videos.js";
import { currentBioSpeed, setCurrentBioSpeed } from "./bio-svg.js";
import { buildBiomechanicsSVG, getBiomechanicsProfile } from "./biomechanics.js";

/*************************************************************************
 * 14B. LÓGICA DO MODAL DE DEMONSTRAÇÃO (ANIMAÇÃO 2D + VÍDEO YOUTUBE + PASSO A PASSO)
 *************************************************************************/
let activeDemoExercise = { name: "", muscle: "", equip: "", patternKey: "squat_lunge", videoUrl: "", bisetParts: [] };

export function extractYoutubeId(url) {
  if (!url) return null;
  const match = url.match(/(?:youtu\.be\/|youtube\.com\/(?:watch\?v=|embed\/|shorts\/))([a-zA-Z0-9_-]{11})/);
  return match ? match[1] : null;
}

export function resolveOfficialVideoUrl(cleanName) {
  if (!appState.customVideos) appState.customVideos = {};
  if (appState.customVideos[cleanName]) {
    const safeCustom = sanitizeExternalUrl(appState.customVideos[cleanName]);
    if (safeCustom) return { url: safeCustom, isCustom: true };
  }
  const normTarget = normalizeStr(cleanName);
  const exactKey = Object.keys(OFFICIAL_BALESTRIN_VIDEOS).find(
    k => normalizeStr(k) === normTarget
  );
  if (exactKey) return { url: OFFICIAL_BALESTRIN_VIDEOS[exactKey], isCustom: false };

  const sortedKeys = Object.keys(OFFICIAL_BALESTRIN_VIDEOS).sort((a, b) => b.length - a.length);
  const foundKey = sortedKeys.find(
    k => normTarget.includes(normalizeStr(k)) || normalizeStr(k).includes(normTarget)
  );
  return { url: foundKey ? OFFICIAL_BALESTRIN_VIDEOS[foundKey] : "", isCustom: false };
}

function applyDemoTargetExercise(targetName, muscleGroup, equipName) {
  const guide = getBiomechanicsProfile(targetName);
  const patternKey = guide.pattern;
  const muscleParts = String(guide.muscles || "").split(" • ");
  const profile = {
    patternLabel: guide.title,
    primary: muscleParts[0] || guide.muscles,
    secondary:
      muscleParts.slice(1).join(" • ").replace(/^(Sinergistas?|Estabilizador(?:es)?):\s*/i, "") ||
      "Músculos estabilizadores da região",
    setup: guide.setup,
    concentric: guide.concentric,
    eccentric: guide.eccentric,
    mistakes: guide.mistakes
  };

  const match50 = EXERCISES_50.find(e => normalizeStr(e.name) === normalizeStr(targetName));
  const customTip = match50 ? match50.tip : `Execute "${targetName}" mantendo controle total na fase excêntrica e máxima contração concêntrica.`;
  const vidRes = resolveOfficialVideoUrl(targetName);

  activeDemoExercise.name = targetName;
  activeDemoExercise.muscle = muscleGroup;
  activeDemoExercise.equip = equipName;
  activeDemoExercise.patternKey = patternKey;
  activeDemoExercise.videoUrl = vidRes.url;

  const sourceBadge = document.getElementById("demoVideoSourceBadge");
  if (sourceBadge) {
    sourceBadge.textContent = vidRes.isCustom
      ? "Vídeo Personalizado pelo Usuário • YouTube"
      : "Vídeo Verificado do Exercício • YouTube";
  }

  const editorBox = document.getElementById("customVideoEditorBox");
  const urlInput = document.getElementById("customVideoUrlInput");
  if (editorBox) editorBox.classList.add("hidden");
  if (urlInput) urlInput.value = vidRes.url || "";

  document.getElementById("demoModalBadgeMuscle").textContent = muscleGroup;
  document.getElementById("demoModalBadgeEquip").textContent = equipName;
  document.getElementById("demoModalBadgePattern").textContent = profile.patternLabel;

  document.getElementById("demoPrimaryMuscle").textContent = profile.primary;
  document.getElementById("demoSecondaryMuscle").textContent = profile.secondary;
  document.getElementById("demoGoldenTip").textContent = `"${guide.goldenTip || customTip}"`;

  document.getElementById("demoStepSetup").textContent = profile.setup;
  document.getElementById("demoStepConcentric").textContent = profile.concentric;
  document.getElementById("demoStepEccentric").textContent = profile.eccentric;
  document.getElementById("demoStepMistakes").textContent = profile.mistakes;
}

export function switchDemoBisetPart(idx) {
  const parts = activeDemoExercise.bisetParts || [];
  if (!parts[idx]) return;
  applyDemoTargetExercise(parts[idx], activeDemoExercise.muscle, activeDemoExercise.equip);
  document.getElementById("demoSvgContainer").innerHTML = buildBiomechanicsSVG(activeDemoExercise.patternKey, parts[idx]);
  const searchUrl = `https://www.youtube.com/results?search_query=${encodeURIComponent("como fazer " + parts[idx] + " execucao correta")}`;
  const safeDirect = sanitizeExternalUrl(activeDemoExercise.videoUrl) || searchUrl;
  document.getElementById("demoYoutubeSearchLink").href = searchUrl;
  document.getElementById("demoYoutubeDirectLink").href = safeDirect;
  const vidSec = document.getElementById("demoViewVideo");
  if (vidSec && !vidSec.classList.contains("hidden")) { switchDemoView("video"); }
  document.querySelectorAll(".demo-biset-btn").forEach((btn, i) => {
    if (i === idx) {
      btn.className = "demo-biset-btn flex-1 px-2.5 py-1.5 rounded-lg bg-accent text-white font-bold text-[11px] truncate transition";
    } else {
      btn.className = "demo-biset-btn flex-1 px-2.5 py-1.5 rounded-lg bg-bgMain text-slate-300 border border-borderSubtle font-semibold text-[11px] truncate hover:text-white transition";
    }
  });
}

export function openDemoModal(exerciseName, muscleGroup = "Costas", equipName = "Polia") {
  const cleanName = exerciseName.replace(/^\d+\s*-\s*/, "").trim();
  const bisetParts = cleanName.includes(" + ")
    ? cleanName.split(" + ").map(s => s.trim()).filter(Boolean)
    : [];
  activeDemoExercise.bisetParts = bisetParts;

  const bisetBox = document.getElementById("demoBisetSwitcher");
  if (bisetBox) {
    if (bisetParts.length > 1) {
      bisetBox.classList.remove("hidden");
      bisetBox.innerHTML = bisetParts.map((part, i) => `
        <button type="button" data-onclick="switchDemoBisetPart(${i})" class="${i === 0 ? "demo-biset-btn flex-1 px-2.5 py-1.5 rounded-lg bg-accent text-white font-bold text-[11px] truncate transition" : "demo-biset-btn flex-1 px-2.5 py-1.5 rounded-lg bg-bgMain text-slate-300 border border-borderSubtle font-semibold text-[11px] truncate hover:text-white transition"}">
          Bi-Set ${i + 1}: ${escapeHtml(part)}
        </button>
      `).join("");
    } else {
      bisetBox.classList.add("hidden");
      bisetBox.innerHTML = "";
    }
  }

  document.getElementById("demoModalTitle").textContent = cleanName;
  const initialTarget = bisetParts.length > 1 ? bisetParts[0] : cleanName;
  applyDemoTargetExercise(initialTarget, muscleGroup, equipName);

  // Renderiza o Simulador Biomecânico SVG
  const svgBox = document.getElementById("demoSvgContainer");
  svgBox.style.setProperty("--bio-duration", currentBioSpeed);
  svgBox.innerHTML = buildBiomechanicsSVG(activeDemoExercise.patternKey, activeDemoExercise.name);

  // Configura links do YouTube (Oficial Verificado + Busca Direta)
  const searchUrl = `https://www.youtube.com/results?search_query=${encodeURIComponent(
    "como fazer " + cleanName + " execucao correta"
  )}`;
  const safeDirect = sanitizeExternalUrl(activeDemoExercise.videoUrl) || searchUrl;
  document.getElementById("demoYoutubeSearchLink").href = searchUrl;
  document.getElementById("demoYoutubeDirectLink").href = safeDirect;

  // Inicia na aba Animação Biomecânica 2D por padrão
  switchDemoView("biomechanics");
  document.getElementById("demoModal").classList.remove("hidden");
}

export function toggleCustomVideoInput() {
  const box = document.getElementById("customVideoEditorBox");
  if (!box) return;
  box.classList.toggle("hidden");
}

export function saveCustomVideoForExercise() {
  const input = document.getElementById("customVideoUrlInput");
  if (!input || !activeDemoExercise.name) return;
  const safeUrl = sanitizeExternalUrl(input.value);
  if (!safeUrl) {
    showToast("Cole um link válido começando com https:// (ex: YouTube).", "warning");
    return;
  }
  if (!appState.customVideos) appState.customVideos = {};
  appState.customVideos[activeDemoExercise.name] = safeUrl;
  activeDemoExercise.videoUrl = safeUrl;
  saveState();

  document.getElementById("demoYoutubeDirectLink").href = safeUrl;
  document.getElementById("demoVideoSourceBadge").textContent = "Vídeo Personalizado pelo Usuário • YouTube";
  document.getElementById("customVideoEditorBox").classList.add("hidden");
  switchDemoView("video");
  showToast(`Vídeo atualizado para ${activeDemoExercise.name}!`, "success");
}

export function resetCustomVideoForExercise() {
  if (!activeDemoExercise.name || !appState.customVideos) return;
  delete appState.customVideos[activeDemoExercise.name];
  saveState();
  openDemoModal(activeDemoExercise.name, activeDemoExercise.muscle, activeDemoExercise.equip);
  switchDemoView("video");
  showToast("Vídeo padrão restaurado!", "info");
}

export function switchDemoView(viewMode) {
  const bioSec = document.getElementById("demoViewBiomechanics");
  const vidSec = document.getElementById("demoViewVideo");
  const btnBio = document.getElementById("demoTabBtnBio");
  const btnVid = document.getElementById("demoTabBtnVideo");
  const embedWrapper = document.getElementById("demoVideoEmbedWrapper");

  if (viewMode === "video") {
    bioSec.classList.add("hidden");
    vidSec.classList.remove("hidden");
    btnVid.className = "px-3.5 py-2 rounded-t-xl text-xs font-bold border-b-2 border-red-500 text-white bg-red-500/15 flex items-center gap-1.5 transition";
    btnBio.className = "px-3.5 py-2 rounded-t-xl text-xs font-bold border-b-2 border-transparent text-slate-400 hover:text-white flex items-center gap-1.5 transition";

    // Carrega o Card Interativo com Thumbnail Real do YouTube (Evita o Erro 153 de configuração do player em iframes/Google Sites)
    const ytId = extractYoutubeId(activeDemoExercise.videoUrl);
    const directUrl =
      sanitizeExternalUrl(activeDemoExercise.videoUrl) ||
      sanitizeExternalUrl(document.getElementById("demoYoutubeDirectLink").href) ||
      "#";
    const safeName = escapeHtml(activeDemoExercise.name);
    const safeDirectUrl = escapeHtml(directUrl);
    if (ytId) {
      const safeYtId = escapeHtml(ytId);
      embedWrapper.innerHTML = `
        <div class="w-full h-full relative group overflow-hidden bg-slate-950 flex items-center justify-center">
          <!-- Thumbnail Oficial de Alta Resolução do Vídeo -->
          <img
            src="https://i.ytimg.com/vi/${safeYtId}/hqdefault.jpg"
            data-onerror="imageFallbackPlaceholder(this)"
            alt="${safeName}"
            class="w-full h-full object-cover opacity-55 group-hover:scale-105 group-hover:opacity-40 transition duration-500"
          />
          <div class="absolute inset-0 bg-gradient-to-t from-bgMain via-bgMain/50 to-transparent"></div>

          <!-- Controles Centrais à Prova de Bloqueio de Iframe -->
          <div class="relative z-10 p-4 text-center flex flex-col items-center max-w-md mx-auto">
            <a
              href="${safeDirectUrl}"
              target="_blank"
              rel="noopener noreferrer"
              class="w-16 h-16 rounded-full bg-red-600 hover:bg-red-500 text-white flex items-center justify-center shadow-2xl shadow-red-600/50 transform group-hover:scale-110 transition"
              title="Assistir no YouTube"
            >
              <i class="ph-fill ph-play text-3xl ml-1"></i>
            </a>
            <h4 class="text-sm sm:text-base font-display font-bold text-white mt-3 drop-shadow">
              ${safeName}
            </h4>
            <p class="text-[11px] text-slate-300 mt-1">
              Toque para abrir a demonstração direto no app do YouTube (sem bloqueio de tela)
            </p>

            <div class="flex flex-wrap items-center justify-center gap-2 mt-3.5">
              <a
                href="${safeDirectUrl}"
                target="_blank"
                rel="noopener noreferrer"
                class="px-4 py-2 rounded-xl bg-red-600 hover:bg-red-500 text-white font-bold text-xs flex items-center gap-1.5 shadow-lg transition"
              >
                <i class="ph-fill ph-youtube-logo text-base"></i>
                <span>Assistir no YouTube</span>
              </a>
              <button
                data-onclick="forceInlineYoutubeIframe('${safeYtId}')"
                class="px-3 py-2 rounded-xl bg-bgCard/90 hover:bg-bgCard border border-borderSubtle text-slate-300 hover:text-white font-semibold text-xs flex items-center gap-1.5 transition"
              >
                <i class="ph ph-corners-out text-sm text-accent2Fg"></i>
                <span>Tentar Player Interno</span>
              </button>
            </div>
          </div>
        </div>
      `;
    } else {
      embedWrapper.innerHTML = `
        <div class="p-6 text-center space-y-3">
          <i class="ph-fill ph-youtube-logo text-5xl text-red-500"></i>
          <p class="text-sm font-bold text-white">${safeName}</p>
          <p class="text-xs text-slate-400 max-w-md mx-auto">Clique no botão vermelho abaixo para assistir à execução detalhada diretamente no YouTube.</p>
        </div>
      `;
    }
  } else {
    vidSec.classList.add("hidden");
    bioSec.classList.remove("hidden");
    embedWrapper.innerHTML = ""; // Pausa o vídeo ao sair da aba
    btnBio.className = "px-3.5 py-2 rounded-t-xl text-xs font-bold border-b-2 border-accent text-accentFg bg-accent/10 flex items-center gap-1.5 transition";
    btnVid.className = "px-3.5 py-2 rounded-t-xl text-xs font-bold border-b-2 border-transparent text-slate-400 hover:text-white flex items-center gap-1.5 transition";
  }
}

// Carrega o iframe padrão com referrerpolicy="origin" caso o usuário queira testar a reprodução embutida
export function forceInlineYoutubeIframe(ytId) {
  const embedWrapper = document.getElementById("demoVideoEmbedWrapper");
  if (!embedWrapper || !ytId) return;
  const safeYtId = String(ytId).replace(/[^a-zA-Z0-9_-]/g, "");
  if (!safeYtId) return;
  embedWrapper.innerHTML = `
    <iframe
      class="w-full h-full"
      src="https://www.youtube.com/embed/${escapeHtml(safeYtId)}?autoplay=1&rel=0&playsinline=1"
      title="Demonstração ${escapeHtml(activeDemoExercise.name)}"
      frameborder="0"
      referrerpolicy="strict-origin-when-cross-origin"
      allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
      allowfullscreen
    ></iframe>
  `;
}

export function setBioSpeed(mode) {
  setCurrentBioSpeed(mode === "slow" ? "4.2s" : "2.4s");
  const btnNorm = document.getElementById("bioSpeedNormal");
  const btnSlow = document.getElementById("bioSpeedSlow");
  if (mode === "slow") {
    btnSlow.className = "px-2 py-0.5 rounded bg-accent text-white text-[10px] font-bold";
    btnNorm.className = "px-2 py-0.5 rounded bg-bgInput text-slate-300 border border-borderSubtle text-[10px] font-semibold";
  } else {
    btnNorm.className = "px-2 py-0.5 rounded bg-accent text-white text-[10px] font-bold";
    btnSlow.className = "px-2 py-0.5 rounded bg-bgInput text-slate-300 border border-borderSubtle text-[10px] font-semibold";
  }
  const svgBox = document.getElementById("demoSvgContainer");
  svgBox.style.setProperty("--bio-duration", currentBioSpeed);
  svgBox.innerHTML = buildBiomechanicsSVG(activeDemoExercise.patternKey, activeDemoExercise.name);
}

export function closeDemoModal() {
  document.getElementById("demoVideoEmbedWrapper").innerHTML = "";
  document.getElementById("demoModal").classList.add("hidden");
}
