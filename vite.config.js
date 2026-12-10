import { defineConfig } from "vite";
import fs from "node:fs";
import path from "node:path";
import crypto from "node:crypto";
import subsetFont from "subset-font";

// Fora do pré-cache: formatos de fonte que navegadores modernos não baixam (usam woff2)
// e subconjuntos de alfabetos que o app não usa (só latin / latin-ext)
const LEGACY_FONT_FORMATS = /\.(svg|ttf|woff|eot)$|-(cyrillic|cyrillic-ext|greek|greek-ext|vietnamese|thai)-/i;

/**
 * Includes de HTML em build/dev: <!--@include partials/arquivo.html-->
 * Preserva a indentação do marcador e suporta includes aninhados.
 * Os caminhos são relativos à raiz do projeto (a raiz que o Vite resolveu).
 */
function htmlPartials() {
  let root = process.cwd();
  const expand = (html) =>
    html.replace(/^([ \t]*)<!--@include\s+(\S+?)\s*-->/gm, (_, indent, file) => {
      const content = fs.readFileSync(path.resolve(root, file), "utf8").replace(/\s+$/, "");
      return expand(content)
        .split("\n")
        .map((line) => (line.trim() ? indent + line : line))
        .join("\n");
    });
  return {
    name: "html-partials",
    configResolved(config) {
      root = config.root;
    },
    transformIndexHtml: { order: "pre", handler: expand },
    configureServer(server) {
      const partialsDir = path.resolve(root, "partials");
      server.watcher.add(partialsDir);
      server.watcher.on("change", (file) => {
        if (path.resolve(file).startsWith(partialsDir)) server.ws.send({ type: "full-reload" });
      });
    }
  };
}

/**
 * Preenche public/sw.js com a lista de arquivos gerados (nomes com hash) e um
 * nome de cache derivado dessa lista: toda build nova invalida o cache antigo.
 */
function swPrecache() {
  return {
    name: "sw-precache",
    apply: "build",
    writeBundle(options, bundle) {
      const outDir = options.dir;
      const files = new Set(["./", ...Object.keys(bundle).filter((f) => !LEGACY_FONT_FORMATS.test(f)).map((f) => "./" + f)]);
      const walk = (dir, prefix = "") => {
        for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
          const rel = prefix + entry.name;
          if (entry.isDirectory()) walk(path.join(dir, entry.name), rel + "/");
          else if (rel !== "sw.js" && !LEGACY_FONT_FORMATS.test(rel)) files.add("./" + rel);
        }
      };
      walk(outDir);
      const list = [...files].sort();
      const version = crypto.createHash("sha1").update(list.join("|")).digest("hex").slice(0, 10);
      const swPath = path.join(outDir, "sw.js");
      const sw = fs
        .readFileSync(swPath, "utf8")
        .replace("[/*__PRECACHE_ASSETS__*/]", JSON.stringify(list, null, 2))
        .replace("__CACHE_VERSION__", version);
      fs.writeFileSync(swPath, sw);
    }
  };
}

/**
 * Encolhe as fontes de ícones Phosphor (150 KB cada) para só os glifos que o CSS já podado usa
 * (normalmente ~5 KB cada). Roda só no build; os glifos vêm das regras content: "..." do CSS.
 */
function phosphorFontSubset() {
  return {
    name: "phosphor-font-subset",
    apply: "build",
    async generateBundle(_options, bundle) {
      const codepoints = new Set();
      for (const file of Object.values(bundle)) {
        if (file.type === "asset" && file.fileName.endsWith(".css")) {
          // O minificador pode deixar o glifo como escape (\eb9a) ou já como o caractere
          for (const m of String(file.source).matchAll(/content:\s*"([^"]*)"/g)) {
            const value = m[1].replace(/\\([0-9a-fA-F]{1,6})\s?/g, (_, hex) => String.fromCodePoint(parseInt(hex, 16)));
            for (const ch of value) {
              const cp = ch.codePointAt(0);
              if (cp >= 0xe000 && cp <= 0xf8ff) codepoints.add(cp); // área de uso privado (onde ficam os ícones)
            }
          }
        }
      }
      if (!codepoints.size) return;
      const text = String.fromCodePoint(...codepoints);
      for (const file of Object.values(bundle)) {
        if (file.type === "asset" && /Phosphor[^/]*\.woff2$/.test(file.fileName)) {
          file.source = await subsetFont(Buffer.from(file.source), text, { targetFormat: "woff2" });
        }
      }
    }
  };
}

export default defineConfig({
  base: "./",
  plugins: [htmlPartials(), phosphorFontSubset(), swPrecache()],
  build: { outDir: "dist", sourcemap: false }
});
