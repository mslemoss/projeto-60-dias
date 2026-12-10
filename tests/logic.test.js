import { beforeEach, describe, expect, it } from "vitest";
import { escapeHtml, isValidHeightCm, isValidWeightKg, parseDecimal } from "../src/core/utils.js";
import { appState, setAppState } from "../src/core/state.js";
import { recordBodyWeightInTimeline, updateExerciseHistoryRecord } from "../src/core/profile.js";

describe("utils", () => {
  it("parseDecimal aceita vírgula brasileira", () => {
    expect(parseDecimal("78,5")).toBe(78.5);
    expect(parseDecimal(" 80.25 ")).toBe(80.25);
    expect(Number.isNaN(parseDecimal("abc"))).toBe(true);
  });
  it("valida peso e altura em faixas realistas", () => {
    expect(isValidWeightKg("78,5")).toBe(true);
    expect(isValidWeightKg("1")).toBe(false);
    expect(isValidWeightKg("900")).toBe(false);
    expect(isValidHeightCm("175")).toBe(true);
    expect(isValidHeightCm("17")).toBe(false);
  });
  it("escapeHtml neutraliza marcação digitada pelo usuário", () => {
    expect(escapeHtml(`<img src=x onerror="a()">&'`)).toBe("&lt;img src=x onerror=&quot;a()&quot;&gt;&amp;&#39;");
    expect(escapeHtml(null)).toBe("");
  });
});

describe("histórico de carga", () => {
  beforeEach(() => {
    setAppState({ ...appState, exerciseHistory: {}, exerciseLoadHistory: {}, weightTimeline: [], userHeight: "175" });
  });

  it("registra a carga e mantém o recorde mesmo se um dia seguinte for mais leve", () => {
    updateExerciseHistoryRecord("Supino", 60, "10");
    expect(appState.exerciseHistory.Supino).toMatchObject({ lastWeight: 60, maxWeight: 60 });
    expect(appState.exerciseLoadHistory.Supino).toHaveLength(1);
  });

  it("no mesmo dia, o ponto só sobe (série mais pesada vence)", () => {
    updateExerciseHistoryRecord("Supino", 60, "10");
    updateExerciseHistoryRecord("Supino", 50, "12");
    expect(appState.exerciseLoadHistory.Supino[0].weight).toBe(60);
    updateExerciseHistoryRecord("Supino", 70, "8");
    expect(appState.exerciseLoadHistory.Supino[0].weight).toBe(70);
  });

  it("registro manual (overwriteToday) corrige um valor digitado errado e recalcula o recorde", () => {
    updateExerciseHistoryRecord("Supino", 1000, "10");
    updateExerciseHistoryRecord("Supino", 100, "10", true);
    expect(appState.exerciseLoadHistory.Supino[0].weight).toBe(100);
    expect(appState.exerciseHistory.Supino.maxWeight).toBe(100);
  });

  it("ignora carga inválida", () => {
    updateExerciseHistoryRecord("Supino", "abc", "10");
    updateExerciseHistoryRecord("Supino", 0, "10");
    expect(appState.exerciseHistory.Supino).toBeUndefined();
  });
});

describe("pesagens", () => {
  beforeEach(() => {
    setAppState({ ...appState, weightTimeline: [], userHeight: "175", userWeight: "" });
  });
  it("guarda o peso com vírgula e calcula o IMC", () => {
    recordBodyWeightInTimeline("80,5", "Teste");
    expect(appState.weightTimeline[0].weight).toBe(80.5);
    expect(appState.weightTimeline[0].bmi).toBe(26.3);
    expect(appState.userWeight).toBe("80.5");
  });
  it("não duplica o mesmo peso no mesmo dia sem nota nova", () => {
    recordBodyWeightInTimeline(80);
    recordBodyWeightInTimeline(80);
    expect(appState.weightTimeline).toHaveLength(1);
  });
});
