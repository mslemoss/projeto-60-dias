import { beforeEach, describe, expect, it, vi } from "vitest";
import { installDomActions, parseCalls, registerActions, runActionSource } from "../src/core/dom-actions.js";

describe("parseCalls", () => {
  it("lê textos, números e literais", () => {
    expect(parseCalls("fn('a b', 3, -2.5, true, null)")).toEqual([
      { name: "fn", args: [{ lit: "a b" }, { lit: 3 }, { lit: -2.5 }, { lit: true }, { lit: null }] }
    ]);
  });
  it("entende aspas escapadas (nomes de exercício com apóstrofo)", () => {
    expect(parseCalls("openDemo('Rosca D\\'Água')")[0].args[0]).toEqual({ lit: "Rosca D'Água" });
    expect(parseCalls('x("diz \\"oi\\"")')[0].args[0]).toEqual({ lit: 'diz "oi"' });
  });
  it("aceita this.value, this.checked, event e várias chamadas", () => {
    const calls = parseCalls("a(event); b(this.value, this.checked);c()");
    expect(calls.map(c => c.name)).toEqual(["a", "b", "c"]);
    expect(calls[1].args).toEqual([{ ref: "this.value" }, { ref: "this.checked" }]);
  });
  it("aceita chamada sem argumentos e com espaços", () => {
    expect(parseCalls("  fn (  ) ")).toEqual([{ name: "fn", args: [] }]);
  });
  it("RECUSA JavaScript arbitrário", () => {
    for (const bad of [
      "alert(document.cookie)", // referência a variável global
      "fn(window.location)",
      "fn(1+1)",
      "fn(x => x)",
      "fn('a'); fetch('//evil')", // 2ª chamada é parseada, mas só roda se estiver registrada
      "a.b()",
      "fn(this.parentNode)",
      "fn('texto sem fechar)"
    ]) {
      if (bad.startsWith("fn('a'); fetch")) continue;
      expect(() => parseCalls(bad)).toThrow();
    }
  });
});

describe("execução", () => {
  beforeEach(() => {
    document.body.innerHTML = "";
  });

  it("não executa ação que não foi registrada", () => {
    const spy = vi.spyOn(console, "warn").mockImplementation(() => {});
    expect(runActionSource("naoRegistrada()", document.body, null)).toEqual([undefined]);
    expect(spy).toHaveBeenCalled();
    spy.mockRestore();
  });

  it("dispara a ação por clique delegado, inclusive em filho do elemento, e passa this.value", () => {
    const click = vi.fn();
    const change = vi.fn();
    registerActions({ click, change });
    installDomActions(document);
    document.body.innerHTML =
      `<button data-onclick="click('s1', 2, 'Supino')"><i id="icon"></i></button>` +
      `<input id="inp" data-onchange="change('k', this.value)" />`;
    document.getElementById("icon").dispatchEvent(new MouseEvent("click", { bubbles: true }));
    expect(click).toHaveBeenCalledWith("s1", 2, "Supino");
    const inp = document.getElementById("inp");
    inp.value = "42";
    inp.dispatchEvent(new Event("change", { bubbles: true }));
    expect(change).toHaveBeenCalledWith("k", "42");
  });

  it("um erro dentro da ação não derruba o ouvinte", () => {
    const err = vi.spyOn(console, "error").mockImplementation(() => {});
    registerActions({ boom: () => { throw new Error("x"); } });
    expect(() => runActionSource("boom()", document.body, null)).not.toThrow();
    err.mockRestore();
  });
});

describe("sem handlers inline no código-fonte", () => {
  it("HTML e templates usam data-onclick etc., nunca onclick=", async () => {
    const { readdirSync, readFileSync, statSync } = await import("node:fs");
    const { join } = await import("node:path");
    const files = [];
    const walk = dir => {
      for (const name of readdirSync(dir)) {
        const p = join(dir, name);
        if (statSync(p).isDirectory()) walk(p);
        else if (/\.(js|html)$/.test(name)) files.push(p);
      }
    };
    ["src", "partials"].forEach(walk);
    files.push("index.html");
    const offenders = files.filter(f => /(?<![\w-])on(click|change|input|error|keydown|submit)\s*=\s*["']/.test(readFileSync(f, "utf8")) && !f.endsWith("dom-actions.test.js") && !f.endsWith("dom-actions.js"));
    expect(offenders).toEqual([]);
  });
});
