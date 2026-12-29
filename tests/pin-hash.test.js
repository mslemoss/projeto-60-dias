// @vitest-environment node
import { describe, expect, it } from "vitest";
import { buildLegacyVaultKey, derivePinKeyV2, normalizeEmail } from "../src/core/pin-hash.js";

describe("derivePinKeyV2", () => {
  it("gera 'v2_' + 64 hex, estável para o mesmo e-mail e PIN", async () => {
    const a = await derivePinKeyV2("Maria@X.com ", "1234");
    const b = await derivePinKeyV2("maria@x.com", " 1234 ");
    expect(a).toMatch(/^v2_[0-9a-f]{64}$/);
    expect(a).toBe(b); // e-mail normalizado e PIN sem espaços
  });
  it("muda com o PIN e com o e-mail (sal por e-mail)", async () => {
    const base = await derivePinKeyV2("a@x.com", "1234");
    expect(await derivePinKeyV2("a@x.com", "1235")).not.toBe(base);
    expect(await derivePinKeyV2("b@x.com", "1234")).not.toBe(base);
  });
  it("não contém o PIN", async () => {
    expect(await derivePinKeyV2("a@x.com", "987654")).not.toContain("987654");
  });
});

describe("chave legada", () => {
  it("mantém o formato antigo (compatível com contas existentes)", () => {
    const k = buildLegacyVaultKey("Joao@X.com", "1234");
    expect(k).toMatch(/^vault_joao_x_com_[0-9a-f]+$/);
    expect(k).toBe(buildLegacyVaultKey(" joao@x.com", "1234"));
    expect(normalizeEmail(" A@B.C ")).toBe("a@b.c");
  });
  it("preserva '+' no e-mail para não colidir aliases (BE-11)", async () => {
    expect(normalizeEmail("Joao+Treino@gmail.com")).toBe("joao+treino@gmail.com");
    expect(await derivePinKeyV2("joao+treino@gmail.com", "1234")).not.toBe(
      await derivePinKeyV2("joaotreino@gmail.com", "1234")
    );
  });
});
