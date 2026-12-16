import type { Config } from "tailwindcss";

const config: Config = {
  content: [
    "./app/**/*.{ts,tsx}",
    "./components/**/*.{ts,tsx}",
    "./lib/**/*.{ts,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        ink: "#121A3A",
        mut: "#5B6489",
        brand: "#2F4BFF",
        mint: "#12B886",
        sun: "#FFC83D",
        line: "#E4E7F1",
        ok: "#0B8A63",
      },
      fontFamily: {
        display: ["var(--font-display)", "var(--font-jp)", "system-ui", "sans-serif"],
        sans: ["var(--font-body)", "var(--font-jp)", "system-ui", "sans-serif"],
      },
    },
  },
  plugins: [],
};

export default config;
