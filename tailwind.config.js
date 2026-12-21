/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{ts,tsx}'],
  theme: {
    extend: {
      colors: {
        ink: '#141414',
        panel: '#1b1b1b',
        flix: '#E50914',
        match: '#46d369',
      },
      fontFamily: {
        sans: ['Inter', '"Helvetica Neue"', 'Helvetica', 'Arial', 'sans-serif'],
        display: ['"Bebas Neue"', 'Impact', '"Arial Narrow"', 'sans-serif'],
      },
      boxShadow: {
        card: '0 12px 40px rgba(0, 0, 0, 0.55)',
      },
    },
  },
  plugins: [],
}
