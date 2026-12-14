/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      colors: {
        safar: {
          50: '#FFFBEB',
          100: '#FEF3C7',
          200: '#FDE68A',
          300: '#FCD34D',
          400: '#FBBF24',
          500: '#F59E0B',
          600: '#D97706',
          700: '#B45309',
          800: '#92400E',
          900: '#78350F',
        },
        warm: {
          orange: '#F97316',
          'orange-dark': '#EA580C',
          amber: '#F59E0B',
          'amber-dark': '#D97706',
          red: '#DC2626',
          gold: '#EAB308',
          cream: '#FFFBEB',
          'cream-dark': '#FEF3C7',
        },
      },
      fontFamily: {
        sans: ['Inter', 'system-ui', '-apple-system', 'sans-serif'],
        display: ['Poppins', 'Inter', 'system-ui', 'sans-serif'],
      },
      boxShadow: {
        warm: '0 4px 14px 0 rgba(249, 115, 22, 0.15)',
        'warm-lg': '0 10px 25px -3px rgba(249, 115, 22, 0.2)',
        'warm-xl': '0 20px 40px -5px rgba(249, 115, 22, 0.25)',
      },
      backgroundImage: {
        'warm-gradient': 'linear-gradient(135deg, #F97316, #F59E0B)',
        'warm-gradient-dark': 'linear-gradient(135deg, #EA580C, #D97706)',
        'warm-gradient-subtle': 'linear-gradient(135deg, #FFFBEB, #FEF3C7)',
      },
    },
  },
  plugins: [],
};
