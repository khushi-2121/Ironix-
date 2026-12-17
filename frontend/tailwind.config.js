/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      colors: {
        brand: {
          cyan: '#0BA5CF',
          ocean: '#086495',
          navy: '#050C1E',
          slate: '#35424E',
          ice: '#BDDBE4',
          white: '#FFFFFF',
        },
      },
      fontFamily: {
        sans: ['Inter', 'system-ui', '-apple-system', 'Segoe UI', 'Roboto', 'sans-serif'],
        display: ['Plus Jakarta Sans', 'Inter', 'system-ui', 'sans-serif'],
      },
      boxShadow: {
        'cyan-glow': '0 0 24px rgba(11, 165, 207, 0.35)',
        'cyan-sm': '0 4px 16px rgba(11, 165, 207, 0.18)',
        'card-enterprise': '0 12px 34px -10px rgba(5, 12, 30, 0.10)',
      },
      backgroundImage: {
        'brand-gradient': 'linear-gradient(135deg, #0BA5CF 0%, #086495 100%)',
        'navy-radial': 'radial-gradient(circle at top right, rgba(11, 165, 207, 0.18), transparent 55%)',
      },
    },
  },
  plugins: [],
};
