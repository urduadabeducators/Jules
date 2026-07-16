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
          gold: "#9C7A3C",
          "gold-hover": "#806028",
          bg: "#FCFAF7",
          surface: "#F7F4EF",
          border: "#E8E3DA",
          text: "#1C1917",
          "text-muted": "#706A62"
        }
      },
      fontFamily: {
        serif: ["'Playfair Display'", "serif"],
        sans: ["'Inter'", "sans-serif"],
      },
    },
  },
  plugins: [],
}