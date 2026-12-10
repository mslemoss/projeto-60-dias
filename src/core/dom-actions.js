/**
 * Eventos do HTML sem atributos inline (onclick="...") e sem funções soltas em `window`.
 *
 * O HTML usa data-onclick / data-onchange / data-oninput com o MESMO texto de antes, ex.:
 *   <button data-onclick="toggleSetCheck('s1', 0, 60, 'Supino')">
 * Um único ouvinte no documento lê o atributo, interpreta a chamada com um parser próprio
 * (só aceita nome de função + argumentos literais; nunca executa JavaScript arbitrário) e chama
 * a função registrada com registerActions(). Argumentos aceitos: textos entre aspas, números,
 * true/false/null, this, this.value, this.checked e event.
 *
 * Para criar um novo handler: exporte a função e registre-a em src/expose-globals.js.
 */

const registry = Object.create(null);

export function registerActions(actions) {
  Object.keys(actions).forEach(name => {
    if (typeof actions[name] === "function") registry[name] = actions[name];
  });
}

// Chama uma ação registrada por código (útil entre módulos sem importação circular)
export function callAction(name, ...args) {
  const fn = registry[name];
  return typeof fn === "function" ? fn(...args) : undefined;
}

/* ---------------------------------------------------------------------- */
/* Parser da chamada                                                       */
/* ---------------------------------------------------------------------- */

const ESCAPES = { n: "\n", t: "\t", r: "\r" };

/**
 * "fn('a', 3, this.value); outra()" -> [{ name: "fn", args: [...] }, { name: "outra", args: [] }]
 * Cada argumento: { lit: valor } ou { ref: "this" | "this.value" | "this.checked" | "event" }.
 * Texto inválido => lança Error (o chamador ignora e avisa no console).
 */
export function parseCalls(source) {
  const s = String(source);
  let i = 0;
  const calls = [];

  const skipSpace = () => {
    while (i < s.length && /\s/.test(s[i])) i++;
  };
  const fail = msg => {
    throw new Error(`${msg} (posição ${i}) em: ${s}`);
  };

  function readString() {
    const quote = s[i++];
    let out = "";
    while (i < s.length && s[i] !== quote) {
      if (s[i] === "\\") {
        i++;
        out += ESCAPES[s[i]] || s[i];
      } else {
        out += s[i];
      }
      i++;
    }
    if (s[i] !== quote) fail("Texto sem fechar aspas");
    i++;
    return { lit: out };
  }

  function readArgument() {
    skipSpace();
    const ch = s[i];
    if (ch === "'" || ch === '"') return readString();
    const m = /^(-?\d+(?:\.\d+)?|true|false|null|undefined|this\.value|this\.checked|this|event)(?![\w$.])/.exec(s.slice(i));
    if (!m) fail("Argumento não permitido");
    i += m[0].length;
    const t = m[0];
    if (t === "true") return { lit: true };
    if (t === "false") return { lit: false };
    if (t === "null") return { lit: null };
    if (t === "undefined") return { lit: undefined };
    if (t === "this" || t === "event" || t.startsWith("this.")) return { ref: t };
    return { lit: Number(t) };
  }

  skipSpace();
  while (i < s.length) {
    const m = /^[A-Za-z_$][\w$]*/.exec(s.slice(i));
    if (!m) fail("Nome de função esperado");
    const name = m[0];
    i += name.length;
    skipSpace();
    if (s[i] !== "(") fail("'(' esperado");
    i++;
    const args = [];
    skipSpace();
    if (s[i] !== ")") {
      for (;;) {
        args.push(readArgument());
        skipSpace();
        if (s[i] === ",") {
          i++;
          continue;
        }
        break;
      }
    }
    if (s[i] !== ")") fail("')' esperado");
    i++;
    calls.push({ name, args });
    skipSpace();
    if (s[i] === ";") {
      i++;
      skipSpace();
    }
  }
  return calls;
}

function resolveArg(arg, el, event) {
  if (!("ref" in arg)) return arg.lit;
  if (arg.ref === "event") return event;
  if (arg.ref === "this") return el;
  return el[arg.ref.slice(5)]; // this.value / this.checked
}

const parseCache = new Map();
function parseCached(source) {
  let calls = parseCache.get(source);
  if (!calls) {
    calls = parseCalls(source);
    parseCache.set(source, calls);
  }
  return calls;
}

/** Executa o texto do atributo no elemento. Retorna as promessas/valores das ações chamadas. */
export function runActionSource(source, el, event) {
  let calls;
  try {
    calls = parseCached(source);
  } catch (err) {
    console.warn("[dom-actions]", err.message);
    return [];
  }
  return calls.map(({ name, args }) => {
    const fn = registry[name];
    if (typeof fn !== "function") {
      console.warn(`[dom-actions] ação não registrada: ${name}`);
      return undefined;
    }
    try {
      const result = fn.apply(el, args.map(a => resolveArg(a, el, event)));
      if (result && typeof result.catch === "function") {
        result.catch(err => console.error(`[dom-actions] ${name}:`, err));
      }
      return result;
    } catch (err) {
      console.error(`[dom-actions] ${name}:`, err);
      return undefined;
    }
  });
}

/* ---------------------------------------------------------------------- */
/* Ouvintes no documento                                                   */
/* ---------------------------------------------------------------------- */

// Eventos que borbulham: percorre do alvo até o documento, como o atributo inline fazia
function bubbleListener(eventName) {
  const attr = `data-on${eventName}`;
  return event => {
    for (let el = event.target; el && el.nodeType === 1; el = el.parentElement) {
      if (el.hasAttribute && el.hasAttribute(attr)) {
        runActionSource(el.getAttribute(attr), el, event);
        if (event.cancelBubble) break;
      }
    }
  };
}

let installed = false;
export function installDomActions(doc = document) {
  if (installed) return;
  installed = true;
  ["click", "change", "input"].forEach(name => doc.addEventListener(name, bubbleListener(name)));
  // "error" de imagens não borbulha: precisa da fase de captura
  doc.addEventListener(
    "error",
    event => {
      const el = event.target;
      if (el && el.nodeType === 1 && el.hasAttribute && el.hasAttribute("data-onerror")) {
        runActionSource(el.getAttribute("data-onerror"), el, event);
      }
    },
    true
  );
}
