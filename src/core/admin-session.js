/**
 * Sessão de administrador.
 *
 * Quem é admin é decidido pelo servidor (Apps Script): a resposta de login traz
 * `isAdmin: true` só para o e-mail configurado lá em ADMIN_EMAIL (Propriedades do
 * Script). O front-end apenas guarda o resultado para mostrar/esconder o painel;
 * nenhum e-mail de administrador fica no código.
 */

const ADMIN_SESSION_KEY = "p60_admin_session_v1";

/** Registra o resultado do login: `isAdmin` vindo do servidor para este e-mail. */
export function setAdminSession(email, isAdmin) {
  try {
    if (isAdmin && email) {
      localStorage.setItem(
        ADMIN_SESSION_KEY,
        JSON.stringify({ email: String(email).trim().toLowerCase() })
      );
    } else {
      localStorage.removeItem(ADMIN_SESSION_KEY);
    }
  } catch (e) {}
}

/** true se o servidor confirmou que este e-mail é administrador. */
export function isAdminSession(email) {
  try {
    const raw = localStorage.getItem(ADMIN_SESSION_KEY);
    if (!raw) return false;
    const saved = JSON.parse(raw);
    return Boolean(email) && saved.email === String(email).trim().toLowerCase();
  } catch (e) {
    return false;
  }
}
