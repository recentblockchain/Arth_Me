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
        arth: {
          ink: "#0a0f1c",
          panel: "#0f1626",
          edge: "#1c2740",
          teal: "#22d3c5",
          aqua: "#3ba9ff",
          violet: "#7c5cff",
          mute: "#8a96ad",
        },
      },
      fontFamily: {
        sans: ["var(--font-sans)", "system-ui", "sans-serif"],
      },
      boxShadow: {
        glow: "0 0 40px -10px rgba(34,211,197,0.45)",
      },
      keyframes: {
        pulseflow: {
          "0%,100%": { opacity: "0.4" },
          "50%": { opacity: "1" },
        },
      },
      animation: {
        pulseflow: "pulseflow 1.4s ease-in-out infinite",
      },
    },
  },
  plugins: [],
};

export default config;
