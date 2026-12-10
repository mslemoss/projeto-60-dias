import autoprefixer from "autoprefixer";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import tailwindcss from "tailwindcss";

const root = fileURLToPath(new URL(".", import.meta.url));

/** Nomes de ícones Phosphor citados no código (classes "ph-nome"), para o CSS levar só esses. */
export function collectUsedIconNames() {
  const used = new Set();
  const visit = target => {
    const full = path.join(root, target);
    if (!fs.existsSync(full)) return;
    if (fs.statSync(full).isDirectory()) {
      fs.readdirSync(full).forEach(name => visit(path.join(target, name)));
    } else if (/\.(js|html)$/.test(full)) {
      for (const m of fs.readFileSync(full, "utf8").matchAll(/\bph-([a-z0-9]+(?:-[a-z0-9]+)*)/g)) used.add(m[1]);
    }
  };
  ["src", "partials", "index.html"].forEach(visit);
  return used;
}

// O pacote traz ~1.500 ícones x 3 pesos (280 KB de CSS). Aqui sobram só os usados no projeto.
// Se um ícone novo for citado no código como "ph-nome", entra sozinho no próximo build.
function prunePhosphor() {
  const used = collectUsedIconNames();
  return {
    postcssPlugin: "prune-phosphor-icons",
    Once(css) {
      const file = ((css.source && css.source.input && css.source.input.file) || "").replace(/\\/g, "/");
      const isPhosphor = file.includes("/@phosphor-icons/web/");
      // Navegadores atuais usam woff2: tirar woff/ttf/svg do @font-face evita empacotar ~10 MB que ninguém baixa
      if (isPhosphor || file.includes("/@fontsource/")) {
        css.walkAtRules("font-face", at => {
          at.walkDecls("src", decl => {
            const woff2 = decl.value.split(/,(?=\s*url)/).find(part => /format\(["']?woff2["']?\)/.test(part));
            if (woff2) decl.value = woff2.trim();
          });
        });
      }
      if (!isPhosphor) return;
      css.walkRules(rule => {
        const m = /^\.ph(?:-bold|-fill)?(?:\.ph)?\.ph-([a-z0-9-]+):before$/.exec(rule.selector.trim());
        if (m && !used.has(m[1])) rule.remove();
      });
    }
  };
}
prunePhosphor.postcss = true;

export default {
  plugins: [
    // Caminho explícito: funciona mesmo se o Vite for iniciado fora da pasta do projeto
    tailwindcss({ config: fileURLToPath(new URL("./tailwind.config.js", import.meta.url)) }),
    autoprefixer(),
    prunePhosphor()
  ]
};
