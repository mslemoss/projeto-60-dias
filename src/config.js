/**
 * Configuração do app, definida no build (veja .env.example).
 *
 * Nada sensível vai para o repositório: a URL do Web App do Apps Script vem de
 * VITE_GAS_URL (arquivo .env local ou variável do GitHub Actions). Observação:
 * toda URL chamada pelo navegador fica visível para quem usa o app; quem protege
 * os dados é o Apps Script (veja docs/apps-script.md).
 */

/** URL do Web App do Google Apps Script (sincronização com a Planilha Google). */
export const GAS_URL = String(import.meta.env.VITE_GAS_URL || "").trim();

if (!GAS_URL) {
  console.warn("VITE_GAS_URL não configurada: a sincronização com a Planilha Google está desativada.");
}
