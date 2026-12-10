import { describe, expect, it } from "vitest";
import { contrastRatio, parseChannels, readableOn } from "../src/core/color.js";

const CARD_DARK = [17, 23, 35];
const CARD_LIGHT = [255, 255, 255];

describe("contrastRatio", () => {
  it("preto sobre branco = 21:1 e é simétrico", () => {
    expect(contrastRatio([0, 0, 0], [255, 255, 255])).toBeCloseTo(21, 0);
    expect(contrastRatio([10, 20, 30], [200, 210, 220])).toBeCloseTo(contrastRatio([200, 210, 220], [10, 20, 30]), 6);
  });
});

describe("readableOn", () => {
  it("clareia o azul do tema escuro até passar de 4.5:1", () => {
    const accent = parseChannels("71 114 255");
    expect(contrastRatio(accent, CARD_DARK)).toBeLessThan(4.5); // o problema que motivou a função
    const fg = readableOn(accent, CARD_DARK);
    expect(contrastRatio(fg, CARD_DARK)).toBeGreaterThanOrEqual(4.5);
  });
  it("mantém a cor quando ela já passa", () => {
    expect(readableOn([52, 211, 153], CARD_DARK)).toEqual([52, 211, 153]);
  });
  it("escurece no tema claro", () => {
    const pink = [236, 72, 153];
    const fg = readableOn(pink, CARD_LIGHT);
    expect(contrastRatio(fg, CARD_LIGHT)).toBeGreaterThanOrEqual(4.5);
    expect(fg[0]).toBeLessThan(pink[0]);
  });
  it("qualquer cor de destaque chega ao contraste mínimo", () => {
    for (const hex of ["#10B981", "#3B82F6", "#EC4899", "#8B5CF6", "#F59E0B", "#EF4444", "#06B6D4", "#F43F5E"]) {
      const ch = [1, 3, 5].map(i => parseInt(hex.slice(i, i + 2), 16));
      expect(contrastRatio(readableOn(ch, CARD_DARK), CARD_DARK)).toBeGreaterThanOrEqual(4.5);
      expect(contrastRatio(readableOn(ch, CARD_LIGHT), CARD_LIGHT)).toBeGreaterThanOrEqual(4.5);
    }
  });
});
