/** @type {import('tailwindcss').Config} */
export default {
  darkMode: ['class'],
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    extend: {
      fontFamily: {
        sans: ['Inter', 'system-ui', '-apple-system', 'sans-serif'],
        display: ['Manrope', 'Inter', 'system-ui', 'sans-serif']
      },
      colors: {
        ivory: '#F7F7F2',
        forest: {
          DEFAULT: '#253D32',
          dark: '#1B2E25',
          light: '#325143'
        },
        amberAccent: {
          DEFAULT: '#D5A34A',
          dark: '#B88732',
          soft: '#FBF5E8'
        }
      }
    }
  },
  plugins: []
};
