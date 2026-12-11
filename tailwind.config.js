/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{ts,tsx}'],
  darkMode: ['class'],
  theme: {
    extend: {
      colors: {
        bg: 'rgb(var(--bg) / <alpha-value>)',
        surface: 'rgb(var(--surface) / <alpha-value>)',
        card: 'rgb(var(--card) / <alpha-value>)',
        ink: 'rgb(var(--ink) / <alpha-value>)',
        muted: 'rgb(var(--muted) / <alpha-value>)',
        gold: 'rgb(var(--gold) / <alpha-value>)',
        line: 'rgb(var(--line) / <alpha-value>)',
        emerald: 'rgb(var(--emerald) / <alpha-value>)'
      },
      fontFamily: {
        quran: ['Amiri', 'Noto Naskh Arabic', 'serif'],
        ui: ['"Noto Naskh Arabic"', 'Amiri', 'system-ui', 'sans-serif']
      }
    }
  },
  plugins: []
}
