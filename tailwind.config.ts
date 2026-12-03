import type { Config } from "tailwindcss";

const dojoPalette = {
  50: "color-mix(in oklab, var(--primary) 6%, var(--card))",
  100: "color-mix(in oklab, var(--primary) 12%, var(--card))",
  200: "color-mix(in oklab, var(--primary) 22%, var(--card))",
  300: "color-mix(in oklab, var(--primary) 38%, var(--card))",
  400: "color-mix(in oklab, var(--primary) 65%, var(--card))",
  500: "var(--primary)",
  600: "var(--primary)",
  700: "var(--theme-accent)",
  800: "var(--theme-accent)",
  900: "var(--theme-accent)",
  950: "var(--primary-foreground)",
};

const config: Config = {
  darkMode: ["class"],
  content: [
    "./app/**/*.{js,ts,jsx,tsx,mdx}",
    "./components/**/*.{js,ts,jsx,tsx,mdx}",
    "./lib/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  theme: {
    extend: {
      colors: {
        brand: dojoPalette,
        emerald: dojoPalette,
        sky: dojoPalette,
        blue: dojoPalette,
        indigo: dojoPalette,
      },
      boxShadow: {
        soft: "var(--shadow-gold)",
      },
    },
  },
  plugins: [],
};

export default config;
