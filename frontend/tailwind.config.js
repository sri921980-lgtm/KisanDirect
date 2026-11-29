/** @type {import('tailwindcss').Config} */
export default {
  content: ["./index.html", "./src/**/*.{js,ts,jsx,tsx}"],
  theme: {
    extend: {
      colors: {
        brand: {
          50: "#f1faf3",
          100: "#dcf1e2",
          500: "#2f9e5c",
          600: "#25824a",
          700: "#1e6a3c",
          900: "#123d23",
        },
      },
    },
  },
  plugins: [],
};
