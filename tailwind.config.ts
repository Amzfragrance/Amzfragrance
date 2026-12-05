import type { Config } from "tailwindcss";

const config: Config = {
  content: [
    "./app/**/*.{js,ts,jsx,tsx,mdx}",
    "./components/**/*.{js,ts,jsx,tsx,mdx}",
    "./lib/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  theme: {
    extend: {
      colors: {
        obsidian: "#0B0B0D",
        charcoal: "#16161A",
        gold: {
          50: "#FBF7EC",
          100: "#F5EAD0",
          200: "#EAD29C",
          300: "#DDB663",
          400: "#D4A03E",
          500: "#C58C2A",
          600: "#A56E1F",
          700: "#82521A",
        },
        crimson: {
          600: "#C81E1E",
          700: "#A91414",
        },
      },
      fontFamily: {
        sans: ["var(--font-jakarta)", "system-ui", "sans-serif"],
        serif: ["var(--font-cormorant)", "Georgia", "serif"],
      },
    },
  },
  plugins: [],
};
export default config;
