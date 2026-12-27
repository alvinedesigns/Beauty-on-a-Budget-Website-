/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      fontFamily: {
        sans: ['"Plus Jakarta Sans"', 'ui-sans-serif', 'system-ui', 'sans-serif'],
        display: ['"Playfair Display"', 'Georgia', 'serif'],
      },
      colors: {
        canvas: '#FFF5F8',
        ink: '#2B1722',
        rose: {
          DEFAULT: '#D63384',
          deep: '#B01A62',
          text: '#A8175C',
          soft: '#FFE3EF',
        },
      },
    },
  },
  plugins: [],
};
