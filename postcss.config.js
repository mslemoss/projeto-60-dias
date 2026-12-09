import { fileURLToPath } from "node:url";

export default {
  plugins: {
    // Caminho explícito: funciona mesmo se o Vite for iniciado fora da pasta do projeto
    tailwindcss: { config: fileURLToPath(new URL("./tailwind.config.js", import.meta.url)) },
    autoprefixer: {}
  }
};
