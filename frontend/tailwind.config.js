/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{vue,js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        qzone: {
          blue: '#4A90E2',
          light: '#E8F4FC',
          dark: '#2C5282',
        }
      }
    },
  },
  plugins: [],
}
