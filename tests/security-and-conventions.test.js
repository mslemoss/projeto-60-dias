import { describe, expect, it } from "vitest";
import { readdirSync, readFileSync, statSync } from "node:fs";
import { join } from "node:path";
import { parseCalls } from "../src/core/dom-actions.js";
import { createUniqueId, escapeActionArg, isStrengthWorkout, sanitizeExternalUrl } from "../src/core/utils.js";
import { validateHiitCustomConfig } from "../src/features/hiit.js";
import { sanitizeImportedBackup } from "../src/features/report/backup.js";

describe("segurança de URLs e argumentos", () => {
  it("sanitizeExternalUrl aceita apenas http(s) e bloqueia javascript:/data:", () => {
    expect(sanitizeExternalUrl("https://youtu.be/abc123")).toBe("https://youtu.be/abc123");
    expect(sanitizeExternalUrl("http://example.com/video")).toBe("http://example.com/video");
    expect(sanitizeExternalUrl("javascript:alert(1)")).toBe("");
    expect(sanitizeExternalUrl("JAVASCRIPT:alert(1)")).toBe("");
    expect(sanitizeExternalUrl("data:text/html,<script>alert(1)</script>")).toBe("");
    expect(sanitizeExternalUrl("vbscript:msgbox(1)")).toBe("");
    expect(sanitizeExternalUrl("não é url")).toBe("");
    expect(sanitizeExternalUrl("")).toBe("");
  });

  it("escapeActionArg preserva aspas e barras corretamente ao passar por parseCalls", () => {
    const raw = "Rosca D'Água \\ Teste";
    const attrDecoded = escapeActionArg(raw)
      .replace(/&amp;/g, "&")
      .replace(/&lt;/g, "<")
      .replace(/&gt;/g, ">")
      .replace(/&quot;/g, '"')
      .replace(/&#39;/g, "'");
    const parsed = parseCalls(`openDemo('${attrDecoded}')`);
    expect(parsed[0].args[0]).toEqual({ lit: raw });
  });
});

describe("validação de backup e regras de domínio", () => {
  it("sanitizeImportedBackup remove credenciais, URLs inseguras e campos desconhecidos", () => {
    const clean = sanitizeImportedBackup({
      completedWorkouts: [{ id: "s1" }, "lixo"],
      weightTimeline: [{ id: "w1", weight: 80 }, { id: "w2", weight: "invalido" }],
      customVideos: {
        Supino: "https://youtu.be/abc",
        Malicioso: "javascript:alert(1)"
      },
      cloudAccountEmail: "atacante@x.com",
      cloudAccountKey: "k1",
      cloudAccountKeyV2: "k2",
      gasWebAppUrl: "https://evil.com",
      campoDesconhecido: 123
    });
    expect(clean.completedWorkouts).toEqual([{ id: "s1" }]);
    expect(clean.weightTimeline).toEqual([{ id: "w1", weight: 80 }]);
    expect(clean.customVideos).toEqual({ Supino: "https://youtu.be/abc" });
    expect(clean.cloudAccountEmail).toBeUndefined();
    expect(clean.cloudAccountKey).toBeUndefined();
    expect(clean.cloudAccountKeyV2).toBeUndefined();
    expect(clean.gasWebAppUrl).toBeUndefined();
    expect(clean.campoDesconhecido).toBeUndefined();
  });

  it("sanitizeImportedBackup rejeita formato inválido", () => {
    expect(() => sanitizeImportedBackup(null)).toThrow();
    expect(() => sanitizeImportedBackup([])).toThrow();
    expect(() => sanitizeImportedBackup({ aleatorio: true })).toThrow();
  });

  it("validateHiitCustomConfig rejeita valores negativos/inválidos", () => {
    expect(validateHiitCustomConfig({ totalMin: 10, exCount: 5, workSec: 30, restSec: -30 }).valid).toBe(false);
    expect(validateHiitCustomConfig({ totalMin: 10, exCount: 0, workSec: 30, restSec: 15 }).valid).toBe(false);
    expect(validateHiitCustomConfig({ totalMin: 1, exCount: 2, workSec: 90, restSec: 10 }).valid).toBe(false);
    expect(validateHiitCustomConfig({ totalMin: 10, exCount: 5, workSec: 30, restSec: 0 })).toMatchObject({ valid: true, roundsCount: 20 });
  });

  it("isStrengthWorkout exclui sessões de HIIT (FE-04) e createUniqueId gera IDs distintos (PC-11)", () => {
    expect(isStrengthWorkout({ planId: "hiit_cardio" })).toBe(false);
    expect(isStrengthWorkout({ planId: "inic_01" })).toBe(true);
    expect(isStrengthWorkout(null)).toBe(false);
    expect(createUniqueId("sess")).not.toBe(createUniqueId("sess"));
  });
});

describe("convenções estáticas PWA e Phosphor", () => {
  const collectFiles = (dir, exts) => {
    const out = [];
    for (const name of readdirSync(dir)) {
      const p = join(dir, name);
      if (statSync(p).isDirectory()) out.push(...collectFiles(p, exts));
      else if (exts.test(name)) out.push(p);
    }
    return out;
  };

  it("index.html e partials usam caminhos relativos ./ para manifest e ícones (FE-03)", () => {
    const files = ["index.html", ...collectFiles("partials", /\.html$/)];
    const offenders = files.filter(f => /(?:href|src)=["']\/(?:manifest\.json|icons\/)/.test(readFileSync(f, "utf8")));
    expect(offenders).toEqual([]);
  });

  it("nenhuma classe ph-* contém letras maiúsculas (FE-08)", () => {
    const files = ["index.html", ...collectFiles("partials", /\.html$/), ...collectFiles("src", /\.js$/)];
    const bad = [];
    for (const f of files) {
      const content = readFileSync(f, "utf8");
      const matches = content.match(/\bph-[a-zA-Z0-9-]*[A-Z][a-zA-Z0-9-]*\b/g);
      if (matches) bad.push(`${f}: ${matches.join(", ")}`);
    }
    expect(bad).toEqual([]);
  });
});
