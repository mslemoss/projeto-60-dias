import { afterEach, describe, expect, it, vi } from "vitest";
import { isRetryableCloudError, retryDelaySeconds } from "../src/features/cloud-api.js";

describe("retryDelaySeconds", () => {
  it("cresce em dobro e para em 5 minutos", () => {
    expect([0, 1, 2, 3, 4, 5, 9].map(retryDelaySeconds)).toEqual([15, 30, 60, 120, 240, 300, 300]);
  });
});

describe("isRetryableCloudError", () => {
  it("só servidor ocupado vale nova tentativa", () => {
    expect(isRetryableCloudError({ ok: false, error: "Servidor ocupado. Tente novamente em instantes." })).toBe(true);
    expect(isRetryableCloudError({ ok: false, error: "PIN inválido" })).toBe(false);
    expect(isRetryableCloudError({ ok: false, conflict: true, error: "ocupado" })).toBe(false);
    expect(isRetryableCloudError({ ok: true })).toBe(false);
    expect(isRetryableCloudError(null)).toBe(false);
  });
});

describe("callCloud", () => {
  afterEach(() => vi.unstubAllGlobals());
  it("envia a chave antiga, a v2 e o baseTimestamp no corpo", async () => {
    vi.stubGlobal("fetch", vi.fn(async (_url, opts) => ({ ok: true, json: async () => JSON.parse(opts.body) })));
    vi.resetModules();
    vi.doMock("../src/config.js", () => ({ GAS_URL: "https://exemplo/exec" }));
    const { callCloud } = await import("../src/features/cloud-api.js");
    const body = await callCloud("save", { email: "a@b.co", key: "vault_x", keyV2: "v2_" + "a".repeat(64), state: { x: 1 }, baseTimestamp: 123 });
    expect(body).toMatchObject({ action: "save", email: "a@b.co", pinHash: "vault_x", baseTimestamp: 123, state: { x: 1 } });
    expect(body.pinHashV2).toBe("v2_" + "a".repeat(64));
    const noV2 = await callCloud("login", { email: "a@b.co", key: "vault_x" });
    expect(noV2.pinHashV2).toBeUndefined();
    expect(noV2.baseTimestamp).toBeUndefined();
  });

  it("falha explicitamente quando HTTP não é ok (PC-03)", async () => {
    vi.stubGlobal("fetch", vi.fn(async () => ({ ok: false, status: 500, json: async () => ({}) })));
    vi.resetModules();
    vi.doMock("../src/config.js", () => ({ GAS_URL: "https://exemplo/exec" }));
    const { callCloud } = await import("../src/features/cloud-api.js");
    await expect(callCloud("login", { email: "a@b.co", key: "vault_x" })).rejects.toThrow(/HTTP 500/);
  });

  it("aborta a requisição quando excede o timeout (PC-03)", async () => {
    vi.stubGlobal("fetch", vi.fn((_url, opts) => new Promise((_resolve, reject) => {
      opts.signal.addEventListener("abort", () => reject(new Error("aborted")));
    })));
    vi.resetModules();
    vi.doMock("../src/config.js", () => ({ GAS_URL: "https://exemplo/exec" }));
    const { callCloud } = await import("../src/features/cloud-api.js");
    await expect(callCloud("login", { email: "a@b.co", key: "vault_x", timeoutMs: 20 })).rejects.toThrow(/aborted/);
  });
});
