/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      colors: {
        noir: {
          950: '#030303', 900: '#080808', 800: '#0D0D0D',
          700: '#111111', 600: '#161616', 500: '#1C1C1C',
          400: '#222222', 300: '#2A2A2A',
        },
        crimson: {
          50: '#FFF0F0', 100: '#FFD6D6', 200: '#FFA8A8',
          300: '#FF6B6B', 400: '#FF3333', 500: '#E60000',
          600: '#CC0000', 700: '#990000', 800: '#660000', 900: '#330000',
        },
      },
      fontFamily: {
        display: ['"Cormorant Garamond"', 'Georgia', 'serif'],
        body: ['"DM Sans"', 'system-ui', 'sans-serif'],
        mono: ['"JetBrains Mono"', 'monospace'],
      },
      animation: {
        'shimmer': 'shimmer 2.5s linear infinite',
        'float': 'float 6s ease-in-out infinite',
        'pulse-red': 'pulse-red 2s ease-in-out infinite',
        'fade-up': 'fade-up 0.6s ease-out forwards',
        'glow-pulse': 'glow-pulse 3s ease-in-out infinite',
        'rotate-slow': 'rotate-slow 20s linear infinite',
        'spin-slow': 'spin-slow 8s linear infinite',
      },
      keyframes: {
        shimmer: { '0%': { backgroundPosition: '-200% 0' }, '100%': { backgroundPosition: '200% 0' } },
        float: { '0%, 100%': { transform: 'translateY(0px)' }, '50%': { transform: 'translateY(-12px)' } },
        'pulse-red': {
          '0%, 100%': { boxShadow: '0 0 0 0 rgba(230, 0, 0, 0.4)' },
          '50%': { boxShadow: '0 0 0 12px rgba(230, 0, 0, 0)' },
        },
        'fade-up': { '0%': { opacity: '0', transform: 'translateY(24px)' }, '100%': { opacity: '1', transform: 'translateY(0)' } },
        'glow-pulse': { '0%, 100%': { opacity: '0.4' }, '50%': { opacity: '0.8' } },
        'rotate-slow': { '0%': { transform: 'rotate(0deg)' }, '100%': { transform: 'rotate(360deg)' } },
        'spin-slow': { '0%': { transform: 'rotate(0deg)' }, '100%': { transform: 'rotate(360deg)' } },
      },
      backgroundImage: {
        'red-gradient': 'linear-gradient(135deg, #CC0000 0%, #E60000 50%, #990000 100%)',
        'card-gradient': 'linear-gradient(135deg, rgba(22,22,22,0.92) 0%, rgba(13,13,13,0.96) 100%)',
        'shimmer-gradient': 'linear-gradient(90deg, transparent 0%, rgba(230,0,0,0.12) 50%, transparent 100%)',
        'hero-gradient': 'radial-gradient(ellipse at 30% 20%, rgba(230,0,0,0.09) 0%, transparent 60%), radial-gradient(ellipse at 70% 80%, rgba(153,0,0,0.06) 0%, transparent 60%)',
      },
      boxShadow: {
        'red': '0 0 30px rgba(230, 0, 0, 0.2), 0 4px 6px rgba(0,0,0,0.6)',
        'red-sm': '0 0 12px rgba(230, 0, 0, 0.12)',
        'red-lg': '0 0 60px rgba(230, 0, 0, 0.28), 0 8px 32px rgba(0,0,0,0.8)',
        'card': '0 4px 24px rgba(0, 0, 0, 0.6), inset 0 1px 0 rgba(255,255,255,0.04)',
      },
    },
  },
  plugins: [],
}
