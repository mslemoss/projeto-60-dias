// Simulador mínimo de Google Apps Script/Sheets para testar apps-script/Code.gs
const fs = require("fs");
const vm = require("vm");
const crypto = require("crypto");
const assert = require("assert");

const path = require("path");
const CODE = process.argv[2] || path.join(__dirname, "../../apps-script/Code.gs");
const V2 = (c) => "v2_" + c.repeat(64).slice(0, 64);

function makeEnv(adminEmail) {
  const sheets = {};
  const cellErrors = [];
  let lockAvailable = true;
  let nowOffsetMs = 0;
  const checkCell = (v) => {
    if (typeof v === "string") {
      if (v.length > 50000) cellErrors.push("célula > 50000 chars (" + v.length + ")");
      if (/^[=+\-@]/.test(v)) cellErrors.push("possível fórmula: " + v.slice(0, 30));
    }
  };
  function Sheet(name) {
    this.name = name; this.data = []; this.maxCols = 26; this.frozen = 0;
  }
  Sheet.prototype.appendRow = function (row) {
    row.forEach(checkCell);
    if (row.length > this.maxCols) throw new Error("appendRow além das colunas (" + row.length + " > " + this.maxCols + ")");
    this.data.push(row.slice());
  };
  Sheet.prototype.getLastRow = function () { return this.data.length; };
  Sheet.prototype.getLastColumn = function () { return this.data.reduce((m, r) => Math.max(m, r.length), 0); };
  Sheet.prototype.getMaxColumns = function () { return this.maxCols; };
  Sheet.prototype.insertColumnsAfter = function (_, n) { this.maxCols += n; };
  Sheet.prototype.setFrozenRows = function () {};
  Sheet.prototype.getRange = function (r, c, nr, nc) {
    const sh = this; nr = nr || 1; nc = nc || 1;
    if (typeof r === "string") return { setFontWeight() { return this; }, setBackground() { return this; }, setFontColor() { return this; } };
    return {
      getValues() {
        const out = [];
        for (let i = 0; i < nr; i++) { const row = []; for (let j = 0; j < nc; j++) { const v = (sh.data[r - 1 + i] || [])[c - 1 + j]; row.push(v === undefined ? "" : v); } out.push(row); }
        return out;
      },
      setValues(vals) {
        vals.forEach((row, i) => {
          if (c - 1 + row.length > sh.maxCols) {
            throw new Error("setValues além das colunas (" + (c - 1 + row.length) + " > " + sh.maxCols + ")");
          }
          row.forEach(checkCell);
          while (sh.data.length < r + i) sh.data.push([]);
          const target = sh.data[r - 1 + i];
          row.forEach((v, j) => { target[c - 1 + j] = v; });
          for (let k = 0; k < target.length; k++) if (target[k] === undefined) target[k] = "";
        });
      }
    };
  };
  const props = adminEmail ? { ADMIN_EMAIL: adminEmail } : {};
  const cacheStore = {};
  const nowMs = () => Date.now() + nowOffsetMs;
  const ctx = {
    SpreadsheetApp: { getActiveSpreadsheet: () => ({
      getSheetByName: (n) => sheets[n] || null,
      insertSheet: (n) => (sheets[n] = new Sheet(n))
    }) },
    ContentService: { MimeType: { JSON: "json" }, createTextOutput: (t) => ({ setMimeType() { return { text: t }; }, text: t }) },
    LockService: { getScriptLock: () => ({ tryLock: () => lockAvailable, waitLock() {}, releaseLock() {} }) },
    CacheService: { getScriptCache: () => ({
      get: (k) => {
        const item = cacheStore[k];
        if (!item) return null;
        if (item.exp <= nowMs()) { delete cacheStore[k]; return null; }
        return item.v;
      },
      put: (k, v, ttlSec) => { cacheStore[k] = { v: String(v), exp: nowMs() + (Number(ttlSec) || 600) * 1000 }; },
      remove: (k) => { delete cacheStore[k]; }
    }) },
    PropertiesService: { getScriptProperties: () => ({
      getProperty: (k) => props[k] || null,
      setProperty: (k, v) => { props[k] = v; },
      deleteProperty: (k) => { delete props[k]; }
    }) },
    Utilities: {
      getUuid: () => crypto.randomUUID(),
      DigestAlgorithm: { SHA_256: "sha256" },
      computeDigest: (_a, s) => [...crypto.createHash("sha256").update(s).digest()],
      // Igual ao Apps Script real: mantém padding "="
      base64EncodeWebSafe: (b) => Buffer.from(b).toString("base64").replace(/\+/g, "-").replace(/\//g, "_")
    },
    Date, JSON, String, Number, Array, Set, Boolean, Math, Error, console
  };
  vm.createContext(ctx);
  vm.runInContext(fs.readFileSync(CODE, "utf8") + "\n;this.doPost=doPost;this.doGet=doGet;", ctx);
  const call = (body) => JSON.parse(ctx.doPost({ postData: { contents: JSON.stringify(body) } }).text);
  const callRaw = (raw) => JSON.parse(ctx.doPost({ postData: { contents: raw } }).text);
  const get = (action) => JSON.parse(ctx.doGet({ parameter: { action } }).text);
  const setLockAvailable = (v) => { lockAvailable = v; };
  const advanceTime = (ms) => { nowOffsetMs += ms; };
  return { call, callRaw, get, sheets, cellErrors, cacheStore, ctx, props, setLockAvailable, advanceTime };
}

let n = 0; const ok = (m) => console.log("ok " + ++n + " - " + m);

// --- 1. Admin e login básico (contas novas exigem pinHashV2)
let E = makeEnv("Admin@Exemplo.com");
let r = E.call({ action: "login", email: "admin@exemplo.com", pinHash: "vault_a_1", pinHashV2: V2("1"), userName: "Adm", state: { activePlanId: "inic_01", completedWorkouts: [] } });
assert(r.ok && r.isNewUser && r.isAdmin === true); ok("novo usuário admin recebe isAdmin=true (ADMIN_EMAIL case-insensitive)");
r = E.call({ action: "login", email: "joao@x.com", pinHash: "vault_j_1", pinHashV2: V2("2"), userName: "Joao", state: {} });
assert(r.ok && r.isNewUser && r.isAdmin === false); ok("usuário comum recebe isAdmin=false");
r = E.call({ action: "login", email: "admin@exemplo.com", pinHash: "vault_a_1", pinHashV2: V2("1") });
assert(r.ok && !r.isNewUser && r.isAdmin === true); ok("login de conta existente do admin => isAdmin=true");
r = E.call({ action: "login", email: "joao@x.com", pinHash: "vault_j_1", pinHashV2: V2("2") });
assert(r.ok && r.isAdmin === false); ok("login de conta existente comum => isAdmin=false");
assert(E.get("ping").ok === true && E.get("ping").status === "online"); ok("doGet ping responde online");

// --- 2. Sem ADMIN_EMAIL configurado ninguém é admin
const E2 = makeEnv(null);
r = E2.call({ action: "login", email: "admin@exemplo.com", pinHash: "vault_a_1", pinHashV2: V2("1"), state: {} });
assert(r.ok && r.isAdmin === false); ok("sem ADMIN_EMAIL ninguém é admin");

// --- 3. PIN errado + bloqueio + TTL do cache
for (let i = 1; i <= 5; i++) {
  r = E.call({ action: "login", email: "joao@x.com", pinHash: "vault_j_ERRADO", pinHashV2: V2("9") });
  assert(!r.ok && /PIN incorreto/.test(r.error), "tentativa " + i);
}
ok("5 PINs errados retornam 'PIN incorreto'");
r = E.call({ action: "login", email: "joao@x.com", pinHash: "vault_j_1", pinHashV2: V2("2") });
assert(!r.ok && /Muitas tentativas/.test(r.error)); ok("6ª tentativa (mesmo com PIN certo) fica bloqueada");
r = E.call({ action: "save", email: "joao@x.com", pinHash: "vault_j_1", pinHashV2: V2("2"), state: {} });
assert(!r.ok && /Muitas tentativas/.test(r.error)); ok("save também fica bloqueado");
r = E.call({ action: "login", email: "admin@exemplo.com", pinHash: "vault_a_1", pinHashV2: V2("1") });
assert(r.ok); ok("bloqueio é por e-mail (outro usuário não é afetado)");
E.advanceTime(15 * 60 * 1000 + 1000);
assert(E.call({ action: "login", email: "joao@x.com", pinHash: "vault_j_1", pinHashV2: V2("2") }).ok); ok("após TTL de 15 min o bloqueio expira");

// reset após sucesso
const E3 = makeEnv(null);
E3.call({ action: "login", email: "a@b.co", pinHash: "vault_x", pinHashV2: V2("3"), state: {} });
for (let i = 0; i < 4; i++) E3.call({ action: "login", email: "a@b.co", pinHash: "errado", pinHashV2: V2("4") });
assert(E3.call({ action: "login", email: "a@b.co", pinHash: "vault_x", pinHashV2: V2("3") }).ok);
for (let i = 0; i < 4; i++) E3.call({ action: "login", email: "a@b.co", pinHash: "errado", pinHashV2: V2("4") });
assert(E3.call({ action: "login", email: "a@b.co", pinHash: "vault_x", pinHashV2: V2("3") }).ok); ok("acerto zera o contador de falhas");

// --- 4. Save + histórico sem duplicar + updatedAt do servidor
const state = {
  userName: "Joao", genderProfile: "Masculino", activePlanId: "inic_01", userWeight: 80, userHeight: 180, userGoal: "Definição",
  completedWorkouts: [1, 2, 3].map(i => ({ id: "s" + i, date: "01/01", level: "Iniciante", planName: "P", dayTitle: "D", setsDone: 10, durationMin: 50, totalVolume: 1000 })),
  weightTimeline: [{ id: "w1", date: "01/01", weight: 80, bmi: 24.7, phase: "Início", note: "ok" }]
};
const E4 = makeEnv(null);
E4.call({ action: "login", email: "joao@x.com", pinHash: "vault_j", pinHashV2: V2("5"), state: {} });
r = E4.call({ action: "save", email: "joao@x.com", pinHash: "vault_j", pinHashV2: V2("5"), state });
assert(r.ok && typeof r.updatedAt === "number" && r.updatedAt > 0);
assert.equal(E4.sheets.Historico_Treinos.data.length, 4); assert.equal(E4.sheets.Historico_Peso.data.length, 2);
r = E4.call({ action: "save", email: "joao@x.com", pinHash: "vault_j", pinHashV2: V2("5"), state });
assert.equal(E4.sheets.Historico_Treinos.data.length, 4); assert.equal(E4.sheets.Historico_Peso.data.length, 2); ok("save grava histórico em lote e não duplica IDs");
assert.equal(E4.sheets.Usuarios.data.length, 2); ok("save atualiza a linha existente (não cria outra)");
const loaded = E4.call({ action: "login", email: "joao@x.com", pinHash: "vault_j", pinHashV2: V2("5") });
const { updatedAtTimestamp: _ignoredTs, ...loadedRest } = loaded.state;
assert.deepEqual(loadedRest, state); ok("login devolve exatamente o estado salvo");
r = E4.call({ action: "save", email: "joao@x.com", pinHash: "errado", pinHashV2: V2("6"), state });
assert(!r.ok && /PIN inválido/.test(r.error)); ok("save com PIN errado é recusado");

// --- 5. Estado grande (> 50.000 chars) em vários pedaços, com emoji na fronteira
const big = { userName: "Joao", activePlanId: "inic_01", completedWorkouts: [], notes: "x".repeat(44998) + "😀" + "y".repeat(120000) + "9".repeat(50000) };
r = E4.call({ action: "save", email: "joao@x.com", pinHash: "vault_j", pinHashV2: V2("5"), state: big });
assert(r.ok, r.error); assert.equal(E4.cellErrors.length, 0, E4.cellErrors.join(";"));
const loadedBig = E4.call({ action: "login", email: "joao@x.com", pinHash: "vault_j", pinHashV2: V2("5") });
const { updatedAtTimestamp: _tsBig, ...bigRest } = loadedBig.state;
assert.deepEqual(bigRest, big); ok("estado de ~215 mil chars salva em pedaços (<50k/célula) e volta idêntico (inclusive emoji)");
r = E4.call({ action: "save", email: "joao@x.com", pinHash: "vault_j", pinHashV2: V2("5"), state: { ...big, notes: "z".repeat(900000) } });
assert(!r.ok); ok("estado/corpo gigante é recusado com erro (sem corromper a linha)");
const loadedBigAfter = E4.call({ action: "login", email: "joao@x.com", pinHash: "vault_j", pinHashV2: V2("5") });
const { updatedAtTimestamp: _tsBig2, ...bigRest2 } = loadedBigAfter.state;
assert.deepEqual(bigRest2, big); ok("linha anterior permanece intacta após o erro");
r = E4.call({ action: "save", email: "joao@x.com", pinHash: "vault_j", pinHashV2: V2("5"), state });
const loadedSmall = E4.call({ action: "login", email: "joao@x.com", pinHash: "vault_j", pinHashV2: V2("5") });
const { updatedAtTimestamp: _tsSmall, ...smallRest } = loadedSmall.state;
assert.deepEqual(smallRest, state); ok("voltar a um estado pequeno limpa os pedaços antigos");

// --- 6. Compatibilidade com linha antiga (JSON inteiro na coluna L)
const E5 = makeEnv(null);
E5.call({ action: "login", email: "z@z.co", pinHash: "vault_z", pinHashV2: V2("7"), state: {} }); // cria abas
E5.sheets.Usuarios.data.push(["velho@x.com", "Velho", "vault_v", "Masculino", "p", "p", 80, 180, "g", 0, "agora", JSON.stringify({ userName: "Velho", a: 1 })]);
r = E5.call({ action: "login", email: "velho@x.com", pinHash: "vault_v" });
assert(r.ok && r.state.a === 1); ok("linha no formato antigo (JSON em L) é lida normalmente");
E5.call({ action: "save", email: "velho@x.com", pinHash: "vault_v", state: { userName: "Velho", a: 2 } });
assert.equal(E5.call({ action: "login", email: "velho@x.com", pinHash: "vault_v" }).state.a, 2); ok("linha antiga é migrada ao salvar");

// --- 7. Injeção de fórmula (incluindo e-mail, números e state não-objeto) — BE-02
const E6 = makeEnv(null);
assert(!E6.call({ action: "login", email: "=1+1@a.com", pinHash: "vault_e", pinHashV2: V2("a") }).ok); ok("e-mail iniciado por '=' é recusado");
E6.call({ action: "login", email: "evil@x.co", pinHash: "vault_e", pinHashV2: V2("a"), userName: "=HYPERLINK(\"http://x\")", state: { activePlanId: "=1+1", userGoal: "@SUM(1)" } });
E6.call({
  action: "save",
  email: "evil@x.co",
  pinHash: "vault_e",
  pinHashV2: V2("a"),
  state: {
    userName: "+cmd",
    userWeight: "=1+1",
    completedWorkouts: [{ id: "=ID", dayTitle: "-x", planName: "@y", setsDone: "=1+1", durationMin: "+5", totalVolume: "-9" }],
    weightTimeline: [{ id: "=w", note: "=2+2", phase: "+p", weight: "=HYPERLINK()", bmi: "@SUM" }]
  }
});
assert.equal(E6.cellErrors.length, 0, E6.cellErrors.join(";")); ok("nenhuma célula (texto ou número) aceita fórmula = + - @");
assert(!E6.call({ action: "save", email: "evil@x.co", pinHash: "vault_e", pinHashV2: V2("a"), state: -1 }).ok);
assert(!E6.call({ action: "save", email: "evil@x.co", pinHash: "vault_e", pinHashV2: V2("a"), state: [] }).ok); ok("state não-objeto é recusado");

// --- 8. Validações, JSON malformado e contenção de lock
assert(!E.call({ action: "login", email: "sem-arroba", pinHash: "x", pinHashV2: V2("a") }).ok); ok("e-mail inválido é recusado");
assert(!E.call({ action: "login", email: "", pinHash: "x" }).ok); ok("e-mail/PIN vazios são recusados");
assert(!E.call({ action: "nada", email: "joao2@x.com", pinHash: "vault" }).ok); ok("ação desconhecida é recusada");
assert(!E.call({ email: "joao@x.com", pinHash: "vault_j_1", pinHashV2: V2("2") }).ok); ok("ação omitida é recusada (sem default morto 'sync')");
const badJson = E.callRaw("{quebrado");
assert(!badJson.ok && /JSON inválido/.test(badJson.error)); ok("JSON malformado devolve erro limpo sem vazar stack");
E.setLockAvailable(false);
const busy = E.call({ action: "login", email: "admin@exemplo.com", pinHash: "vault_a_1", pinHashV2: V2("1") });
assert(!busy.ok && /ocupado/i.test(busy.error)); ok("contenção de ScriptLock retorna 'Servidor ocupado'");
E.setLockAvailable(true);

// --- 9. PIN v2 (segredo no servidor), migração e BE-01/BE-05/BE-07
const E7 = makeEnv(null);
r = E7.call({ action: "login", email: "maria@x.com", pinHash: "vault_m", pinHashV2: V2("a"), state: { cloudAccountKey: "SEGREDO_V1", cloudAccountKeyV2: "SEGREDO_V2", cloudAccountEmail: "maria@x.com", ok: 1 } });
assert(r.ok && r.isNewUser);
const credNew = E7.sheets.Usuarios.data[1][2];
assert(/^v2\$/.test(credNew) && !credNew.includes(V2("a")) && !credNew.includes("vault_m")); ok("conta nova com v2: planilha guarda só o hash com segredo");
const rawJsonColsNew = E7.sheets.Usuarios.data[1].slice(11).join("");
assert(!rawJsonColsNew.includes("SEGREDO_V1") && !rawJsonColsNew.includes("SEGREDO_V2") && !rawJsonColsNew.includes("cloudAccountKey")); ok("BE-01: credenciais nunca são gravadas no JSON da planilha no login");
E7.call({ action: "save", email: "maria@x.com", pinHash: "vault_m", pinHashV2: V2("a"), state: { cloudAccountKey: "SEGREDO_V1", cloudAccountKeyV2: "SEGREDO_V2", x: 2 } });
const rawJsonColsSave = E7.sheets.Usuarios.data[1].slice(11).join("");
assert(!rawJsonColsSave.includes("SEGREDO_V1") && !rawJsonColsSave.includes("SEGREDO_V2") && !rawJsonColsSave.includes("cloudAccountKey")); ok("BE-01: credenciais nunca são gravadas no JSON da planilha no save");
assert(E7.props.PIN_PEPPER && E7.props.PIN_PEPPER.length > 40); ok("segredo (PIN_PEPPER) é gerado nas Propriedades do script");
assert(E7.call({ action: "login", email: "maria@x.com", pinHash: "vault_m", pinHashV2: V2("a") }).ok); ok("login com a chave v2 certa funciona");
r = E7.call({ action: "login", email: "maria@x.com", pinHash: "vault_m", pinHashV2: V2("b") });
assert(!r.ok && /PIN incorreto/.test(r.error)); ok("chave v2 errada é recusada");
r = E7.call({ action: "login", email: "maria@x.com", pinHash: "vault_m" });
assert(!r.ok && r.code === "NEED_V2"); ok("conta migrada sem chave v2 recebe NEED_V2");
for (let i = 0; i < 8; i++) E7.call({ action: "login", email: "maria@x.com", pinHash: "vault_m" });
assert(E7.call({ action: "login", email: "maria@x.com", pinHash: "vault_m", pinHashV2: V2("a") }).ok); ok("NEED_V2 não conta como tentativa errada (não bloqueia)");
r = E7.call({ action: "login", email: "maria@x.com", pinHash: "vault_m", pinHashV2: "v2_curto" });
assert(!r.ok && r.code === "NEED_V2"); ok("chave v2 mal formada é tratada como ausente");

// BE-05: save sem conta existente e conta nova sem v2
r = E7.call({ action: "save", email: "naoexiste@x.com", pinHash: "vault_n", pinHashV2: V2("f"), state: {} });
assert(!r.ok && /login/i.test(r.error)); ok("BE-05: save não cria conta automaticamente sem login");
r = E7.call({ action: "login", email: "semv2@x.com", pinHash: "vault_s", state: {} });
assert(!r.ok && r.code === "NEED_V2"); ok("BE-05: conta nova sem pinHashV2 recebe NEED_V2");

// BE-07: PIN_PEPPER ausente com contas v2 existentes não regenera silenciosamente
const savedPepper = E7.props.PIN_PEPPER;
delete E7.props.PIN_PEPPER;
r = E7.call({ action: "login", email: "maria@x.com", pinHash: "vault_m", pinHashV2: V2("a") });
assert(!r.ok && r.code === "PIN_PEPPER_MISSING");
assert(!E7.props.PIN_PEPPER); ok("BE-07: PIN_PEPPER ausente falha fechado sem regenerar novo segredo");
E7.props.PIN_PEPPER = savedPepper;
assert(E7.call({ action: "login", email: "maria@x.com", pinHash: "vault_m", pinHashV2: V2("a") }).ok); ok("BE-07: restaurar PIN_PEPPER volta a autenticar");

// migração de conta antiga (injetada diretamente na aba Usuarios)
const E8 = makeEnv(null);
E8.call({ action: "login", email: "seed@x.com", pinHash: "vault_seed", pinHashV2: V2("0"), state: {} });
E8.sheets.Usuarios.data.push(["ant@x.com", "Ant", "vault_ant", "Masculino", "inic_01", "inic_01", 80, 180, "Definição", 0, "agora", JSON.stringify({ activePlanId: "inic_01" })]);
r = E8.call({ action: "login", email: "ant@x.com", pinHash: "vault_ERRADO", pinHashV2: V2("c") });
assert(!r.ok); assert.equal(E8.sheets.Usuarios.data[2][2], "vault_ant"); ok("v2 não migra a conta se a chave antiga estiver errada");
r = E8.call({ action: "login", email: "ant@x.com", pinHash: "vault_ant", pinHashV2: V2("c") });
assert(r.ok && !r.isNewUser && r.state.activePlanId === "inic_01"); ok("login com chave antiga certa + v2 entra e preserva os dados");
assert(/^v2\$/.test(E8.sheets.Usuarios.data[2][2]) && E8.sheets.Usuarios.data[2].slice(11).join("").includes("inic_01")); ok("conta é migrada para v2 sem tocar no estado salvo");
assert(!E8.call({ action: "login", email: "ant@x.com", pinHash: "vault_ant" }).ok); ok("depois de migrar, a chave antiga sozinha não entra mais");
assert(E8.call({ action: "save", email: "ant@x.com", pinHash: "vault_ant", pinHashV2: V2("c"), state: { userName: "Ant", activePlanId: "inic_02" } }).ok);
assert(/^v2\$/.test(E8.sheets.Usuarios.data[2][2])); ok("save mantém o hash v2 na coluna PinHash");

// --- 10. Conflito de versão entre aparelhos e timestamp monotônico do servidor (BE-04)
const E9 = makeEnv(null);
const l0 = E9.call({ action: "login", email: "c@x.co", pinHash: "vault_c", pinHashV2: V2("d"), state: {} });
assert(typeof l0.updatedAt === "number" && l0.updatedAt > 0);
const s1 = E9.call({ action: "save", email: "c@x.co", pinHash: "vault_c", pinHashV2: V2("d"), state: { updatedAtTimestamp: 100, completedWorkouts: [{ id: "a" }] }, baseTimestamp: l0.updatedAt });
assert(s1.ok && s1.updatedAt > l0.updatedAt);
r = E9.call({ action: "save", email: "c@x.co", pinHash: "vault_c", pinHashV2: V2("d"), state: { updatedAtTimestamp: 150, completedWorkouts: [] }, baseTimestamp: 50 });
assert(!r.ok && r.conflict === true && r.updatedAt === s1.updatedAt && r.state.completedWorkouts.length === 1); ok("save com base antiga devolve conflict, updatedAt e estado da planilha");
assert.equal(E9.call({ action: "login", email: "c@x.co", pinHash: "vault_c", pinHashV2: V2("d") }).state.updatedAtTimestamp, s1.updatedAt); ok("em conflito nada é sobrescrito");
const s2 = E9.call({ action: "save", email: "c@x.co", pinHash: "vault_c", pinHashV2: V2("d"), state: { updatedAtTimestamp: 1, completedWorkouts: [{ id: "a" }, { id: "b" }] }, baseTimestamp: s1.updatedAt });
assert(s2.ok && s2.updatedAt > s1.updatedAt); ok("BE-04: save com relógio regredido do cliente mantém updatedAt monotônico do servidor");
assert(E9.call({ action: "save", email: "c@x.co", pinHash: "vault_c", pinHashV2: V2("d"), state: { updatedAtTimestamp: 300 } }).ok); ok("clientes antigos (sem baseTimestamp) continuam salvando como antes");

// --- 11. BE-03: JSON corrompido na planilha não vira {} silencioso
const E10 = makeEnv(null);
E10.call({ action: "login", email: "cor@x.co", pinHash: "vault_cor", pinHashV2: V2("e"), state: { a: 1 } });
E10.sheets.Usuarios.data[1][11] = "{json_corrompido";
r = E10.call({ action: "login", email: "cor@x.co", pinHash: "vault_cor", pinHashV2: V2("e") });
assert(!r.ok && r.code === "CORRUPT_STATE"); ok("BE-03: login com JSON corrompido retorna CORRUPT_STATE");
r = E10.call({ action: "save", email: "cor@x.co", pinHash: "vault_cor", pinHashV2: V2("e"), state: { a: 2 } });
assert(!r.ok && r.code === "CORRUPT_STATE");
assert.equal(E10.sheets.Usuarios.data[1][11], "{json_corrompido"); ok("BE-03: save não sobrescreve célula corrompida");

console.log("\nTODOS OS " + n + " TESTES PASSARAM");
