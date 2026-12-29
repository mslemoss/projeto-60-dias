import { beforeEach, describe, expect, it } from "vitest";
import { handleDialogKeydown, installDialogA11y } from "../src/core/a11y.js";

const key = (k, extra = {}) => new KeyboardEvent("keydown", { key: k, bubbles: true, cancelable: true, ...extra });

describe("diálogos acessíveis", () => {
  let closed;
  beforeEach(() => {
    closed = 0;
    document.body.innerHTML = `
      <button id="opener">abrir</button>
      <div id="dlg" role="dialog" class="hidden">
        <button id="first">a</button><input id="mid"/><button id="last" data-onclick="closeDlg()">fechar</button>
      </div>
      <div id="locked" role="dialog" data-no-escape class="hidden"><button data-onclick="closeLocked()">x</button></div>`;
    document.getElementById("last").addEventListener("click", () => {
      closed++;
      document.getElementById("dlg").classList.add("hidden");
    });
    installDialogA11y(document);
  });

  it("Esc aciona o botão de fechar do diálogo aberto", () => {
    document.getElementById("dlg").classList.remove("hidden");
    const e = key("Escape");
    handleDialogKeydown(e);
    expect(closed).toBe(1);
    expect(e.defaultPrevented).toBe(true);
  });

  it("Esc não fecha diálogo marcado data-no-escape", () => {
    document.getElementById("locked").classList.remove("hidden");
    handleDialogKeydown(key("Escape"));
    expect(document.getElementById("locked").classList.contains("hidden")).toBe(false);
  });

  it("Tab no último elemento volta ao primeiro; Shift+Tab no primeiro vai ao último", () => {
    document.getElementById("dlg").classList.remove("hidden");
    document.getElementById("last").focus();
    handleDialogKeydown(key("Tab"));
    expect(document.activeElement.id).toBe("first");
    handleDialogKeydown(key("Tab", { shiftKey: true }));
    expect(document.activeElement.id).toBe("last");
  });

  it("sem diálogo aberto não interfere", () => {
    const e = key("Escape");
    handleDialogKeydown(e);
    expect(e.defaultPrevented).toBe(false);
  });

  it("Tab ignora elementos dentro de <details> fechado", () => {
    document.getElementById("dlg").innerHTML =
      `<button id="openBtn">visivel</button><details><summary id="sum">resumo</summary><button id="insideClosed">oculto</button></details>`;
    document.getElementById("dlg").classList.remove("hidden");
    document.getElementById("sum").focus();
    handleDialogKeydown(key("Tab"));
    expect(document.activeElement.id).toBe("openBtn");
  });
});
