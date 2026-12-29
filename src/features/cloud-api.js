/**
 * Chamadas ao Apps Script (planilha). Só rede e contrato; não mexe no estado do app.
 *
 * Resposta do servidor: { ok, error?, code?, conflict?, state?, isNewUser?, isAdmin?, userName?, updatedAt?, message? }
 * code "NEED_V2": a conta já migrou para o PIN v2 e este aparelho só tem a chave antiga.
 * code "CORRUPT_STATE": JSON inválido na planilha (nada foi sobrescrito).
 * code "PIN_PEPPER_MISSING": segredo do servidor ausente com contas v2 existentes.
 */

import { GAS_URL } from "../config.js";

const DEFAULT_TIMEOUT_MS = 20000;

export function isCloudConfigured() {
  return Boolean(GAS_URL);
}

/**
 * @param {"login"|"save"} action
 * @param {{email:string, userName?:string, key:string, keyV2?:string, state?:object, baseTimestamp?:number, timeoutMs?:number}} p
 * @returns {Promise<object>} JSON do servidor. Falhas de rede/HTTP/timeout/JSON viram exceção (quem chama trata como "offline").
 */
export async function callCloud(action, p) {
  const timeoutMs = Number(p.timeoutMs) > 0 ? Number(p.timeoutMs) : DEFAULT_TIMEOUT_MS;
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);
  try {
    const resp = await fetch(GAS_URL, {
      method: "POST",
      headers: { "Content-Type": "text/plain;charset=utf-8" },
      body: JSON.stringify({
        action,
        email: p.email,
        userName: p.userName || String(p.email).split("@")[0],
        pinHash: p.key,
        pinHashV2: p.keyV2 || undefined,
        state: p.state,
        baseTimestamp: typeof p.baseTimestamp === "number" ? p.baseTimestamp : undefined
      }),
      redirect: "follow",
      signal: controller.signal
    });
    if (resp && resp.ok === false) {
      throw new Error(`HTTP ${resp.status || "erro"}`);
    }
    return await resp.json();
  } finally {
    clearTimeout(timer);
  }
}

// Erros que valem uma nova tentativa depois (servidor ocupado); os demais (PIN, tamanho...) não mudam sozinhos
export function isRetryableCloudError(res) {
  return Boolean(res && !res.ok && !res.conflict && /ocupado/i.test(String(res.error || "")));
}

// Intervalos entre tentativas quando o envio falha (segundos), com teto de 5 min
export function retryDelaySeconds(attempt) {
  return Math.min(300, 15 * Math.pow(2, Math.max(0, attempt)));
}
