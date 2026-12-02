/** @type {import('tailwindcss').Config} */
export default {
  content: [
    './app/**/*.{js,jsx}',
    './components/**/*.{js,jsx}',
    './lib/**/*.{js,jsx}',
  ],
  theme: {
    extend: {
      colors: {
        navy: {
          950: '#080e1a',
          900: '#0f172a',
          800: '#162238',
          700: '#1e2f4d',
        },
        ivory: {
          50: '#fdfbf7',
          100: '#f8f4ec',
          200: '#efe7d8',
          300: '#e2d5be',
        },
        gold: {
          300: '#ebd29a',
          400: '#d4af37',
          500: '#b8922a',
          600: '#94721d',
        },
        terracotta: {
          400: '#e07a5f',
          500: '#c85a3a',
          600: '#a84327',
        },
        teal: {
          400: '#2dd4bf',
          500: '#0d9488',
          600: '#0f766e',
        },
      },
      fontFamily: {
        sans: ['Segoe UI', 'Inter', 'system-ui', 'sans-serif'],
        serif: ['Georgia', 'Cambria', 'Times New Roman', 'serif'],
      },
      boxShadow: {
        premium: '0 10px 35px -10px rgba(15, 23, 42, 0.14), 0 4px 12px -4px rgba(15, 23, 42, 0.06)',
        goldGlow: '0 0 28px -6px rgba(212, 175, 55, 0.35)',
      },
    },
  },
  plugins: [],
};
