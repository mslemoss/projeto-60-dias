/**
 * ============================================================================
 * SISTEMA DE TREINO - PROJETO 60 DIAS (BACKEND MULTI-USUÁRIO GOOGLE PLANILHAS)
 * ============================================================================
 * COMO INSTALAR / ATUALIZAR:
 * 1. Abra a Planilha Google do projeto > "Extensões" > "Apps Script".
 * 2. Apague tudo que estiver no editor e cole todo este código. Salve.
 * 3. Engrenagem "Configurações do projeto" > "Propriedades do script" >
 *    "Adicionar propriedade": nome  ADMIN_EMAIL  e valor = e-mail do administrador.
 *    (É o servidor quem diz ao app quem é admin; nenhum e-mail fica no front-end.)
 * 4. "Implantar" > "Nova implantação" > tipo "App da Web" >
 *    Executar como: "Eu"  |  Quem pode acessar: "Qualquer pessoa" > "Implantar".
 *    Autorize o acesso e copie a "URL do app da Web" (termina em /exec).
 * 5. Coloque essa URL na variável VITE_GAS_URL do app (veja README.md) e arquive
 *    a implantação antiga em "Gerenciar implantações".
 *
 * O QUE ESTA VERSÃO ADICIONA (o contrato com o app continua o mesmo):
 *  - isAdmin na resposta de login (decidido por ADMIN_EMAIL).
 *  - Limite de tentativas de PIN: 5 erros por e-mail bloqueiam por 15 minutos.
 *  - Estado do usuário dividido em várias células (limite do Sheets: 50.000
 *    caracteres por célula; antes, treinos demais faziam o salvamento falhar).
 *    Linhas antigas (JSON inteiro na coluna L) continuam sendo lidas normalmente.
 *  - Proteção contra injeção de fórmulas (=, +, -, @ no início de textos).
 *  - Leitura só da coluna de e-mails/IDs (em vez da planilha inteira) e gravação
 *    em lote: mais rápido conforme a planilha cresce.
 *
 * NOVO (v3): SENHA E CONFLITOS
 *  - PIN forte: o app agora envia também "pinHashV2" (PBKDF2, 150 mil voltas). No primeiro
 *    login após esta atualização a conta é migrada sozinha: a coluna PinHash passa a guardar
 *    "v2$..." = SHA-256 de (PIN_PEPPER + e-mail + pinHashV2). O PIN_PEPPER é um segredo gerado
 *    automaticamente nas Propriedades do script (não aparece na planilha). Quem só enxerga a
 *    planilha não consegue mais usar nem quebrar o hash.
 *  - Contas já migradas exigem pinHashV2: aparelhos que ainda só têm a chave antiga recebem
 *    code "NEED_V2" e o app pede para entrar de novo com o PIN.
 *  - Controle de versão no "save": se o app envia baseTimestamp e a planilha tem um estado mais
 *    novo (outro aparelho salvou), nada é sobrescrito: a resposta traz conflict:true e o estado
 *    da planilha, e o app une os dois (treinos de ambos os aparelhos são mantidos).
 */

const SHEET_USERS = "Usuarios";
const SHEET_WORKOUTS = "Historico_Treinos";
const SHEET_WEIGHTS = "Historico_Peso";

// Coluna L (12) em diante guarda o JSON do estado, em pedaços.
const STATE_COL = 12;
const STATE_CHUNK_SIZE = 45000; // abaixo do limite de 50.000 caracteres por célula
const STATE_MAX_CHUNKS = 12;    // ~540 mil caracteres por usuário
const MAX_BODY_CHARS = 560000;  // alinhado ao limite real de células (~540k) + envelope JSON
const ACCOUNT_FIELDS_ = ["cloudAccountEmail", "cloudAccountKey", "cloudAccountKeyV2", "gasWebAppUrl"];

// Limite de tentativas de PIN por e-mail
const MAX_FAILED_ATTEMPTS = 5;
const LOCKOUT_SECONDS = 15 * 60;

/* ------------------------------------------------------------------------ */
/* Estrutura da planilha                                                     */
/* ------------------------------------------------------------------------ */

function ensureSheetsStructure() {
  const ss = SpreadsheetApp.getActiveSpreadsheet();

  // 1. Aba de Usuários (1 linha por pessoa)
  let uSheet = ss.getSheetByName(SHEET_USERS);
  if (!uSheet) {
    uSheet = ss.insertSheet(SHEET_USERS);
    uSheet.appendRow([
      "Email",
      "Nome",
      "PinHash",
      "Genero",
      "Nivel",
      "FichaAtual",
      "PesoAtual_kg",
      "Altura_cm",
      "Objetivo",
      "TotalTreinos",
      "UltimaSincronizacao",
      "JSON_Estado_Completo"
    ]);
    uSheet.getRange("A1:L1").setFontWeight("bold").setBackground("#10B981").setFontColor("#0B0F17");
    uSheet.setFrozenRows(1);
  }
  // Garante colunas suficientes para os pedaços do JSON (L em diante)
  const neededCols = STATE_COL - 1 + STATE_MAX_CHUNKS;
  if (uSheet.getMaxColumns() < neededCols) {
    uSheet.insertColumnsAfter(uSheet.getMaxColumns(), neededCols - uSheet.getMaxColumns());
  }

  // 2. Aba de Histórico de Treinos (Auditoria multi-usuário)
  let wSheet = ss.getSheetByName(SHEET_WORKOUTS);
  if (!wSheet) {
    wSheet = ss.insertSheet(SHEET_WORKOUTS);
    wSheet.appendRow([
      "ID_Sessao",
      "DataHora",
      "Email",
      "Nome",
      "Nivel",
      "Ficha",
      "TreinoDia",
      "SeriesFeitas",
      "Duracao_min",
      "VolumeTotal_kg"
    ]);
    wSheet.getRange("A1:J1").setFontWeight("bold").setBackground("#3B66F5").setFontColor("#FFFFFF");
    wSheet.setFrozenRows(1);
  }

  // 3. Aba de Histórico de Peso
  let pSheet = ss.getSheetByName(SHEET_WEIGHTS);
  if (!pSheet) {
    pSheet = ss.insertSheet(SHEET_WEIGHTS);
    pSheet.appendRow([
      "ID_Pesagem",
      "Data",
      "Email",
      "Nome",
      "Peso_kg",
      "IMC",
      "Fase",
      "Observacao"
    ]);
    pSheet.getRange("A1:H1").setFontWeight("bold").setBackground("#06B6D4").setFontColor("#0B0F17");
    pSheet.setFrozenRows(1);
  }

  return { ss, uSheet, wSheet, pSheet };
}

/* ------------------------------------------------------------------------ */
/* Utilidades                                                                */
/* ------------------------------------------------------------------------ */

function jsonResponse(obj) {
  return ContentService
    .createTextOutput(JSON.stringify(obj))
    .setMimeType(ContentService.MimeType.JSON);
}

/**
 * Texto vindo do cliente que vai para uma célula: remove =, +, -, @ (e TAB/CR) do
 * início, para a Planilha nunca interpretar o conteúdo como fórmula. Números passam direto.
 */
function textCell_(value) {
  if (typeof value !== "string") return value;
  return value.replace(/^[=+\-@\t\r\s]+/, "");
}

function numCell_(value, fallback) {
  if (value === "" || value === null || value === undefined) return fallback;
  const n = Number(value);
  return Number.isFinite(n) ? n : fallback;
}

function isPlainObject_(value) {
  return Boolean(value && typeof value === "object" && !Array.isArray(value));
}

function sanitizeState_(state) {
  if (state === null || state === undefined) return {};
  if (!isPlainObject_(state)) {
    throw new Error("INVALID_STATE:Estado inválido.");
  }
  const clean = {};
  const keys = Object.keys(state);
  for (let i = 0; i < keys.length; i++) {
    const k = keys[i];
    if (ACCOUNT_FIELDS_.indexOf(k) === -1) clean[k] = state[k];
  }
  return clean;
}

function getAdminEmail_() {
  return String(PropertiesService.getScriptProperties().getProperty("ADMIN_EMAIL") || "")
    .trim()
    .toLowerCase();
}

function isAdminEmail_(email) {
  const admin = getAdminEmail_();
  return Boolean(admin) && email === admin;
}

function isValidEmail_(email) {
  if (!email || email.length > 254) return false;
  if (/^[=+\-@\t\r\s]/.test(email)) return false;
  return /^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email);
}

/* --- Limite de tentativas de PIN ---------------------------------------- */

function failKey_(email) {
  const digest = Utilities.computeDigest(Utilities.DigestAlgorithm.SHA_256, email);
  return "fail_" + Utilities.base64EncodeWebSafe(digest);
}

function isLockedOut_(email) {
  const count = Number(CacheService.getScriptCache().get(failKey_(email)) || 0);
  return count >= MAX_FAILED_ATTEMPTS;
}

function registerFailedAttempt_(email) {
  const cache = CacheService.getScriptCache();
  const key = failKey_(email);
  const count = Number(cache.get(key) || 0) + 1;
  cache.put(key, String(count), LOCKOUT_SECONDS);
}

function clearFailedAttempts_(email) {
  CacheService.getScriptCache().remove(failKey_(email));
}

/* --- Verificação do PIN (v2 com segredo no servidor) -------------------- */

const PIN_V2_PREFIX = "v2$";
const PIN_V2_FORMAT = /^v2_[0-9a-f]{64}$/;

function hasAnyV2Account_(uSheet) {
  if (!uSheet) return false;
  const lastRow = uSheet.getLastRow();
  if (lastRow < 2) return false;
  const creds = uSheet.getRange(2, 3, lastRow - 1, 1).getValues();
  for (let i = 0; i < creds.length; i++) {
    if (String(creds[i][0] || "").trim().indexOf(PIN_V2_PREFIX) === 0) return true;
  }
  return false;
}

/** Segredo do servidor, criado na primeira necessidade e guardado nas Propriedades do script. */
function getPepper_(uSheet) {
  const props = PropertiesService.getScriptProperties();
  let pepper = props.getProperty("PIN_PEPPER");
  if (!pepper) {
    if (hasAnyV2Account_(uSheet)) {
      throw new Error("PIN_PEPPER_MISSING:Configuração PIN_PEPPER ausente no servidor. Restaure a propriedade antes de autenticar contas v2.");
    }
    pepper = Utilities.getUuid() + Utilities.getUuid() + Utilities.getUuid();
    props.setProperty("PIN_PEPPER", pepper);
  }
  return pepper;
}

/** O que fica na planilha: não dá para refazer o PIN nem a chave a partir disto sem o segredo. */
function hashStoredPin_(email, pinHashV2, uSheet) {
  const digest = Utilities.computeDigest(
    Utilities.DigestAlgorithm.SHA_256,
    getPepper_(uSheet) + ":" + email + ":" + pinHashV2
  );
  return PIN_V2_PREFIX + Utilities.base64EncodeWebSafe(digest);
}

function safeEqual_(a, b) {
  a = String(a);
  b = String(b);
  let diff = a.length === b.length ? 0 : 1;
  const len = Math.max(a.length, b.length);
  for (let i = 0; i < len; i++) {
    diff |= (a.charCodeAt(i) || 0) ^ (b.charCodeAt(i) || 0);
  }
  return diff === 0;
}

/**
 * @returns {{ok:boolean, needV2?:boolean, upgradeTo?:string}}
 *  - ok:true com upgradeTo: conta antiga confirmada pela chave antiga e o app mandou a nova: migrar.
 */
function verifyPin_(storedCredential, email, pinHash, pinHashV2, uSheet) {
  const stored = String(storedCredential || "").trim();
  if (stored.indexOf(PIN_V2_PREFIX) === 0) {
    if (!pinHashV2) return { ok: false, needV2: true };
    return { ok: safeEqual_(stored, hashStoredPin_(email, pinHashV2, uSheet)) };
  }
  if (!safeEqual_(stored, pinHash)) return { ok: false };
  return pinHashV2 ? { ok: true, upgradeTo: hashStoredPin_(email, pinHashV2, uSheet) } : { ok: true };
}

const NEED_V2_MESSAGE =
  "Sua conta foi atualizada para um PIN mais seguro. Entre novamente com e-mail e PIN para continuar sincronizando.";

const NEED_V2_NEW_ACCOUNT_MESSAGE =
  "Para criar uma nova conta é necessário usar HTTPS e um navegador atualizado (PIN v2).";

const LOCKED_MESSAGE =
  "Muitas tentativas de PIN incorreto para este e-mail. Aguarde 15 minutos e tente novamente.";

const CORRUPT_STATE_MESSAGE =
  "Os dados desta conta na planilha estão corrompidos. Nada foi sobrescrito.";

/* --- Estado do usuário em pedaços (colunas L em diante) ----------------- */

/** Divide o JSON em pedaços de até STATE_CHUNK_SIZE sem cortar um par substituto (emoji). */
function buildStateCells_(state) {
  const cleanState = sanitizeState_(state);
  const json = JSON.stringify(cleanState);
  const cells = [];
  let start = 0;
  while (start < json.length) {
    let end = Math.min(start + STATE_CHUNK_SIZE, json.length);
    if (end < json.length) {
      const code = json.charCodeAt(end - 1);
      if (code >= 0xd800 && code <= 0xdbff) end -= 1; // não separa um par substituto
    }
    const piece = json.slice(start, end);
    // Pedaços 2+ levam "~" na frente: evita que o Sheets trate o início como fórmula/número
    cells.push(cells.length === 0 ? piece : "~" + piece);
    start = end;
  }
  if (cells.length > STATE_MAX_CHUNKS) {
    throw new Error("STATE_TOO_LARGE:Estado grande demais para salvar (" + json.length + " caracteres).");
  }
  while (cells.length < STATE_MAX_CHUNKS) cells.push("");
  return cells;
}

/**
 * Lê o estado de uma linha da aba Usuarios (aceita o formato antigo: JSON inteiro em L).
 * Diferencia células vazias ({ ok:true, state:{} }) de JSON corrompido ({ ok:false, code:"CORRUPT_STATE" }).
 */
function readStateResultFromRow_(row) {
  let json = "";
  for (let c = STATE_COL - 1; c < row.length; c++) {
    const cell = row[c];
    if (cell === "" || cell === null || cell === undefined) break;
    const text = String(cell);
    json += c === STATE_COL - 1 ? text : text.replace(/^~/, "");
  }
  if (!json.trim()) return { ok: true, state: {} };
  try {
    const parsed = JSON.parse(json);
    if (!isPlainObject_(parsed)) return { ok: false, code: "CORRUPT_STATE" };
    return { ok: true, state: sanitizeState_(parsed) };
  } catch (err) {
    return { ok: false, code: "CORRUPT_STATE" };
  }
}

/** Monta a linha completa (11 campos + pedaços do JSON) da aba Usuarios. */
function buildUserRow_(email, name, pinHash, state, nowStr) {
  const cleanState = sanitizeState_(state);
  const levelVal = cleanState.userLevel || (Array.isArray(cleanState.completedWorkouts) && cleanState.completedWorkouts[0] && cleanState.completedWorkouts[0].level) || cleanState.activePlanId || "inic_01";
  return [
    textCell_(email),
    textCell_(name),
    textCell_(pinHash),
    textCell_(cleanState.genderProfile || "Masculino"),
    textCell_(levelVal),
    textCell_(cleanState.activePlanId || "inic_01"),
    numCell_(cleanState.userWeight, textCell_(cleanState.userWeight || "")),
    numCell_(cleanState.userHeight, textCell_(cleanState.userHeight || "")),
    textCell_(cleanState.userGoal || "Definição"),
    Array.isArray(cleanState.completedWorkouts) ? cleanState.completedWorkouts.length : 0,
    nowStr
  ].concat(buildStateCells_(cleanState));
}

/* --- Acesso às linhas ---------------------------------------------------- */

/** Número da linha (1-indexado) do e-mail na aba Usuarios, ou -1. Lê só a coluna A. */
function findUserRow_(uSheet, email) {
  const lastRow = uSheet.getLastRow();
  if (lastRow < 2) return -1;
  const emails = uSheet.getRange(2, 1, lastRow - 1, 1).getValues();
  for (let i = 0; i < emails.length; i++) {
    if (String(emails[i][0]).trim().toLowerCase() === email) return i + 2;
  }
  return -1;
}

function readUserAuthCols_(uSheet, rowIndex) {
  return uSheet.getRange(rowIndex, 1, 1, 3).getValues()[0];
}

function readUserRow_(uSheet, rowIndex) {
  return uSheet.getRange(rowIndex, 1, 1, uSheet.getLastColumn()).getValues()[0];
}

function existingIds_(sheet) {
  const lastRow = sheet.getLastRow();
  const ids = new Set();
  if (lastRow < 2) return ids;
  sheet.getRange(2, 1, lastRow - 1, 1).getValues().forEach(r => ids.add(String(r[0])));
  return ids;
}

function appendRows_(sheet, rows) {
  if (!rows.length) return;
  sheet.getRange(sheet.getLastRow() + 1, 1, rows.length, rows[0].length).setValues(rows);
}

/* ------------------------------------------------------------------------ */
/* Endpoints                                                                 */
/* ------------------------------------------------------------------------ */

function doGet(e) {
  try {
    ensureSheetsStructure();
    const action = (e && e.parameter && e.parameter.action) || "ping";
    if (action === "ping") {
      return jsonResponse({ ok: true, status: "online", message: "Banco Google Planilhas Multi-Usuário Ativo!" });
    }
    return jsonResponse({ ok: true, status: "ready" });
  } catch (err) {
    return jsonResponse({ ok: false, error: "Erro interno ao consultar o servidor." });
  }
}

function doPost(e) {
  const lock = LockService.getScriptLock();
  let locked = false;
  try {
    locked = lock.tryLock(15000);
    if (!locked) {
      return jsonResponse({ ok: false, error: "Servidor ocupado. Tente novamente em instantes." });
    }

    const { uSheet, wSheet, pSheet } = ensureSheetsStructure();
    const rawBody = e && e.postData && e.postData.contents ? e.postData.contents : "{}";
    if (rawBody.length > MAX_BODY_CHARS) {
      return jsonResponse({ ok: false, error: "Dados grandes demais." });
    }
    const body = JSON.parse(rawBody);
    if (!isPlainObject_(body)) {
      return jsonResponse({ ok: false, error: "Corpo da requisição inválido." });
    }
    const action = String(body.action || "").trim();
    const email = String(body.email || "").trim().toLowerCase();
    const pinHash = String(body.pinHash || "").trim();
    const rawV2 = String(body.pinHashV2 || "").trim();
    const pinHashV2 = PIN_V2_FORMAT.test(rawV2) ? rawV2 : "";
    const userName = String(body.userName || email.split("@")[0] || "Atleta").trim().slice(0, 120);

    if (!email || !pinHash) {
      return jsonResponse({ ok: false, error: "E-mail e PIN são obrigatórios." });
    }
    if (!isValidEmail_(email)) {
      return jsonResponse({ ok: false, error: "E-mail inválido." });
    }
    if (pinHash.length > 128 || /^[=+\-@\t\r\s]/.test(pinHash)) {
      return jsonResponse({ ok: false, error: "PIN inválido." });
    }

    const userRowIndex = findUserRow_(uSheet, email);
    const existingAuth = userRowIndex === -1 ? null : readUserAuthCols_(uSheet, userRowIndex);

    // Conta existente: checa bloqueio e PIN usando apenas colunas A:C antes de ler o JSON completo
    if (existingAuth) {
      if (isLockedOut_(email)) {
        return jsonResponse({ ok: false, error: LOCKED_MESSAGE });
      }
      const check = verifyPin_(existingAuth[2], email, pinHash, pinHashV2, uSheet);
      if (check.needV2) {
        // Não é tentativa errada: o aparelho só não tem a chave nova. Não conta para o bloqueio.
        return jsonResponse({ ok: false, code: "NEED_V2", error: NEED_V2_MESSAGE });
      }
      if (!check.ok) {
        registerFailedAttempt_(email);
        return jsonResponse({
          ok: false,
          error: action === "save"
            ? "PIN inválido para atualizar esta conta."
            : "PIN incorreto para este e-mail! Verifique sua senha de 4+ dígitos."
        });
      }
      clearFailedAttempts_(email);
      if (check.upgradeTo) {
        // Migra a conta para o hash protegido (só a célula do PinHash)
        uSheet.getRange(userRowIndex, 3, 1, 1).setValues([[check.upgradeTo]]);
        existingAuth[2] = check.upgradeTo;
      }
    }

    // 1. AÇÃO: LOGIN / RECUPERAR CONTA
    if (action === "login") {
      if (!existingAuth) {
        if (!pinHashV2) {
          return jsonResponse({ ok: false, code: "NEED_V2", error: NEED_V2_NEW_ACCOUNT_MESSAGE });
        }
        const credential = hashStoredPin_(email, pinHashV2, uSheet);
        const initState = sanitizeState_(body.state);
        const serverTs = Math.max(Date.now(), numCell_(initState.updatedAtTimestamp, 0));
        initState.updatedAtTimestamp = serverTs;
        const nowStr = new Date().toLocaleString("pt-BR");
        uSheet.appendRow(buildUserRow_(email, userName, credential, initState, nowStr));
        return jsonResponse({
          ok: true,
          isNewUser: true,
          isAdmin: isAdminEmail_(email),
          updatedAt: serverTs,
          message: "Nova conta criada na Planilha Google!",
          state: initState
        });
      }
      const existingRow = readUserRow_(uSheet, userRowIndex);
      const stateRes = readStateResultFromRow_(existingRow);
      if (!stateRes.ok) {
        return jsonResponse({ ok: false, code: "CORRUPT_STATE", error: CORRUPT_STATE_MESSAGE });
      }
      return jsonResponse({
        ok: true,
        isNewUser: false,
        isAdmin: isAdminEmail_(email),
        userName: existingRow[1] || userName,
        updatedAt: numCell_(stateRes.state.updatedAtTimestamp, 0),
        message: "Dados recuperados da Planilha Google com sucesso!",
        state: stateRes.state
      });
    }

    // 2. AÇÃO: SALVAR / SINCRONIZAR ESTADO COMPLETO
    if (action === "save") {
      if (!existingAuth) {
        return jsonResponse({ ok: false, error: "Conta não encontrada. Faça login primeiro." });
      }
      const existingRow = readUserRow_(uSheet, userRowIndex);
      const storedRes = readStateResultFromRow_(existingRow);
      if (!storedRes.ok) {
        return jsonResponse({ ok: false, code: "CORRUPT_STATE", error: CORRUPT_STATE_MESSAGE });
      }
      const prevTs = numCell_(storedRes.state.updatedAtTimestamp, 0);

      // Outro aparelho salvou depois da última sincronização deste? Não sobrescreve: devolve o estado
      // da planilha para o app unir os dois (ver mergeStates no front-end).
      if (typeof body.baseTimestamp === "number" && prevTs > body.baseTimestamp) {
        return jsonResponse({
          ok: false,
          conflict: true,
          updatedAt: prevTs,
          error: "A planilha tem dados mais novos de outro aparelho.",
          state: storedRes.state
        });
      }

      const state = sanitizeState_(body.state);
      const serverTs = Math.max(Date.now(), prevTs + 1);
      state.updatedAtTimestamp = serverTs;
      const nowStr = new Date().toLocaleString("pt-BR");
      const credential = String(existingAuth[2]);
      const finalName = state.userName || existingAuth[1] || userName;
      const rowValues = buildUserRow_(email, finalName, credential, state, nowStr);

      uSheet.getRange(userRowIndex, 1, 1, rowValues.length).setValues([rowValues]);

      // Sincroniza últimas 15 sessões de treino na aba Historico_Treinos sem duplicar ID_Sessao
      if (Array.isArray(state.completedWorkouts) && state.completedWorkouts.length > 0) {
        const known = existingIds_(wSheet);
        const rows = [];
        state.completedWorkouts.slice(0, 15).reverse().forEach(sess => {
          if (sess && sess.id && !known.has(String(sess.id))) {
            rows.push([
              textCell_(String(sess.id)),
              textCell_(sess.date || nowStr),
              textCell_(email),
              textCell_(state.userName || userName),
              textCell_(sess.level || ""),
              textCell_(sess.planName || ""),
              textCell_(sess.dayTitle || ""),
              numCell_(sess.setsDone, 0),
              numCell_(sess.durationMin, 0),
              numCell_(sess.totalVolume, 0)
            ]);
          }
        });
        appendRows_(wSheet, rows);
      }

      // Sincroniza últimas 15 pesagens na aba Historico_Peso sem duplicar ID_Pesagem
      if (Array.isArray(state.weightTimeline) && state.weightTimeline.length > 0) {
        const known = existingIds_(pSheet);
        const rows = [];
        state.weightTimeline.slice(-15).forEach(wEntry => {
          if (wEntry && wEntry.id && !known.has(String(wEntry.id))) {
            rows.push([
              textCell_(String(wEntry.id)),
              textCell_(wEntry.date || nowStr),
              textCell_(email),
              textCell_(state.userName || userName),
              numCell_(wEntry.weight, ""),
              numCell_(wEntry.bmi, ""),
              textCell_(wEntry.phase || ""),
              textCell_(wEntry.note || "")
            ]);
          }
        });
        appendRows_(pSheet, rows);
      }

      return jsonResponse({
        ok: true,
        updatedAt: serverTs,
        message: "Sincronizado na Planilha Google!"
      });
    }

    return jsonResponse({ ok: false, error: "Ação desconhecida." });
  } catch (err) {
    const msg = String(err && err.message ? err.message : err);
    if (msg.indexOf("PIN_PEPPER_MISSING:") === 0) {
      return jsonResponse({ ok: false, code: "PIN_PEPPER_MISSING", error: msg.slice("PIN_PEPPER_MISSING:".length) });
    }
    if (msg.indexOf("INVALID_STATE:") === 0) {
      return jsonResponse({ ok: false, error: msg.slice("INVALID_STATE:".length) });
    }
    if (msg.indexOf("STATE_TOO_LARGE:") === 0) {
      return jsonResponse({ ok: false, error: msg.slice("STATE_TOO_LARGE:".length) });
    }
    if (err && err.name === "SyntaxError") {
      return jsonResponse({ ok: false, error: "JSON inválido." });
    }
    return jsonResponse({ ok: false, error: "Erro interno ao processar a solicitação." });
  } finally {
    if (locked) lock.releaseLock();
  }
}
