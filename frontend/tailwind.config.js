/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    extend: {
      colors: {
        'ev-bg': '#0a0e1a',
        'ev-bg-secondary': '#0f1424',
        'electric-blue': '#3fd0ff',
        'electric-blue-dim': '#1e8fb0',
        violet: '#8b5cf6',
        'violet-dim': '#6d28d9',
      },
      fontFamily: {
        display: ['"Space Grotesk"', 'sans-serif'],
        body: ['"Inter"', 'sans-serif'],
      },
      backgroundImage: {
        'app-gradient': 'radial-gradient(circle at 20% 0%, rgba(139,92,246,0.20), transparent 45%), radial-gradient(circle at 85% 15%, rgba(63,208,255,0.18), transparent 40%), linear-gradient(180deg, #0a0e1a 0%, #0c1120 100%)',
        'brand-gradient': 'linear-gradient(135deg, #3fd0ff 0%, #8b5cf6 100%)',
      },
      boxShadow: {
        glow: '0 0 24px rgba(63,208,255,0.35)',
        'glow-violet': '0 0 24px rgba(139,92,246,0.35)',
      },
      animation: {
        float: 'float 6s ease-in-out infinite',
        'pulse-slow': 'pulse 4s cubic-bezier(0.4, 0, 0.6, 1) infinite',
      },
      keyframes: {
        float: {
          '0%, 100%': { transform: 'translateY(0px)' },
          '50%': { transform: 'translateY(-12px)' },
        },
      },
    },
  },
  plugins: [],
}
