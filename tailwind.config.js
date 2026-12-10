/** @type {import('tailwindcss').Config} */
export default {
  darkMode: "class",
  // relative: true => caminhos relativos a este arquivo (e não ao diretório de execução)
  content: {
    relative: true,
    files: ["./index.html", "./partials/**/*.html", "./src/**/*.js"]
  },
  theme: {
    extend: {
      colors: {
        // Cores vêm de variáveis CSS (canais RGB), definidas em main.css e sobrescritas
        // pelo tema do usuário em core/theme.js. Assim "bg-accent/20" etc. funcionam.
        bgMain: "rgb(var(--c-bg) / <alpha-value>)",
        bgCard: "rgb(var(--c-card) / <alpha-value>)",
        bgCardHover: "rgb(var(--c-card-hover) / <alpha-value>)",
        bgInput: "rgb(var(--c-input) / <alpha-value>)",
        borderSubtle: "rgb(var(--c-border) / <alpha-value>)",
        accent: "rgb(var(--c-accent) / <alpha-value>)",
        accentDark: "rgb(var(--c-accent-dark) / <alpha-value>)",
        accent2: "rgb(var(--c-accent2) / <alpha-value>)",
        // Versões de destaque para TEXTO (ajustadas ao contraste do fundo; ver src/core/color.js)
        accentFg: "rgb(var(--c-accent-fg) / <alpha-value>)",
        accent2Fg: "rgb(var(--c-accent2-fg) / <alpha-value>)",
        success: "rgb(var(--c-success) / <alpha-value>)",
        warning: "rgb(var(--c-warning) / <alpha-value>)"
      },
      fontFamily: {
        sans: ["Inter", "system-ui", "sans-serif"],
        display: ["Manrope", "Inter", "system-ui", "sans-serif"]
      },
      boxShadow: {
        glow: "0 8px 24px -8px rgb(var(--c-accent) / 0.55)",
        card: "0 1px 0 0 rgb(255 255 255 / 0.04) inset, 0 10px 30px -18px rgb(0 0 0 / 0.8)"
      }
    }
  },
  plugins: []
};
