/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        'wms-primary': '#0ea5e9',
        'wms-secondary': '#6366f1',
        'wms-accent': '#10b981',
        'wms-warning': '#f59e0b',
        'wms-danger': '#ef4444',
        'wms-dark': '#0f172a',
        'wms-darker': '#020617',
      },
      animation: {
        'pulse-slow': 'pulse 3s cubic-bezier(0.4, 0, 0.6, 1) infinite',
        'glow': 'glow 2s ease-in-out infinite alternate',
      },
      keyframes: {
        glow: {
          '0%': { boxShadow: '0 0 5px #0ea5e9, 0 0 10px #0ea5e9' },
          '100%': { boxShadow: '0 0 10px #0ea5e9, 0 0 20px #0ea5e9, 0 0 30px #0ea5e9' },
        }
      }
    },
  },
  plugins: [],
}
