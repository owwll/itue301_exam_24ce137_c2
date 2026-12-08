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
          DEFAULT: '#BC1C68',
          dark: '#9D1656',
          light: '#D12E7B'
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
