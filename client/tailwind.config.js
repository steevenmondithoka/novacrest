export default {
  content: ["./index.html", "./src/**/*.{js,jsx}"],
  theme: {
    extend: {
      colors: {
        navy: {
          950: "#09090b",
          900: "#111113",
          800: "#18181b",
          700: "#27272a",
        },
        gold: {
          300: "#f4f4f5",
          400: "#e4e4e7",
          500: "#ffffff",
          600: "#52525b",
        },
        charcoal: "#3f3f46",
        paper: "#fafafa",
        stone: "#f4f4f5",
      },
      fontFamily: {
        display: ["Manrope", "system-ui", "sans-serif"],
        sans: ["Manrope", "system-ui", "sans-serif"],
        mono: ["Manrope", "system-ui", "sans-serif"],
      },
    },
  },
  plugins: [],
};
