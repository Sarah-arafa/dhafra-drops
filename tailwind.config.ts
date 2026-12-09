import type { Config } from "tailwindcss";

export default {
  content: ["./src/**/*.{js,ts,jsx,tsx,mdx}"],
  theme: {
    extend: {
      colors: {
        sand: "#F3F1EA",
        date: "#14262B", // deep ink (named like Pass for shared components)
        palm: "#2F6B3B",
        water: "#1F6F8B",
        gold: "#D9A441",
      },
      fontFamily: {
        sans: ["var(--font-sans)", "var(--font-arabic)", "system-ui", "sans-serif"],
      },
    },
  },
  plugins: [],
} satisfies Config;
