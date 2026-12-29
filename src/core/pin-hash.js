/**
 * Chaves derivadas do PIN.
 *
 * - v1 (legada): hash djb2 de 32 bits. Fraco, mantido só para contas que ainda não migraram.
 * - v2: PBKDF2-SHA256 com 150 mil voltas e sal por e-mail (WebCrypto). O servidor ainda aplica um
 *   segredo próprio por cima (ver apps-script/Code.gs), então a planilha nunca guarda esta chave.
 */

const PBKDF2_ITERATIONS = 150000;

export function normalizeEmail(email) {
  return String(email || "").trim().toLowerCase().replace(/[^a-z0-9@._+-]/g, "");
}

export function buildLegacyVaultKey(email, pin) {
  const cleanEmail = normalizeEmail(email);
  const cleanPin = String(pin || "").trim();
  let hash = 5381;
  const combined = `${cleanEmail}::balestrin60d::${cleanPin}`;
  for (let i = 0; i < combined.length; i++) {
    hash = (hash * 33) ^ combined.charCodeAt(i);
  }
  const safeEmailPrefix = cleanEmail.replace(/[^a-z0-9]/g, "_").slice(0, 28);
  return `vault_${safeEmailPrefix}_${(hash >>> 0).toString(16)}`;
}

/** @returns {Promise<string>} "v2_" + 64 hex, ou "" se o navegador não tiver WebCrypto */
export async function derivePinKeyV2(email, pin) {
  const subtle = globalThis.crypto && globalThis.crypto.subtle;
  if (!subtle) return "";
  const enc = new TextEncoder();
  const material = await subtle.importKey("raw", enc.encode(`pin:${String(pin || "").trim()}`), "PBKDF2", false, ["deriveBits"]);
  const bits = await subtle.deriveBits(
    { name: "PBKDF2", hash: "SHA-256", salt: enc.encode(`balestrin60d-v2:${normalizeEmail(email)}`), iterations: PBKDF2_ITERATIONS },
    material,
    256
  );
  const hex = [...new Uint8Array(bits)].map(b => b.toString(16).padStart(2, "0")).join("");
  return `v2_${hex}`;
}
