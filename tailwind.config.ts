import type { Config } from 'tailwindcss'

const config: Config = {
  content: [
    './pages/**/*.{js,ts,jsx,tsx,mdx}',
    './components/**/*.{js,ts,jsx,tsx,mdx}',
    './app/**/*.{js,ts,jsx,tsx,mdx}',
  ],
  theme: {
    extend: {
      colors: {
        brand: {
          50:  '#eefbf5',
          100: '#d0f5e3',
          200: '#a4eacc',
          300: '#6dd9af',
          400: '#36c28f',
          500: '#22AF85',
          600: '#0f8a66',
          700: '#0c6f54',
          800: '#0c5844',
          900: '#0b4838',
          950: '#042820',
        },
        accent: {
          50:  '#fffbeb',
          100: '#fff3c6',
          200: '#ffe588',
          300: '#ffd54f',
          400: '#FFC232',
          500: '#f9a80a',
          600: '#dd7f05',
          700: '#b75a08',
          800: '#94450e',
          900: '#7a390f',
          950: '#461c03',
        },
        earth: {
          50:  '#f8f7f4',
          100: '#efede6',
          200: '#dddace',
          300: '#c5c0af',
          400: '#a9a18e',
          500: '#968c78',
          600: '#89796a',
          700: '#726359',
          800: '#5f524c',
          900: '#504541',
          950: '#2a2320',
        },
      },
      fontFamily: {
        sans:    ['var(--font-geist-sans)', 'system-ui', 'sans-serif'],
        display: ['var(--font-playfair)', 'Georgia', 'serif'],
      },
      animation: {
        'fade-up':    'fadeUp 0.5s ease forwards',
        'fade-in':    'fadeIn 0.4s ease forwards',
        'slide-left': 'slideLeft 0.4s ease forwards',
        'shimmer':    'shimmer 1.5s infinite',
      },
      keyframes: {
        fadeUp: {
          '0%':   { opacity: '0', transform: 'translateY(20px)' },
          '100%': { opacity: '1', transform: 'translateY(0)' },
        },
        fadeIn: {
          '0%':   { opacity: '0' },
          '100%': { opacity: '1' },
        },
        slideLeft: {
          '0%':   { opacity: '0', transform: 'translateX(20px)' },
          '100%': { opacity: '1', transform: 'translateX(0)' },
        },
        shimmer: {
          '0%':   { backgroundPosition: '-200% 0' },
          '100%': { backgroundPosition: '200% 0' },
        },
      },
    },
  },
  plugins: [],
}

export default config
