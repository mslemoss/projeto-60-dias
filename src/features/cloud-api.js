/**
 * Chamadas ao Apps Script (planilha). Só rede e contrato; não mexe no estado do app.
 *
 * Resposta do servidor: { ok, error?, code?, conflict?, state?, isNewUser?, isAdmin?, userName? }
 * code "NEED_V2": a conta já migrou para o PIN v2 e este aparelho só tem a chave antiga.
 */

import { GAS_URL } from "../config.js";

export function isCloudConfigured() {
  return Boolean(GAS_URL);
}

/**
 * @param {"login"|"save"} action
 * @param {{email:string, userName?:string, key:string, keyV2?:string, state?:object, baseTimestamp?:number}} p
 * @returns {Promise<object>} JSON do servidor. Falhas de rede/JSON viram exceção (quem chama trata como "offline").
 */
export async function callCloud(action, p) {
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
    redirect: "follow"
  });
  return resp.json();
}

// Erros que valem uma nova tentativa depois (servidor ocupado); os demais (PIN, tamanho...) não mudam sozinhos
export function isRetryableCloudError(res) {
  return Boolean(res && !res.ok && !res.conflict && /ocupado/i.test(String(res.error || "")));
}

// Intervalos entre tentativas quando o envio falha (segundos), com teto de 5 min
export function retryDelaySeconds(attempt) {
  return Math.min(300, 15 * Math.pow(2, Math.max(0, attempt)));
}
