// Simulador mínimo de Google Apps Script/Sheets para testar apps-script/Code.gs
const fs = require("fs");
const vm = require("vm");
const crypto = require("crypto");
const assert = require("assert");

const path = require("path");
const CODE = process.argv[2] || path.join(__dirname, "../../apps-script/Code.gs");
function makeEnv(adminEmail) {
  const sheets = {};
  const cellErrors = [];
  const checkCell = (v) => {
    if (typeof v === "string") {
      if (v.length > 50000) cellErrors.push("célula > 50000 chars (" + v.length + ")");
      if (/^[=+\-@]/.test(v)) cellErrors.push("possível fórmula: " + v.slice(0, 30));
    }
  };
  let maxCols = 26;
  function Sheet(name) {
    this.name = name; this.data = []; this.maxCols = 26; this.frozen = 0;
  }
  Sheet.prototype.appendRow = function (row) { row.forEach(checkCell); this.data.push(row.slice()); if (row.length > this.maxCols) throw new Error("appendRow além das colunas"); };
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
  const ctx = {
    SpreadsheetApp: { getActiveSpreadsheet: () => ({
      getSheetByName: (n) => sheets[n] || null,
      insertSheet: (n) => (sheets[n] = new Sheet(n))
    }) },
    ContentService: { MimeType: { JSON: "json" }, createTextOutput: (t) => ({ setMimeType() { return { text: t }; }, text: t }) },
    LockService: { getScriptLock: () => ({ tryLock: () => true, waitLock() {}, releaseLock() {} }) },
    CacheService: { getScriptCache: () => ({ get: (k) => cacheStore[k] || null, put: (k, v) => { cacheStore[k] = v; }, remove: (k) => { delete cacheStore[k]; } }) },
    PropertiesService: { getScriptProperties: () => ({ getProperty: (k) => props[k] || null, setProperty: (k, v) => { props[k] = v; } }) },
    Utilities: { getUuid: () => crypto.randomUUID(), DigestAlgorithm: { SHA_256: "sha256" }, computeDigest: (a, s) => [...crypto.createHash("sha256").update(s).digest()], base64EncodeWebSafe: (b) => Buffer.from(b).toString("base64url") },
    Date, JSON, String, Number, Array, Set, Boolean, Math, Error, console
  };
  vm.createContext(ctx);
  vm.runInContext(fs.readFileSync(CODE, "utf8") + "\n;this.doPost=doPost;this.doGet=doGet;", ctx);
  const call = (body) => JSON.parse(ctx.doPost({ postData: { contents: JSON.stringify(body) } }).text);
  return { call, sheets, cellErrors, cacheStore, ctx, props };
}

let n = 0; const ok = (m) => console.log("ok " + ++n + " - " + m);

// --- 1. Admin e login básico
let E = makeEnv("Admin@Exemplo.com");
let r = E.call({ action: "login", email: "admin@exemplo.com", pinHash: "vault_a_1", userName: "Adm", state: { activePlanId: "inic_01", completedWorkouts: [] } });
assert(r.ok && r.isNewUser && r.isAdmin === true); ok("novo usuário admin recebe isAdmin=true (ADMIN_EMAIL case-insensitive)");
r = E.call({ action: "login", email: "joao@x.com", pinHash: "vault_j_1", userName: "Joao", state: {} });
assert(r.ok && r.isNewUser && r.isAdmin === false); ok("usuário comum recebe isAdmin=false");
r = E.call({ action: "login", email: "admin@exemplo.com", pinHash: "vault_a_1" });
assert(r.ok && !r.isNewUser && r.isAdmin === true); ok("login de conta existente do admin => isAdmin=true");
r = E.call({ action: "login", email: "joao@x.com", pinHash: "vault_j_1" });
assert(r.ok && r.isAdmin === false); ok("login de conta existente comum => isAdmin=false");

// --- 2. Sem ADMIN_EMAIL configurado ninguém é admin
const E2 = makeEnv(null);
r = E2.call({ action: "login", email: "admin@exemplo.com", pinHash: "vault_a_1", state: {} });
assert(r.ok && r.isAdmin === false); ok("sem ADMIN_EMAIL ninguém é admin");

// --- 3. PIN errado + bloqueio
for (let i = 1; i <= 5; i++) {
  r = E.call({ action: "login", email: "joao@x.com", pinHash: "vault_j_ERRADO" });
  assert(!r.ok && /PIN incorreto/.test(r.error), "tentativa " + i);
}
ok("5 PINs errados retornam 'PIN incorreto'");
r = E.call({ action: "login", email: "joao@x.com", pinHash: "vault_j_1" });
assert(!r.ok && /Muitas tentativas/.test(r.error)); ok("6ª tentativa (mesmo com PIN certo) fica bloqueada");
r = E.call({ action: "save", email: "joao@x.com", pinHash: "vault_j_1", state: {} });
assert(!r.ok && /Muitas tentativas/.test(r.error)); ok("save também fica bloqueado");
r = E.call({ action: "login", email: "admin@exemplo.com", pinHash: "vault_a_1" });
assert(r.ok); ok("bloqueio é por e-mail (outro usuário não é afetado)");
// reset após sucesso
const E3 = makeEnv(null);
E3.call({ action: "login", email: "a@b.co", pinHash: "vault_x", state: {} });
for (let i = 0; i < 4; i++) E3.call({ action: "login", email: "a@b.co", pinHash: "errado" });
assert(E3.call({ action: "login", email: "a@b.co", pinHash: "vault_x" }).ok);
for (let i = 0; i < 4; i++) E3.call({ action: "login", email: "a@b.co", pinHash: "errado" });
assert(E3.call({ action: "login", email: "a@b.co", pinHash: "vault_x" }).ok); ok("acerto zera o contador de falhas");

// --- 4. Save + histórico sem duplicar
const state = {
  userName: "Joao", genderProfile: "Masculino", activePlanId: "inic_01", userWeight: 80, userHeight: 180, userGoal: "Definição",
  completedWorkouts: [1, 2, 3].map(i => ({ id: "s" + i, date: "01/01", level: "Iniciante", planName: "P", dayTitle: "D", setsDone: 10, durationMin: 50, totalVolume: 1000 })),
  weightTimeline: [{ id: "w1", date: "01/01", weight: 80, bmi: 24.7, phase: "Início", note: "ok" }]
};
const E4 = makeEnv(null);
E4.call({ action: "login", email: "joao@x.com", pinHash: "vault_j", state: {} });
r = E4.call({ action: "save", email: "joao@x.com", pinHash: "vault_j", state });
assert(r.ok); assert.equal(E4.sheets.Historico_Treinos.data.length, 4); assert.equal(E4.sheets.Historico_Peso.data.length, 2);
r = E4.call({ action: "save", email: "joao@x.com", pinHash: "vault_j", state });
assert.equal(E4.sheets.Historico_Treinos.data.length, 4); assert.equal(E4.sheets.Historico_Peso.data.length, 2); ok("save grava histórico em lote e não duplica IDs");
assert.equal(E4.sheets.Usuarios.data.length, 2); ok("save atualiza a linha existente (não cria outra)");
r = E4.call({ action: "login", email: "joao@x.com", pinHash: "vault_j" });
assert.deepEqual(r.state, state); ok("login devolve exatamente o estado salvo");
r = E4.call({ action: "save", email: "joao@x.com", pinHash: "errado", state });
assert(!r.ok && /PIN inválido/.test(r.error)); ok("save com PIN errado é recusado");

// --- 5. Estado grande (> 50.000 chars) em vários pedaços, com emoji na fronteira
const big = { userName: "Joao", activePlanId: "inic_01", completedWorkouts: [], notes: "x".repeat(44998) + "😀" + "y".repeat(120000) + "9".repeat(50000) };
r = E4.call({ action: "save", email: "joao@x.com", pinHash: "vault_j", state: big });
assert(r.ok, r.error); assert.equal(E4.cellErrors.length, 0, E4.cellErrors.join(";"));
r = E4.call({ action: "login", email: "joao@x.com", pinHash: "vault_j" });
assert.deepEqual(r.state, big); ok("estado de ~215 mil chars salva em pedaços (<50k/célula) e volta idêntico (inclusive emoji)");
r = E4.call({ action: "save", email: "joao@x.com", pinHash: "vault_j", state: { ...big, notes: "z".repeat(900000) } });
assert(!r.ok); ok("estado/corpo gigante é recusado com erro (sem corromper a linha)");
r = E4.call({ action: "login", email: "joao@x.com", pinHash: "vault_j" });
assert.deepEqual(r.state, big); ok("linha anterior permanece intacta após o erro");
r = E4.call({ action: "save", email: "joao@x.com", pinHash: "vault_j", state });
r = E4.call({ action: "login", email: "joao@x.com", pinHash: "vault_j" });
assert.deepEqual(r.state, state); ok("voltar a um estado pequeno limpa os pedaços antigos");

// --- 6. Compatibilidade com linha antiga (JSON inteiro na coluna L)
const E5 = makeEnv(null);
E5.call({ action: "login", email: "z@z.co", pinHash: "vault_z", state: {} }); // cria abas
E5.sheets.Usuarios.data.push(["velho@x.com", "Velho", "vault_v", "Masculino", "p", "p", 80, 180, "g", 0, "agora", JSON.stringify({ userName: "Velho", a: 1 })]);
r = E5.call({ action: "login", email: "velho@x.com", pinHash: "vault_v" });
assert(r.ok && r.state.a === 1); ok("linha no formato antigo (JSON em L) é lida normalmente");
E5.call({ action: "save", email: "velho@x.com", pinHash: "vault_v", state: { userName: "Velho", a: 2 } });
assert.equal(E5.call({ action: "login", email: "velho@x.com", pinHash: "vault_v" }).state.a, 2); ok("linha antiga é migrada ao salvar");

// --- 7. Injeção de fórmula
const E6 = makeEnv(null);
E6.call({ action: "login", email: "evil@x.co", pinHash: "vault_e", userName: "=HYPERLINK(\"http://x\")", state: { activePlanId: "=1+1", userGoal: "@SUM(1)" } });
E6.call({ action: "save", email: "evil@x.co", pinHash: "vault_e", state: { userName: "+cmd", completedWorkouts: [{ id: "=ID", dayTitle: "-x", planName: "@y" }], weightTimeline: [{ id: "=w", note: "=2+2", phase: "+p" }] } });
assert.equal(E6.cellErrors.length, 0, E6.cellErrors.join(";")); ok("nenhuma célula de texto começa com = + - @ (injeção de fórmula)");

// --- 8. Validações
assert(!E.call({ action: "login", email: "sem-arroba", pinHash: "x" }).ok); ok("e-mail inválido é recusado");
assert(!E.call({ action: "login", email: "", pinHash: "x" }).ok); ok("e-mail/PIN vazios são recusados");
assert(!E.call({ action: "nada", email: "joao2@x.com", pinHash: "vault" }).ok); ok("ação desconhecida é recusada");

// --- 9. PIN v2 (segredo no servidor) e migração
const V2 = (c) => "v2_" + c.repeat(64).slice(0, 64);
const E7 = makeEnv(null);
r = E7.call({ action: "login", email: "maria@x.com", pinHash: "vault_m", pinHashV2: V2("a"), state: {} });
assert(r.ok && r.isNewUser);
const credNew = E7.sheets.Usuarios.data[1][2];
assert(/^v2\$/.test(credNew) && !credNew.includes(V2("a")) && !credNew.includes("vault_m")); ok("conta nova com v2: planilha guarda só o hash com segredo (nem a chave v2 nem a antiga)");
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

// migração de conta antiga
const E8 = makeEnv(null);
E8.call({ action: "login", email: "ant@x.com", pinHash: "vault_ant", state: { activePlanId: "inic_01" } });
assert.equal(E8.sheets.Usuarios.data[1][2], "vault_ant"); ok("cliente antigo (sem v2) continua guardando a chave antiga");
r = E8.call({ action: "login", email: "ant@x.com", pinHash: "vault_ERRADO", pinHashV2: V2("c") });
assert(!r.ok); assert.equal(E8.sheets.Usuarios.data[1][2], "vault_ant"); ok("v2 não migra a conta se a chave antiga estiver errada");
r = E8.call({ action: "login", email: "ant@x.com", pinHash: "vault_ant", pinHashV2: V2("c") });
assert(r.ok && !r.isNewUser && r.state.activePlanId === "inic_01"); ok("login com chave antiga certa + v2 entra e preserva os dados");
assert(/^v2\$/.test(E8.sheets.Usuarios.data[1][2]) && E8.sheets.Usuarios.data[1].slice(11).join("").includes("inic_01")); ok("conta é migrada para v2 sem tocar no estado salvo");
assert(!E8.call({ action: "login", email: "ant@x.com", pinHash: "vault_ant" }).ok); ok("depois de migrar, a chave antiga sozinha não entra mais");
assert(E8.call({ action: "save", email: "ant@x.com", pinHash: "vault_ant", pinHashV2: V2("c"), state: { userName: "Ant", activePlanId: "inic_02" } }).ok);
assert(/^v2\$/.test(E8.sheets.Usuarios.data[1][2])); ok("save mantém o hash v2 na coluna PinHash");

// --- 10. Conflito de versão entre aparelhos
const E9 = makeEnv(null);
E9.call({ action: "login", email: "c@x.co", pinHash: "vault_c", state: {} });
assert(E9.call({ action: "save", email: "c@x.co", pinHash: "vault_c", state: { updatedAtTimestamp: 100, completedWorkouts: [{ id: "a" }] }, baseTimestamp: 0 }).ok);
r = E9.call({ action: "save", email: "c@x.co", pinHash: "vault_c", state: { updatedAtTimestamp: 150, completedWorkouts: [] }, baseTimestamp: 50 });
assert(!r.ok && r.conflict === true && r.state.completedWorkouts.length === 1); ok("save com base antiga devolve conflict e o estado da planilha");
assert.equal(E9.call({ action: "login", email: "c@x.co", pinHash: "vault_c" }).state.updatedAtTimestamp, 100); ok("em conflito nada é sobrescrito");
assert(E9.call({ action: "save", email: "c@x.co", pinHash: "vault_c", state: { updatedAtTimestamp: 200, completedWorkouts: [{ id: "a" }, { id: "b" }] }, baseTimestamp: 100 }).ok); ok("save com a base atual é aceito");
assert(E9.call({ action: "save", email: "c@x.co", pinHash: "vault_c", state: { updatedAtTimestamp: 300 } }).ok); ok("clientes antigos (sem baseTimestamp) continuam salvando como antes");

console.log("\nTODOS OS " + n + " TESTES PASSARAM");
