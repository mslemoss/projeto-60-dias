import { beforeEach, afterEach, describe, expect, it, vi } from "vitest";
import { formatDuration, formatSessionDuration, getSessionDurationSeconds } from "../src/core/utils.js";

describe("formatDuration (HH:MM:SS)", () => {
  it("mostra horas, minutos e segundos", () => {
    expect(formatDuration(0)).toBe("00:00:00");
    expect(formatDuration(59)).toBe("00:00:59");
    expect(formatDuration(60)).toBe("00:01:00");
    expect(formatDuration(3725)).toBe("01:02:05");
    expect(formatDuration(10 * 3600 + 5)).toBe("10:00:05");
  });
  it("ignora valores inválidos e negativos", () => {
    expect(formatDuration(-5)).toBe("00:00:00");
    expect(formatDuration(undefined)).toBe("00:00:00");
    expect(formatDuration("abc")).toBe("00:00:00");
    expect(formatDuration(61.9)).toBe("00:01:01");
  });
});

describe("duração de treinos já salvos (formatos antigos)", () => {
  it("usa durationSeconds quando existe", () => {
    expect(formatSessionDuration({ durationSeconds: 3725, durationDisplay: "9:99", durationMin: 5 })).toBe("01:02:05");
  });
  it("lê o formato M:SS da versão anterior", () => {
    expect(getSessionDurationSeconds({ durationDisplay: "52:30", durationMin: 52 })).toBe(52 * 60 + 30);
    expect(formatSessionDuration({ durationDisplay: "75:10" })).toBe("01:15:10");
  });
  it("cai para durationMin nos registros mais antigos", () => {
    expect(formatSessionDuration({ durationMin: 45 })).toBe("00:45:00");
    expect(formatSessionDuration({})).toBe("00:00:00");
  });
});

describe("relógio do treino", () => {
  let state, clock, utils;

  beforeEach(async () => {
    vi.resetModules();
    vi.useFakeTimers({ toFake: ["Date", "setTimeout", "clearTimeout", "setInterval", "clearInterval"] });
    vi.setSystemTime(new Date("2026-12-14T10:00:00"));
    localStorage.clear();
    document.body.innerHTML = `<div id="workoutClockCard"></div><div id="toastContainer"></div>`;
    state = (await import("../src/core/state.js")).appState;
    state.workoutSessionStartTime = null;
    clock = await import("../src/features/workout/session-clock.js");
    utils = await import("../src/core/utils.js");
  });
  afterEach(() => vi.useRealTimers());

  it("antes de iniciar mostra o botão e não conta tempo", () => {
    clock.renderWorkoutClock();
    const html = document.getElementById("workoutClockCard").innerHTML;
    expect(html).toContain('data-onclick="startWorkoutSession()"');
    expect(clock.isWorkoutSessionRunning()).toBe(false);
    expect(clock.getWorkoutElapsedSeconds()).toBe(0);
  });

  it("iniciar grava o início e o relógio avança em HH:MM:SS", () => {
    clock.startWorkoutSession();
    expect(clock.isWorkoutSessionRunning()).toBe(true);
    expect(document.getElementById("workoutClockValue").textContent).toBe("00:00:00");
    vi.advanceTimersByTime(3725 * 1000);
    expect(document.getElementById("workoutClockValue").textContent).toBe(utils.formatDuration(3725));
    expect(document.getElementById("workoutClockValue").textContent).toBe("01:02:05");
  });

  it("iniciar de novo não reinicia a contagem", () => {
    clock.startWorkoutSession();
    vi.advanceTimersByTime(90 * 1000);
    clock.startWorkoutSession();
    expect(clock.getWorkoutElapsedSeconds()).toBe(90);
  });

  it("zerar volta ao botão de iniciar", () => {
    clock.startWorkoutSession();
    vi.advanceTimersByTime(5000);
    clock.resetWorkoutClock();
    expect(clock.isWorkoutSessionRunning()).toBe(false);
    expect(document.getElementById("workoutClockCard").innerHTML).toContain("startWorkoutSession()");
  });

  it("marcar série sem iniciar NÃO inicia o relógio (só avisa)", () => {
    clock.hintStartIfNeeded();
    expect(clock.isWorkoutSessionRunning()).toBe(false);
  });

  it("início de mais de 12 h atrás é descartado ao desenhar", () => {
    state.workoutSessionStartTime = Date.now() - 13 * 3600 * 1000;
    clock.renderWorkoutClock();
    expect(state.workoutSessionStartTime).toBeNull();
    expect(document.getElementById("workoutClockCard").innerHTML).toContain("startWorkoutSession()");
  });

  it("um treino longo (3 h 20 min) mantém o tempo real, sem corte", () => {
    clock.startWorkoutSession();
    vi.advanceTimersByTime((3 * 3600 + 20 * 60) * 1000);
    expect(clock.getWorkoutElapsedSeconds()).toBe(12000);
  });
});
