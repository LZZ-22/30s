import type { Config } from "tailwindcss";
const config: Config = {
  content: ["./app/**/*.{ts,tsx}", "./components/**/*.{ts,tsx}"],
  theme: {
    extend: {
      colors: {
        gold: "#C8A24B",
        "gold-soft": "#E8D8A8",
        ink: "#0E0F12",
        silver: {
          50: "#fafafa", 100: "#f0f0f2", 200: "#d9dade",
          300: "#b8babf", 400: "#8e9096", 500: "#6a6c72",
          700: "#2e2f34", 900: "#0e0f12",
        },
      },
      fontFamily: {
        sans: ["Inter", "system-ui", "sans-serif"],
        serif: ["'Cormorant Garamond'", "Georgia", "serif"],
      },
    },
  },
  plugins: [],
};
export default config;
