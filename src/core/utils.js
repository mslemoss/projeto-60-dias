/**
 * Utilidades gerais: normalização de texto e datas
 */

// Remove acentos e padroniza caixa para comparar nomes de exercícios
export function normalizeStr(str) {
  return String(str || "")
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .trim();
}

// Aceita vírgula decimal ("78,5"), comum no teclado brasileiro; parseFloat("78,5") daria 78.
export function parseDecimal(value) {
  return parseFloat(String(value ?? "").trim().replace(",", "."));
}

export function isValidWeightKg(value) {
  const n = parseDecimal(value);
  return n >= 25 && n <= 300;
}

export function isValidHeightCm(value) {
  const n = parseDecimal(value);
  return n >= 100 && n <= 250;
}

// Escapa texto digitado pelo usuário antes de colocá-lo em innerHTML
export function escapeHtml(value) {
  return String(value ?? "").replace(/[&<>"']/g, ch => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[ch]));
}

// Escapa um argumento string para uso dentro de data-onclick="fn('...')"
export function escapeActionArg(value) {
  return escapeHtml(String(value ?? "").replace(/\\/g, "\\\\").replace(/'/g, "\\'"));
}

// Aceita apenas URLs externas http(s); bloqueia javascript:, data:, vbscript:, etc.
export function sanitizeExternalUrl(url) {
  const raw = String(url || "").trim();
  if (!raw) return "";
  try {
    const parsed = new URL(raw);
    return parsed.protocol === "https:" || parsed.protocol === "http:" ? parsed.href : "";
  } catch (e) {
    return "";
  }
}

// Gera IDs com sufixo aleatório para evitar colisão entre eventos no mesmo milissegundo
export function createUniqueId(prefix = "id") {
  return `${prefix}_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`;
}

// Sessões HIIT ficam no histórico, mas não contam como treino de musculação concluído
export function isStrengthWorkout(w) {
  return Boolean(w && w.planId !== "hiit_cardio");
}

export const WEEKDAYS_FULL_PT = [
  "Domingo",
  "Segunda-feira",
  "Terça-feira",
  "Quarta-feira",
  "Quinta-feira",
  "Sexta-feira",
  "Sábado"
];
export const WEEKDAYS_SHORT_PT = ["Dom", "Seg", "Ter", "Qua", "Qui", "Sex", "Sáb"];

// Retorna a chave YYYY-MM-DD local de um objeto Date
export function toLocalIsoDate(dateObj) {
  const y = dateObj.getFullYear();
  const m = String(dateObj.getMonth() + 1).padStart(2, "0");
  const d = String(dateObj.getDate()).padStart(2, "0");
  return `${y}-${m}-${d}`;
}

// Segundos -> "HH:MM:SS" (horas, minutos e segundos; 3725 -> "01:02:05")
export function formatDuration(totalSeconds) {
  const total = Math.max(0, Math.floor(Number(totalSeconds) || 0));
  const h = Math.floor(total / 3600);
  const m = Math.floor((total % 3600) / 60);
  const s = total % 60;
  return `${String(h).padStart(2, "0")}:${String(m).padStart(2, "0")}:${String(s).padStart(2, "0")}`;
}

// Duração de um treino salvo, em segundos. Aceita os três formatos que já existem no histórico:
// durationSeconds (atual), durationDisplay "M:SS" (versão anterior) e só durationMin (mais antigo).
export function getSessionDurationSeconds(sess) {
  if (!sess) return 0;
  if (Number.isFinite(sess.durationSeconds) && sess.durationSeconds >= 0) return Math.floor(sess.durationSeconds);
  const legacy = /^(\d+):(\d{2})$/.exec(String(sess.durationDisplay || ""));
  if (legacy) return Number(legacy[1]) * 60 + Number(legacy[2]);
  return Math.max(0, Math.round(Number(sess.durationMin) || 0)) * 60;
}

export function formatSessionDuration(sess) {
  return formatDuration(getSessionDurationSeconds(sess));
}

// Calcula quantos dias atrás foi o último treino
export function getRelativeDaysLabel(isoDateStr) {
  if (!isoDateStr) return "";
  const todayIso = toLocalIsoDate(new Date());
  if (isoDateStr === todayIso) return "Hoje";

  const todayParts = todayIso.split("-").map(Number);
  const targetParts = isoDateStr.split("-").map(Number);
  const d1 = new Date(todayParts[0], todayParts[1] - 1, todayParts[2]);
  const d2 = new Date(targetParts[0], targetParts[1] - 1, targetParts[2]);
  const diffDays = Math.round((d1 - d2) / (1000 * 60 * 60 * 24));

  if (diffDays === 1) return "Ontem";
  if (diffDays > 1) return `Há ${diffDays} dias`;
  return "";
}

// Renderiza o Card de Último Treino Feito, Sugestão do Próximo Dia e Agenda Dinâmica de 7 Dias (Treino vs Descanso)
