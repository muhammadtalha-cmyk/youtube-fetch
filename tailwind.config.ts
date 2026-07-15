import type { Config } from "tailwindcss";

const config: Config = {
  content: ["./app/**/*.{ts,tsx}", "./components/**/*.{ts,tsx}"],
  darkMode: "class",
  theme: {
    extend: {
      colors: {
        bg: "#05070c",
        panel: "rgba(255,255,255,0.045)",
        "panel-solid": "#0c0f18",
        border: {
          DEFAULT: "rgba(255,255,255,0.09)",
          strong: "rgba(255,255,255,0.16)",
        },
        accent: {
          DEFAULT: "#6d8cff",
          bright: "#8fa5ff",
        },
        cyan: {
          DEFAULT: "#3fe0d0",
        },
        violet: {
          DEFAULT: "#9b6bff",
        },
      },
      fontFamily: {
        display: ["var(--font-space-grotesk)", "sans-serif"],
        body: ["var(--font-inter)", "sans-serif"],
        mono: ["var(--font-jetbrains-mono)", "monospace"],
      },
      boxShadow: {
        card: "0 24px 60px -32px rgba(0,0,0,0.75)",
        glow: "0 0 40px -10px rgba(109,140,255,0.45)",
      },
      backdropBlur: {
        xs: "2px",
      },
      keyframes: {
        drift1: {
          "0%,100%": { transform: "translate(0,0) scale(1)" },
          "50%": { transform: "translate(6vw,4vw) scale(1.12)" },
        },
        drift2: {
          "0%,100%": { transform: "translate(0,0) scale(1)" },
          "50%": { transform: "translate(-5vw,5vw) scale(1.08)" },
        },
        drift3: {
          "0%,100%": { transform: "translate(0,0) scale(1)" },
          "50%": { transform: "translate(4vw,-4vw) scale(1.15)" },
        },
        shimmer: {
          "0%": { backgroundPosition: "160% 0" },
          "100%": { backgroundPosition: "-60% 0" },
        },
        "spin-slow": {
          from: { transform: "rotate(0deg)" },
          to: { transform: "rotate(360deg)" },
        },
        twinkle: {
          "0%,100%": { opacity: "0.2" },
          "50%": { opacity: "1" },
        },
      },
      animation: {
        drift1: "drift1 26s ease-in-out infinite",
        drift2: "drift2 32s ease-in-out infinite",
        drift3: "drift3 30s ease-in-out infinite",
        shimmer: "shimmer 1.6s ease-in-out infinite",
        "spin-slow": "spin-slow 8s linear infinite",
        twinkle: "twinkle 3s ease-in-out infinite",
      },
    },
  },
  plugins: [],
};
export default config;
