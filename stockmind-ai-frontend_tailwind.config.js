/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      colors: {
        navy: {
          950: '#060d1f',
          900: '#0b1630',
          800: '#112244',
          700: '#1b3363'
        }
      }
    }
  },
  plugins: []
};
