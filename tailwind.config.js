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
        bgMain: "#0B0F17",
        bgCard: "#151C28",
        bgCardHover: "#1C2536",
        bgInput: "#0E131D",
        neonGreen: "#10B981",
        neonGreenDark: "#059669",
        neonAmber: "#F59E0B",
        neonCyan: "#06B6D4",
        borderSubtle: "#232F42"
      },
      fontFamily: {
        sans: ["Inter", "sans-serif"],
        display: ["Chakra Petch", "sans-serif"]
      }
    }
  },
  plugins: []
};
