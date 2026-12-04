import type { Config } from 'tailwindcss';

const config: Config = {
  content: ['./src/**/*.{js,ts,jsx,tsx,mdx}'],
  theme: {
    extend: {
      colors: {
        brand: {
          green: '#14532D',
          greenHover: '#166534',
        },
        status: {
          greenText: '#15803D',
          greenBg: '#DCFCE7',
          amberText: '#B45309',
          amberBg: '#FEF3C7',
          redText: '#B91C1C',
          redBg: '#FEE2E2',
        }
      }
    }
  },
  plugins: []
};

export default config;
