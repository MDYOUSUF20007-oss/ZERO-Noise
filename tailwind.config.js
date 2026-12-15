/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  darkMode: 'class',
  theme: {
    extend: {
      fontFamily: {
        display: ['"Plus Jakarta Sans"', 'system-ui', '-apple-system', 'sans-serif'],
        heading: ['"Plus Jakarta Sans"', 'system-ui', '-apple-system', 'sans-serif'],
        mono: ['"JetBrains Mono Variable"', '"JetBrains Mono"', 'ui-monospace', 'SFMono-Regular', 'Menlo', 'Monaco', 'Consolas', 'monospace'],
        sans: ['"Plus Jakarta Sans"', 'system-ui', '-apple-system', 'sans-serif'],
      },
      colors: {
        zero: {
          bg: '#060608',
          card: '#0E0E12',
          cardBorder: 'rgba(255, 255, 255, 0.09)',
          textMuted: 'rgba(247, 247, 250, 0.40)',
          accent: '#F7F7FA',
          border: 'rgba(255, 255, 255, 0.17)',
          amber: '#FF8A4C',
          red: '#E03A8C',
          emerald: '#19C39C',
          cyan: '#7B42F6'
        },
        aurora: {
          void: '#060608',
          elevated: '#0E0E12',
          violet: '#7B42F6',
          magenta: '#E03A8C',
          coral: '#FF8A4C',
          teal: '#19C39C',
          pearl: '#F7F7FA'
        }
      },
      boxShadow: {
        'brutal': '4px 4px 0px 0px rgba(255, 255, 255, 0.1)',
        'brutal-white': '4px 4px 0px 0px #EDEDED',
        'brutal-red': '4px 4px 0px 0px #EF4444',
        'glow-white': '0 0 25px -5px rgba(255, 255, 255, 0.25)',
      }
    },
  },
  plugins: [],
}
