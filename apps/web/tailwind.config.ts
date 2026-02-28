import type { Config } from 'tailwindcss';

const config: Config = {
  content: ['./src/**/*.{js,ts,jsx,tsx,mdx}'],
  theme: {
    extend: {
      colors: {
        mc: {
          green: '#5aac44',
          darkgreen: '#3d7a2f',
          dirt: '#866043',
          stone: '#7d7d7d',
          grass: '#8bc34a',
          dark: '#1a1a2e',
          darker: '#0f0f1a',
          panel: '#2a2a3e',
          border: '#3d3d5c',
          gold: '#ffd700',
          red: '#e74c3c',
        },
      },
      fontFamily: {
        minecraft: ['"Press Start 2P"', 'monospace'],
        sans: ['Inter', 'system-ui', 'sans-serif'],
      },
      backgroundImage: {
        'mc-pattern': "url('/images/dirt-bg.png')",
      },
      animation: {
        'pulse-slow': 'pulse 3s cubic-bezier(0.4, 0, 0.6, 1) infinite',
      },
    },
  },
  plugins: [],
};

export default config;
