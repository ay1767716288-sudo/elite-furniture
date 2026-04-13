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
          50:  '#faf7f4',
          100: '#f2ebe1',
          200: '#e3d4c0',
          300: '#ceb49a',
          400: '#b88e72',
          500: '#a67556',
          600: '#95624a',
          700: '#7c503f',
          800: '#664238',
          900: '#543831',
          950: '#2d1c17',
        },
      },
      fontFamily: {
        sans:  ['var(--font-inter)',   'system-ui', 'sans-serif'],
        serif: ['var(--font-playfair)','Georgia',   'serif'],
      },
      animation: {
        'fade-in':    'fadeIn 0.4s ease-out',
        'slide-up':   'slideUp 0.4s ease-out',
        'slide-down': 'slideDown 0.3s ease-out',
      },
      keyframes: {
        fadeIn:    { from: { opacity: '0' },                           to: { opacity: '1' } },
        slideUp:   { from: { opacity: '0', transform: 'translateY(16px)' }, to: { opacity: '1', transform: 'translateY(0)' } },
        slideDown: { from: { opacity: '0', transform: 'translateY(-8px)' }, to: { opacity: '1', transform: 'translateY(0)' } },
      },
    },
  },
  plugins: [],
}
export default config
