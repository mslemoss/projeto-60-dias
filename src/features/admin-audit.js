/**
 * Painel admin de auditoria de exercícios
 */

import { isAdminSession } from "../core/admin-session.js";
import { appState } from "../core/state.js";
import { showToast } from "../core/ui.js";
import { escapeHtml, normalizeStr, sanitizeExternalUrl } from "../core/utils.js";
import { EXERCISES_50 } from "../data/exercises.js";
import { OFFICIAL_BALESTRIN_VIDEOS } from "../data/videos.js";
import { WORKOUT_MODULES } from "../data/workout-modules.js";
import { buildBiomechanicsSVG, getBiomechanicsProfile } from "./demo/biomechanics.js";
import { extractYoutubeId, resolveOfficialVideoUrl } from "./demo/demo-modal.js";

// =========================================================================
// PAINEL ADMIN DE AUDITORIA (exclusivo do administrador confirmado pelo servidor)
// =========================================================================
const ADMIN_AUDIT_STORAGE_KEY = "p60_admin_audit_flags_v1";
let adminAuditActiveVideoKey = null;
let adminAuditPage = 1;
const ADMIN_AUDIT_PAGE_SIZE = 16;

export function changeAdminAuditPage(delta) {
  adminAuditPage = Math.max(1, adminAuditPage + delta);
  renderAdminAuditList(false);
  const listEl = document.getElementById("adminAuditList");
  if (listEl) listEl.scrollTop = 0;
}

function isAdminAuditUser() {
  return isAdminSession(appState && appState.cloudAccountEmail);
}

function syncAdminAuditVisibility() {
  const btn = document.getElementById("btnAdminAudit");
  if (btn) btn.classList.toggle("hidden", !isAdminAuditUser());
}
window.addEventListener("load", () => {
  syncAdminAuditVisibility();
  setTimeout(syncAdminAuditVisibility, 600);
});

function loadAdminAuditFlags() {
  try {
    const raw = localStorage.getItem(ADMIN_AUDIT_STORAGE_KEY);
    return raw ? JSON.parse(raw) : {};
  } catch (e) {
    return {};
  }
}

function saveAdminAuditFlags(flags) {
  try {
    localStorage.setItem(ADMIN_AUDIT_STORAGE_KEY, JSON.stringify(flags));
  } catch (e) {}
}

function getAdminAuditCatalog() {
  const map = new Map();

  // 1. EXERCISES_50
  if (typeof EXERCISES_50 !== "undefined" && Array.isArray(EXERCISES_50)) {
    EXERCISES_50.forEach(ex => {
      if (!ex || !ex.name) return;
      const clean = String(ex.name).trim();
      if (!map.has(clean)) {
        map.set(clean, { name: clean, muscle: ex.muscle || "Geral", equip: ex.equip || "Academia" });
      }
    });
  }

  // 2. WORKOUT_MODULES
  if (typeof WORKOUT_MODULES !== "undefined" && WORKOUT_MODULES) {
    Object.values(WORKOUT_MODULES).forEach(mod => {
      if (!mod || !Array.isArray(mod.days)) return;
      mod.days.forEach(day => {
        if (!day || !Array.isArray(day.exercises)) return;
        day.exercises.forEach(ex => {
          if (!ex || !ex.name) return;
          const clean = String(ex.name).replace(/^\d+\s*-\s*/, "").trim();
          if (!map.has(clean)) {
            map.set(clean, { name: clean, muscle: ex.muscle || "Geral", equip: ex.equip || "Academia" });
          }
        });
      });
    });
  }

  // 3. OFFICIAL_BALESTRIN_VIDEOS
  if (typeof OFFICIAL_BALESTRIN_VIDEOS !== "undefined" && OFFICIAL_BALESTRIN_VIDEOS) {
    Object.keys(OFFICIAL_BALESTRIN_VIDEOS).forEach(name => {
      const clean = String(name).trim();
      if (!map.has(clean)) {
        map.set(clean, { name: clean, muscle: "Catálogo PDF", equip: "Academia" });
      }
    });
  }

  return Array.from(map.values()).map(item => {
    const guide = getBiomechanicsProfile(item.name);
    const vidRes = resolveOfficialVideoUrl(item.name);
    const url = vidRes && vidRes.url ? vidRes.url : "";
    const isPdf = url.includes("youtu.be/");
    return {
      ...item,
      pattern: guide ? guide.pattern : "unknown",
      patternTitle: guide ? guide.title : "Sem perfil",
      videoUrl: url,
      isPdf
    };
  }).sort((a, b) => a.name.localeCompare(b.name, "pt-BR"));
}

function escapeAdminHtml(str) {
  return escapeHtml(str);
}

export function openAdminAuditModal() {
  if (!isAdminAuditUser()) {
    showToast("Acesso restrito ao administrador.", "warning");
    return;
  }
  const cloudModal = document.getElementById("cloudLoginModal");
  if (cloudModal) cloudModal.classList.add("hidden");
  const modal = document.getElementById("adminAuditModal");
  if (!modal) return;

  // Populate muscle filter once
  const catalog = getAdminAuditCatalog();
  const muscleSel = document.getElementById("adminAuditMuscleFilter");
  if (muscleSel) {
    const prevVal = muscleSel.value || "all";
    const muscles = Array.from(new Set(catalog.map(c => c.muscle))).sort((a, b) => a.localeCompare(b, "pt-BR"));
    muscleSel.innerHTML = `<option value="all">Grupo: Todos (${catalog.length})</option>` +
      muscles.map(m => `<option value="${escapeAdminHtml(m)}">${escapeAdminHtml(m)}</option>`).join("");
    muscleSel.value = muscles.includes(prevVal) ? prevVal : "all";
  }

  adminAuditActiveVideoKey = null;
  modal.classList.remove("hidden");
  document.body.style.overflow = "hidden";
  renderAdminAuditList();
}

export function closeAdminAuditModal() {
  const modal = document.getElementById("adminAuditModal");
  if (modal) modal.classList.add("hidden");
  adminAuditActiveVideoKey = null;
  const list = document.getElementById("adminAuditList");
  if (list) list.innerHTML = "";
  document.body.style.overflow = "";
}

function updateAdminAuditStats(catalog, flags) {
  let flagged = 0, badVid = 0, badAnim = 0;
  catalog.forEach(item => {
    const f = flags[item.name];
    if (f && (f.badVideo || f.badAnim)) {
      flagged++;
      if (f.badVideo) badVid++;
      if (f.badAnim) badAnim++;
    }
  });
  const elTot = document.getElementById("adminStatTotal");
  const elFlg = document.getElementById("adminStatFlagged");
  const elVid = document.getElementById("adminStatBadVid");
  const elAnm = document.getElementById("adminStatBadAnim");
  if (elTot) elTot.textContent = `Total: ${catalog.length}`;
  if (elFlg) elFlg.textContent = `Marcados: ${flagged}`;
  if (elVid) elVid.textContent = `Vídeos: ${badVid}`;
  if (elAnm) elAnm.textContent = `Animações: ${badAnim}`;
}

export function toggleAdminAuditFlag(exName, field, checked) {
  const flags = loadAdminAuditFlags();
  if (!flags[exName]) flags[exName] = { badVideo: false, badAnim: false, note: "" };
  flags[exName][field] = !!checked;
  if (!flags[exName].badVideo && !flags[exName].badAnim && !flags[exName].note) {
    delete flags[exName];
  }
  saveAdminAuditFlags(flags);
  const catalog = getAdminAuditCatalog();
  updateAdminAuditStats(catalog, flags);

  // Update card border styling without re-rendering entire list
  const card = document.querySelector(`[data-admin-ex="${CSS.escape(exName)}"]`);
  if (card) {
    const isFlagged = flags[exName] && (flags[exName].badVideo || flags[exName].badAnim);
    card.classList.toggle("border-red-500/70", !!isFlagged);
    card.classList.toggle("bg-red-950/20", !!isFlagged);
    card.classList.toggle("border-borderSubtle", !isFlagged);
  }
}

export function updateAdminAuditNote(exName, noteVal) {
  const flags = loadAdminAuditFlags();
  if (!flags[exName]) flags[exName] = { badVideo: false, badAnim: false, note: "" };
  flags[exName].note = String(noteVal || "").trim();
  if (!flags[exName].badVideo && !flags[exName].badAnim && !flags[exName].note) {
    delete flags[exName];
  }
  saveAdminAuditFlags(flags);
}

export function toggleAdminInlineVideo(exName) {
  adminAuditActiveVideoKey = (adminAuditActiveVideoKey === exName) ? null : exName;
  renderAdminAuditList();
}

export function renderAdminAuditList(resetPage = false) {
  if (resetPage) adminAuditPage = 1;
  const container = document.getElementById("adminAuditList");
  if (!container) return;

  const catalog = getAdminAuditCatalog();
  const flags = loadAdminAuditFlags();
  updateAdminAuditStats(catalog, flags);

  const q = normalizeStr(document.getElementById("adminAuditSearch")?.value || "");
  const statusF = document.getElementById("adminAuditStatusFilter")?.value || "all";
  const muscleF = document.getElementById("adminAuditMuscleFilter")?.value || "all";

  const filtered = catalog.filter(item => {
    const f = flags[item.name] || {};
    const isFlagged = !!(f.badVideo || f.badAnim);
    if (statusF === "flagged" && !isFlagged) return false;
    if (statusF === "unflagged" && isFlagged) return false;
    if (statusF === "bad_video" && !f.badVideo) return false;
    if (statusF === "bad_anim" && !f.badAnim) return false;
    if (statusF === "non_pdf" && item.isPdf) return false;
    if (muscleF !== "all" && item.muscle !== muscleF) return false;
    if (q) {
      const hay = normalizeStr(`${item.name} ${item.muscle} ${item.pattern} ${item.patternTitle} ${item.videoUrl}`);
      if (!hay.includes(q)) return false;
    }
    return true;
  });

  const pageInd = document.getElementById("adminPageIndicator");
  const prevBtn = document.getElementById("adminPrevPageBtn");
  const nextBtn = document.getElementById("adminNextPageBtn");

  if (filtered.length === 0) {
    if (pageInd) pageInd.textContent = "Página 0 de 0 (0 exercícios)";
    if (prevBtn) prevBtn.disabled = true;
    if (nextBtn) nextBtn.disabled = true;
    container.innerHTML = `<div class="col-span-full text-center py-10 text-slate-400 text-sm">Nenhum exercício encontrado para esse filtro.</div>`;
    return;
  }

  const totalPages = Math.max(1, Math.ceil(filtered.length / ADMIN_AUDIT_PAGE_SIZE));
  if (adminAuditPage > totalPages) adminAuditPage = totalPages;
  const startIdx = (adminAuditPage - 1) * ADMIN_AUDIT_PAGE_SIZE;
  const pageItems = filtered.slice(startIdx, startIdx + ADMIN_AUDIT_PAGE_SIZE);

  if (pageInd) pageInd.textContent = `Página ${adminAuditPage} de ${totalPages} (${filtered.length} exercícios)`;
  if (prevBtn) prevBtn.disabled = adminAuditPage <= 1;
  if (nextBtn) nextBtn.disabled = adminAuditPage >= totalPages;

  container.innerHTML = pageItems.map((item, localIdx) => {
    const idx = startIdx + localIdx;
    const f = flags[item.name] || {};
    const isFlagged = !!(f.badVideo || f.badAnim);
    const safeNameAttr = escapeAdminHtml(item.name);
    const safeNameJs = JSON.stringify(item.name).replace(/"/g, "&quot;");
    const ytId = typeof extractYoutubeId === "function" ? extractYoutubeId(item.videoUrl) : "";
    const isVideoOpen = adminAuditActiveVideoKey === item.name;
    const svgHtml = buildBiomechanicsSVG(item.pattern, item.name);

    const safeVideoUrl = sanitizeExternalUrl(item.videoUrl);
    return `
      <div data-admin-ex="${safeNameAttr}" class="rounded-2xl bg-bgCard border ${isFlagged ? "border-red-500/70 bg-red-950/20" : "border-borderSubtle"} p-3 flex flex-col gap-2.5 transition">
        <!-- Header -->
        <div class="flex items-start justify-between gap-2">
          <div class="min-w-0">
            <div class="flex flex-wrap items-center gap-1.5 mb-1">
              <span class="px-1.5 py-0.5 rounded bg-bgInput text-[10px] font-bold text-slate-400">#${idx + 1}</span>
              <span class="px-2 py-0.5 rounded-full text-[10px] font-bold bg-accent/15 text-accentFg border border-accent/30">${escapeAdminHtml(item.muscle)}</span>
              <span class="px-2 py-0.5 rounded-full text-[10px] font-bold ${item.isPdf ? "bg-emerald-500/15 text-emerald-300 border border-emerald-500/30" : "bg-amber-500/15 text-amber-300 border border-amber-500/30"}">${item.isPdf ? "PDF Oficial" : "YouTube Extra"}</span>
            </div>
            <h3 class="text-sm font-extrabold text-white leading-snug">${escapeAdminHtml(item.name)}</h3>
            <p class="text-[11px] text-slate-400 mt-0.5">Padrão 2D: <span class="text-accent2Fg font-semibold">${escapeAdminHtml(item.pattern)}</span> • ${escapeAdminHtml(item.patternTitle)}</p>
          </div>
        </div>

        <!-- Live 2D SVG Preview -->
        <div class="w-full rounded-xl bg-bgMain border border-borderSubtle/80 p-2 flex items-center justify-center overflow-hidden">
          <div class="w-full max-w-[260px]">${svgHtml}</div>
        </div>

        <!-- Video Controls -->
        <div class="flex flex-wrap items-center gap-1.5">
          <button type="button" data-onclick="toggleAdminInlineVideo(${safeNameJs})" class="px-2.5 py-1.5 rounded-lg ${isVideoOpen ? "bg-red-500/20 text-red-300 border-red-500/40" : "bg-bgInput text-slate-200 border-borderSubtle hover:border-accent/60"} border text-[11px] font-bold flex items-center gap-1 transition">
            <i class="ph-fill ${isVideoOpen ? "ph-stop-circle" : "ph-play-circle"} text-sm ${isVideoOpen ? "text-red-400" : "text-accentFg"}"></i>
            <span>${isVideoOpen ? "Fechar Vídeo" : "Assistir Vídeo Aqui"}</span>
          </button>
          <a href="${escapeAdminHtml(safeVideoUrl || "#")}" target="_blank" rel="noopener noreferrer" class="px-2.5 py-1.5 rounded-lg bg-bgInput border border-borderSubtle hover:border-accent text-accentFg text-[11px] font-bold flex items-center gap-1 transition truncate max-w-[200px]">
            <i class="ph-bold ph-arrow-square-out text-xs shrink-0"></i>
            <span class="truncate">${escapeAdminHtml(safeVideoUrl ? safeVideoUrl.replace(/^https?:\/\//, "") : "Sem link")}</span>
          </a>
        </div>

        ${isVideoOpen && ytId ? `
          <div class="w-full aspect-video rounded-xl overflow-hidden border border-borderSubtle bg-black">
            <iframe class="w-full h-full" src="https://www.youtube.com/embed/${escapeAdminHtml(ytId)}?rel=0" frameborder="0" allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture" allowfullscreen></iframe>
          </div>
        ` : (isVideoOpen ? `<div class="text-xs text-red-400 p-2 rounded-lg bg-red-500/10 border border-red-500/30">Link de vídeo inválido ou ausente.</div>` : "")}

        <!-- Selection Checkboxes & Note -->
        <div class="pt-2 border-t border-borderSubtle/70 flex flex-col gap-2">
          <div class="flex flex-wrap items-center gap-3">
            <label class="flex items-center gap-1.5 text-xs font-bold text-orange-300 cursor-pointer select-none">
              <input type="checkbox" aria-label="Vídeo com problema" ${f.badVideo ? "checked" : ""} data-onchange="toggleAdminAuditFlag(${safeNameJs}, 'badVideo', this.checked)" class="w-4 h-4 rounded accent-orange-500" />
              <span>Vídeo incorreto</span>
            </label>
            <label class="flex items-center gap-1.5 text-xs font-bold text-purple-300 cursor-pointer select-none">
              <input type="checkbox" aria-label="Animação com problema" ${f.badAnim ? "checked" : ""} data-onchange="toggleAdminAuditFlag(${safeNameJs}, 'badAnim', this.checked)" class="w-4 h-4 rounded accent-purple-500" />
              <span>Animação 2D incorreta</span>
            </label>
          </div>
          <input type="text" aria-label="Observação sobre este exercício" value="${escapeAdminHtml(f.note || "")}" data-onchange="updateAdminAuditNote(${safeNameJs}, this.value)" placeholder="Observação opcional (ex: link correto ou movimento esperado)..." class="w-full px-2.5 py-1.5 rounded-lg bg-bgInput border border-borderSubtle text-[11px] text-slate-200 placeholder-slate-400 focus:outline-none focus:border-amber-400" />
        </div>
      </div>
    `;
  }).join("");
}

function buildAdminAuditReportTxt() {
  const catalog = getAdminAuditCatalog();
  const flags = loadAdminAuditFlags();
  const flaggedItems = catalog.filter(item => {
    const f = flags[item.name];
    return f && (f.badVideo || f.badAnim);
  });

  const now = new Date();
  const dateStr = now.toLocaleString("pt-BR");
  const lines = [
    "================================================================",
    "AUDITORIA ADMIN - SISTEMA DE TREINO PROJETO 60 DIAS",
    `Administrador: ${(appState && appState.cloudAccountEmail) || "-"}`,
    `Data/Hora: ${dateStr}`,
    `Total de exercícios no catálogo: ${catalog.length}`,
    `Total marcados com problemas: ${flaggedItems.length}`,
    "================================================================",
    ""
  ];

  if (flaggedItems.length === 0) {
    lines.push("Nenhum exercício foi marcado como incorreto.");
  } else {
    flaggedItems.forEach((item, idx) => {
      const f = flags[item.name];
      const issues = [];
      if (f.badVideo) issues.push("VÍDEO INCORRETO");
      if (f.badAnim) issues.push("ANIMAÇÃO 2D INCORRETA");
      lines.push(`${idx + 1}. ${item.name}`);
      lines.push(`   Grupo Muscular: ${item.muscle}`);
      lines.push(`   Problemas: ${issues.join(" + ")}`);
      lines.push(`   Padrão 2D Atual: ${item.pattern} (${item.patternTitle})`);
      lines.push(`   Vídeo Atual: ${item.videoUrl || "Sem URL"}`);
      if (f.note) {
        lines.push(`   Observação: ${f.note}`);
      }
      lines.push("");
    });
  }
  return { text: lines.join("\n"), count: flaggedItems.length };
}

export function exportAdminAuditTxt() {
  const { text, count } = buildAdminAuditReportTxt();
  if (count === 0) {
    showToast("Marque pelo menos 1 exercício incorreto antes de exportar.", "warning");
    return;
  }
  const isoDate = new Date().toISOString().slice(0, 10);
  const filename = `auditoria_exercicios_incorretos_${isoDate}.txt`;
  const blob = new Blob([text], { type: "text/plain;charset=utf-8" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
  showToast(`Arquivo ${filename} exportado com ${count} exercício(s)!`, "success");
}

export function copyAdminAuditTxt() {
  const { text, count } = buildAdminAuditReportTxt();
  if (count === 0) {
    showToast("Marque pelo menos 1 exercício incorreto antes de copiar.", "warning");
    return;
  }
  if (navigator.clipboard && navigator.clipboard.writeText) {
    navigator.clipboard.writeText(text).then(() => {
      showToast(`Lista com ${count} exercício(s) copiada!`, "success");
    }).catch(() => {
      showToast("Não foi possível copiar automaticamente. Use Exportar TXT.", "warning");
    });
  } else {
    showToast("Use o botão Exportar TXT para baixar o relatório.", "warning");
  }
}

let adminClearConfirmArmed = false;
let adminClearTimer = null;
export function clearAdminAuditFlags() {
  const btn = document.getElementById("btnClearAdminAudit");
  if (!adminClearConfirmArmed) {
    adminClearConfirmArmed = true;
    if (btn) btn.innerHTML = '<i class="ph-bold ph-warning text-sm text-red-400"></i><span>Confirmar?</span>';
    clearTimeout(adminClearTimer);
    adminClearTimer = setTimeout(() => {
      adminClearConfirmArmed = false;
      if (btn) btn.innerHTML = '<i class="ph-bold ph-trash text-sm"></i><span>Limpar</span>';
    }, 4000);
    return;
  }
  adminClearConfirmArmed = false;
  clearTimeout(adminClearTimer);
  if (btn) btn.innerHTML = '<i class="ph-bold ph-trash text-sm"></i><span>Limpar</span>';
  saveAdminAuditFlags({});
  renderAdminAuditList();
  showToast("Marcações de auditoria limpas.", "info");
}
