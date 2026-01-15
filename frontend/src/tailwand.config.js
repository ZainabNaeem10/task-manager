import daisyui from "daisyui";

/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {},
  },
  plugins: [
    daisyui,
  ],

 daisyui: {
  themes: [
    {
      cupcakePastel: {
        "primary": "#ff9ff3",          
        "primary-focus": "#ff6bcb",
        "primary-content": "#ffffff",
        "secondary": "#f472b6",
        "accent": "#a78bfa",
        "neutral": "#f3e8ff",
        "base-100": "#fff5fb",         
        "base-200": "#fce7f3",
        "base-300": "#f9d8e9",
        "base-content": "#4c1d95",
        "--rounded-box": "1.5rem",
        "--rounded-btn": "9999px",    
        "--animation-btn": "0.25s",
        "--btn-text-case": "normal-case",
      },
    },
    "light",
    "cupcake",
    "pastel"
  ],
}
}