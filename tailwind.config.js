/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      colors: {
        kulfi: {
          bark: '#3B2314',
          espresso: '#4A2A16',
          cream: '#FBF1DD',
          parchment: '#F6E6C6',
          terracotta: '#C97B3D',
          clay: '#B5622C',
          gold: '#E3A438',
          saffron: '#E08A2C',
          rose: '#D6607E',
          rosedeep: '#B33A5A',
          leaf: '#7C8C3E',
          pista: '#9BAA55',
        },
      },
      fontFamily: {
        display: ['"Fredoka"', '"Baloo 2"', 'ui-rounded', 'sans-serif'],
        body: ['"Nunito"', 'ui-sans-serif', 'system-ui', 'sans-serif'],
      },
      backgroundImage: {
        'kulfi-radial':
          'radial-gradient(circle at 15% 10%, rgba(227,164,56,0.16), transparent 45%), radial-gradient(circle at 90% 0%, rgba(214,96,126,0.14), transparent 40%), radial-gradient(circle at 50% 100%, rgba(124,140,62,0.10), transparent 45%)',
      },
      boxShadow: {
        stick: '0 6px 0 0 rgba(59,35,20,0.25)',
        card: '0 10px 30px -12px rgba(59,35,20,0.35)',
      },
      borderRadius: {
        pot: '2rem 2rem 1rem 1rem',
      },
    },
  },
  plugins: [],
}
