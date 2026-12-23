/** @type {import('tailwindcss').Config} */
export default {
  darkMode: 'class',
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    extend: {
      fontFamily: {
        sans: ['Inter', 'Poppins', 'system-ui', 'sans-serif'],
        display: ['Montserrat', 'Poppins', 'Inter', 'sans-serif'],
      },
      colors: {
        obsidian: {
          950: '#0B0C0F',
          900: '#101114',
          850: '#16181D',
          800: '#1D2025',
          750: '#252930',
        },
        brand: {
          DEFAULT: '#00C853',
          hover: '#00E676',
          deep: '#009624',
          soft: 'rgba(0, 200, 83, 0.14)',
        },
        meladrive: {
          black: '#101114',
          charcoal: '#1D2025',
          green: '#00C853',
          gray: '#A6A6A6',
        },
      },
    },
  },
  plugins: [],
};
