import { beforeEach, describe, expect, it, vi } from "vitest";

// Regressão: no Modo Foco, "Concluir Todas" recolhia o exercício e "Expandir séries" não abria mais
// (a escolha manual era só invertida, mas o Foco continuava forçando o recolhimento).
describe("recolher/expandir exercício", () => {
  let state, mod;

  beforeEach(async () => {
    vi.resetModules();
    localStorage.clear();
    document.body.innerHTML = "";
    state = (await import("../src/core/state.js")).appState;
    mod = await import("../src/features/workout/active-workout.js");
    state.collapsedSlots = {};
    state.focusMode = false;
    state.activeSessionLogs = { s1: [{ done: true }, { done: true }], s2: [{ done: false }, { done: true }] };
  });

  it("sem Modo Foco, só recolhe por escolha manual", () => {
    expect(mod.isSlotCollapsed("s1", true)).toBe(false);
    mod.flipSlotCollapsed("s1");
    expect(mod.isSlotCollapsed("s1", true)).toBe(true);
    mod.flipSlotCollapsed("s1");
    expect(mod.isSlotCollapsed("s1", true)).toBe(false);
  });

  it("Modo Foco recolhe o exercício concluído, mas dá para expandir e recolher de novo", () => {
    state.focusMode = true;
    expect(mod.isSlotCollapsed("s1", true)).toBe(true); // recolhido sozinho
    mod.flipSlotCollapsed("s1"); // usuário expande
    expect(mod.isSlotCollapsed("s1", true)).toBe(false);
    mod.flipSlotCollapsed("s1"); // e recolhe
    expect(mod.isSlotCollapsed("s1", true)).toBe(true);
  });

  it("Modo Foco não recolhe exercício com série pendente", () => {
    state.focusMode = true;
    expect(mod.isSlotCollapsed("s2", false)).toBe(false);
  });

  it("recolher manualmente um exercício pendente continua funcionando no Foco", () => {
    state.focusMode = true;
    mod.flipSlotCollapsed("s2");
    expect(mod.isSlotCollapsed("s2", false)).toBe(true);
    mod.flipSlotCollapsed("s2");
    expect(mod.isSlotCollapsed("s2", false)).toBe(false);
  });
});
