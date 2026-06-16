/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    extend: {
      colors: {
        kraft: {
          50: '#FBF6EE',
          100: '#F3E9D8',
          200: '#E6D3B4',
        },
        canela: {
          400: '#D88A52',
          500: '#C1652F',
          600: '#A04E22',
          700: '#7A3A18',
        },
        cafe: {
          800: '#3D2B1F',
          900: '#2A1D15',
        },
        salvia: {
          400: '#A3AE7E',
          500: '#8A9A5B',
          600: '#6E7C46',
        },
        durazno: {
          200: '#F1CBB8',
          300: '#E8B4A0',
        },
        alerta: {
          500: '#C24A3F',
        },
      },
      fontFamily: {
        display: ['"Fraunces"', 'serif'],
        body: ['"Work Sans"', 'sans-serif'],
      },
    },
  },
  plugins: [],
}
