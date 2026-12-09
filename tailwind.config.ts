import type { Config } from "tailwindcss";

// "Majlis Stamp": sibling of Dhafra Pass. Every colour has one job:
// turquoise = water saved · saffron = the number · madder = more than usual · indigo = the night/background.
// Cream only inside stamps. No beige pages, no gradients.
export default {
  content: ["./src/**/*.{js,ts,jsx,tsx,mdx}"],
  theme: {
    extend: {
      colors: {
        indigo: { DEFAULT: "#1B2559", deep: "#121A44", soft: "#2C3873" },
        saffron: { DEFAULT: "#F2A900", text: "#8A5A00" },
        turq: { DEFAULT: "#19B3B1", text: "#0B7472", light: "#BDEDEC" },
        madder: { DEFAULT: "#A3242B" },
        palm: "#1F7A4D",
        cream: "#FFF4DC",
        mist: "#EEF0F8",
        ink: "#141B3D",
        // legacy names used by the team console, remapped to the new palette
        sabkha: { DEFAULT: "#FFFFFF", deep: "#EEF0F8", line: "#D7DBEA" },
        dune: { lit: "#F2A900", DEFAULT: "#F2A900", shade: "#8A5A00", ink: "#A3242B" },
        belt: "#3F7D52",
        water: { DEFAULT: "#19B3B1", deep: "#0B7472", light: "#BDEDEC" },
        sarooj: { DEFAULT: "#A3242B", text: "#A3242B" },
        clay: "#B5652E",
      },
      fontFamily: {
        display: ["var(--font-display)", "var(--font-ui)", "serif"],
        sans: ["var(--font-ui)", "system-ui", "sans-serif"],
        map: ["var(--font-ui)", "sans-serif"],
        meter: ["var(--font-ui)", "sans-serif"],
      },
      borderRadius: { doc: "6px" },
      keyframes: { wave: { to: { transform: "translateX(-50%)" } } },
      animation: { wave: "wave 3.4s linear infinite" },
    },
  },
  plugins: [],
} satisfies Config;
