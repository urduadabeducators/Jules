/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        luxury: {
          gold: "#D4AF37",
          "gold-hover": "#C5A880",
          bg: "#0A0A0B",
          surface: "#121214",
          border: "#1F1F23",
          text: "#FFFFFF",
          "text-muted": "#A1A1AA"
        }
      },
      fontFamily: {
        serif: ["'Playfair Display'", "serif"],
        sans: ["'Inter'", "'Montserrat'", "sans-serif"],
      },
    },
  },
  plugins: [],
}