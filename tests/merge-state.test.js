import { describe, expect, it } from "vitest";
import { differsFromCloud, mergeStates, stripAccountFields } from "../src/core/merge-state.js";

const w = (id, isoDate, planId = "inic_01") => ({ id, isoDate, planId, timestamp: Date.parse(isoDate) });

describe("mergeStates", () => {
  it("une treinos feitos em aparelhos diferentes sem perder nenhum", () => {
    const local = { updatedAtTimestamp: 200, completedWorkouts: [w("a", "2026-12-02")], planProgress: { inic_01: { completedSessions: 2, unlocked: true } } };
    const cloud = { updatedAtTimestamp: 100, completedWorkouts: [w("b", "2026-12-01")], planProgress: { inic_01: { completedSessions: 1, unlocked: true } } };
    const m = mergeStates(local, cloud);
    expect(m.completedWorkouts.map(x => x.id)).toEqual(["a", "b"]); // mais recente primeiro
    expect(m.planProgress.inic_01.completedSessions).toBe(3);
  });

  it("não ressuscita treino apagado (lápide)", () => {
    const local = { updatedAtTimestamp: 300, completedWorkouts: [], deletedWorkoutIds: ["x"], planProgress: { inic_01: { completedSessions: 0 } } };
    const cloud = { updatedAtTimestamp: 100, completedWorkouts: [w("x", "2026-12-01")], planProgress: { inic_01: { completedSessions: 1 } } };
    const m = mergeStates(local, cloud);
    expect(m.completedWorkouts).toEqual([]);
    expect(m.planProgress.inic_01.completedSessions).toBe(0);
  });

  it("lápide da nuvem remove treino que ainda existe neste aparelho", () => {
    const local = { updatedAtTimestamp: 100, completedWorkouts: [w("x", "2026-12-01")], planProgress: { inic_01: { completedSessions: 1 } } };
    const cloud = { updatedAtTimestamp: 300, completedWorkouts: [], deletedWorkoutIds: ["x"], planProgress: { inic_01: { completedSessions: 0 } } };
    const m = mergeStates(local, cloud);
    expect(m.completedWorkouts).toEqual([]);
    expect(m.planProgress.inic_01.completedSessions).toBe(0);
  });

  it("perfil e ficha ativa vêm do lado mais recente", () => {
    const m = mergeStates(
      { updatedAtTimestamp: 100, activePlanId: "inic_01", userGoal: "Definição" },
      { updatedAtTimestamp: 500, activePlanId: "inic_02", userGoal: "Ganho de Massa" }
    );
    expect(m.activePlanId).toBe("inic_02");
    expect(m.userGoal).toBe("Ganho de Massa");
    expect(m.updatedAtTimestamp).toBe(500);
  });

  it("a conta do aparelho nunca é trocada pela da nuvem", () => {
    const m = mergeStates(
      { updatedAtTimestamp: 1, cloudAccountEmail: "eu@x.com", cloudAccountKey: "k1" },
      { updatedAtTimestamp: 9, cloudAccountEmail: "outro@x.com", cloudAccountKey: "k2" }
    );
    expect(m.cloudAccountEmail).toBe("eu@x.com");
    expect(m.cloudAccountKey).toBe("k1");
  });

  it("une pesagens e pontos do gráfico de carga e recalcula o recorde", () => {
    const local = {
      updatedAtTimestamp: 200,
      weightTimeline: [{ id: "w1", isoDate: "2026-12-01", weight: 80 }],
      exerciseLoadHistory: { Supino: [{ isoDate: "2026-12-02", weight: 40, reps: 10, date: "02/12/2026" }] },
      exerciseHistory: { Supino: { lastWeight: 40, maxWeight: 40 } }
    };
    const cloud = {
      updatedAtTimestamp: 100,
      weightTimeline: [{ id: "w2", isoDate: "2026-12-05", weight: 79 }],
      exerciseLoadHistory: { Supino: [{ isoDate: "2026-12-04", weight: 50, reps: 8, date: "04/12/2026" }] },
      exerciseHistory: { Supino: { lastWeight: 50, maxWeight: 50 } }
    };
    const m = mergeStates(local, cloud);
    expect(m.weightTimeline.map(x => x.id)).toEqual(["w1", "w2"]);
    expect(m.userWeight).toBe("79");
    expect(m.exerciseHistory.Supino.maxWeight).toBe(50);
    expect(m.exerciseHistory.Supino.lastWeight).toBe(50); // ponto mais recente por data
  });

  it("correção de carga do lado mais novo substitui o ponto errado do outro", () => {
    const local = { updatedAtTimestamp: 300, exerciseLoadHistory: { A: [{ isoDate: "2026-12-02", weight: 100, reps: 10 }] } };
    const cloud = { updatedAtTimestamp: 100, exerciseLoadHistory: { A: [{ isoDate: "2026-12-02", weight: 1000, reps: 10 }] } };
    expect(mergeStates(local, cloud).exerciseHistory.A.maxWeight).toBe(100);
  });

  it("tolera dados ausentes ou malformados", () => {
    expect(() => mergeStates(null, undefined)).not.toThrow();
    expect(() => mergeStates({ completedWorkouts: "x", weightTimeline: 5 }, { planProgress: [] })).not.toThrow();
  });

  it("mescla mapas por chave (substituições, vídeos e logs) e limpa userWeight quando todas as pesagens foram apagadas", () => {
    const local = {
      updatedAtTimestamp: 200,
      userWeight: "80",
      weightTimeline: [],
      deletedWeightIds: ["w1"],
      substitutions: { s1: 10 },
      customVideos: { Supino: "https://youtu.be/a" }
    };
    const cloud = {
      updatedAtTimestamp: 100,
      userWeight: "80",
      weightTimeline: [{ id: "w1", isoDate: "2026-12-01", weight: 80 }],
      substitutions: { s2: 20 },
      customVideos: { Agachamento: "https://youtu.be/b" }
    };
    const m = mergeStates(local, cloud);
    expect(m.substitutions).toEqual({ s1: 10, s2: 20 });
    expect(m.customVideos).toEqual({ Supino: "https://youtu.be/a", Agachamento: "https://youtu.be/b" });
    expect(m.weightTimeline).toEqual([]);
    expect(m.userWeight).toBe("");
  });

  it("preserva lápides locais recentes frente a mais de 300 lápides antigas da nuvem", () => {
    const oldCloud = Array.from({ length: 300 }, (_, i) => `old_${i}`);
    const local = { updatedAtTimestamp: 200, completedWorkouts: [], deletedWorkoutIds: ["recent_local"] };
    const cloud = { updatedAtTimestamp: 100, completedWorkouts: [w("recent_local", "2026-12-10")], deletedWorkoutIds: oldCloud };
    const m = mergeStates(local, cloud);
    expect(m.deletedWorkoutIds).toContain("recent_local");
    expect(m.completedWorkouts).toEqual([]);
  });

  it("stripAccountFields remove credenciais e gasWebAppUrl", () => {
    const cleaned = stripAccountFields({
      userName: "Ana",
      cloudAccountEmail: "a@b.co",
      cloudAccountKey: "k1",
      cloudAccountKeyV2: "k2",
      gasWebAppUrl: "https://x"
    });
    expect(cleaned).toEqual({ userName: "Ana" });
  });
});

describe("differsFromCloud", () => {
  it("é falso quando o merge não acrescentou nada à nuvem", () => {
    const cloud = { updatedAtTimestamp: 100, completedWorkouts: [w("a", "2026-12-01")], planProgress: { inic_01: { completedSessions: 1, unlocked: true, completedAt: null } } };
    const merged = mergeStates({ updatedAtTimestamp: 50, completedWorkouts: [w("a", "2026-12-01")] }, cloud);
    expect(differsFromCloud(merged, cloud)).toBe(false);
  });
  it("é verdadeiro quando este aparelho tinha treino que a nuvem não tem", () => {
    const cloud = { updatedAtTimestamp: 100, completedWorkouts: [] };
    const merged = mergeStates({ updatedAtTimestamp: 50, completedWorkouts: [w("a", "2026-12-01")] }, cloud);
    expect(differsFromCloud(merged, cloud)).toBe(true);
  });
});
