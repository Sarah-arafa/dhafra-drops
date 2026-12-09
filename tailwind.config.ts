import type { Config } from "tailwindcss";

// "The aquifer as a ledger": cool limestone paper, deep-aquifer ink, water only for data.
export default {
  content: ["./src/**/*.{js,ts,jsx,tsx,mdx}"],
  theme: {
    extend: {
      colors: {
        lime: { DEFAULT: "#EDF0EC", deep: "#E1E6E0" }, // limestone paper
        ink: "#1A1F1E",
        aquifer: { DEFAULT: "#0E3B43", soft: "#1C5560" },
        water: "#2F8FA3",
        condensate: "#8FD3DF",
        saved: "#4A6A27", // AA on limestone
        over: "#A3461F", // AA on limestone
        sand: { DEFAULT: "#C9A877", light: "#E3D3B1", liwa: "#D49A5E" },
        clay: "#A98B6B",
      },
      fontFamily: {
        serif: ["var(--font-serif)", "Georgia", "serif"],
        sans: ["var(--font-sans)", "var(--font-arabic)", "system-ui", "sans-serif"],
        mono: ["var(--font-mono)", "ui-monospace", "monospace"],
      },
      borderRadius: { doc: "2px" },
      keyframes: {
        wave: { to: { transform: "translateX(-50%)" } },
      },
      animation: {
        wave: "wave 3.2s linear infinite",
        "wave-slow": "wave 5.5s linear infinite reverse",
      },
    },
  },
  plugins: [],
} satisfies Config;
