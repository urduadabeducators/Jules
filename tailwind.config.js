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
          bg: "#0F141C",
          surface: "#1A1D20",
          border: "#2A2F35",
          text: "#FFFFFF",
          "text-muted": "#94A3B8"
        },
        industrial: {
          red: "#E31E24",
          "red-hover": "#D62027",
          gold: "#FFD700",
          dark: "#0F141C",
          surface: "#1A1D20",
          border: "#2A2F35"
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