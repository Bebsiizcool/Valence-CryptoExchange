/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    extend: {
      colors: {
        valence: {
          black: '#080508',
          surface: '#10070B',
          elevated: '#170B10',
          maroon: '#570019',
          crimson: '#C8103E',
          accent: '#E52B50',
          white: '#F5F1F2',
          muted: '#A49AA0',
          gain: '#16C784',
          loss: '#EA3943',
        },
      },
      fontFamily: {
        display: ['"Space Grotesk"', '"Plus Jakarta Sans"', 'system-ui', 'sans-serif'],
        sans: ['"Plus Jakarta Sans"', 'Inter', 'system-ui', 'sans-serif'],
        mono: ['"JetBrains Mono"', 'ui-monospace', 'SFMono-Regular', 'monospace'],
      },
      boxShadow: {
        crimson: '0 0 0 1px rgba(200, 16, 62, 0.28), 0 16px 40px -16px rgba(200, 16, 62, 0.28)',
        card: '0 10px 30px -12px rgba(0, 0, 0, 0.7)',
      },
      backgroundImage: {
        'valence-radial':
          'radial-gradient(ellipse 80% 60% at 50% -10%, rgba(87, 0, 25, 0.38), rgba(16, 7, 11, 0) 70%)',
        'valence-card':
          'linear-gradient(160deg, rgba(28, 12, 19, 0.92) 0%, rgba(16, 7, 11, 0.96) 100%)',
      },
    },
  },
  plugins: [],
};
