const { fontFamily } = require('tailwindcss/defaultTheme');

/** @type {import('tailwindcss').Config} */
module.exports = {
  darkMode: ["class"],
  content: [
    "./index.html",
    "./src/**/*.{js,jsx,ts,tsx}"
  ],
  theme: {
    extend: {
      colors: {
        "primary-blue": {
          DEFAULT: "#256997",
          dark: "#1e537a",
          light: "#4184b2",
        },
        "dark-teal": "#008080",
      },
      animation: {
        "usa-banner-scroll": "usa-banner-scroll 16s linear infinite",
        "spin-slow": "spin 12s linear infinite",
      },
      keyframes: {
        "usa-banner-scroll": {
          "0%": { transform: "translateX(0)" },
          "100%": { transform: "translateX(-50%)" },
        },
      },
      fontFamily: {
        sans: ["Inter", ...fontFamily.sans],
      },
    },
  },
  plugins: [require("tailwindcss-animate")],
};
