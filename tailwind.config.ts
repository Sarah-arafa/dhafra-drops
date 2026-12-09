import type { Config } from "tailwindcss";

// "The Farm Plan": Liwa seen from above, drawn like a surveyor's site plan.
// Colours from the place: sabkha salt flat, dune sand (lit/mid/shadow), palm canopy, Prosopis windbreak.
// Water cyan is used only for water. Sarooj red only for "more than usual".
export default {
  content: ["./src/**/*.{js,ts,jsx,tsx,mdx}"],
  theme: {
    extend: {
      colors: {
        sabkha: { DEFAULT: "#EDE6D6", deep: "#E4DAC4", line: "#D5C7A8" },
        dune: { lit: "#E3B27A", DEFAULT: "#D49A5C", shade: "#B97842", ink: "#8A5328" }, // dune.ink for text (AA)
        palm: "#4F5E32",
        belt: "#6E7A45",
        ink: "#2A2420",
        water: { DEFAULT: "#2F8FA3", deep: "#1D6B7B", light: "#9ED3DC" },
        sarooj: { DEFAULT: "#B5532F", text: "#9A4122" },
        clay: "#B5652E",
      },
      fontFamily: {
        sans: ["var(--font-ui)", "system-ui", "sans-serif"],
        map: ["var(--font-map)", "var(--font-ui)", "sans-serif"],
        meter: ["var(--font-meter)", "ui-monospace", "monospace"],
      },
      borderRadius: { doc: "2px" },
      keyframes: {
        wave: { to: { transform: "translateX(-50%)" } },
      },
      animation: { wave: "wave 3.4s linear infinite" },
    },
  },
  plugins: [],
} satisfies Config;
