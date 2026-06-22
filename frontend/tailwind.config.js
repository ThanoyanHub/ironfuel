/** @type {import('tailwindcss').Config} */
export default {
  content: ["./index.html", "./src/**/*.{js,jsx}"],
  theme: {
    extend: {
      colors: {
        peach: {
          50: "#FFF8F3",
          100: "#FFEEE2",
          200: "#FFDFC9",
          300: "#FFC6A8", // brand peach
          400: "#FFB088",
          500: "#F4936A",
        },
        maroon: {
          50: "#FBEAEE",
          100: "#F0C7CF",
          300: "#A8334A",
          500: "#741A2F", // brand maroon
          600: "#5E1526",
          700: "#48101D",
          900: "#2B0A12",
        },
      },
      fontFamily: {
        display: ["'Anton'", "sans-serif"],
        body: ["'Inter'", "sans-serif"],
      },
      boxShadow: {
        card: "0 10px 30px -12px rgba(116, 26, 47, 0.25)",
      },
    },
  },
  plugins: [],
};
