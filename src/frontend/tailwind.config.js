/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    // 1. Scan all JS/TS/React files in subfolders
    "./**/*.{js,ts,jsx,tsx}",
    
    // 2. EXPLICITLY IGNORE node_modules (This fixes the warning)
    "!./node_modules/**",
    
    // 3. Ignore build outputs (Good practice)
    "!./dist/**",
    "!./build/**"
  ],

  theme: {
    extend: {
      fontFamily: {
        'heading': ['"Fraunces"', 'ui-serif', 'Georgia', 'serif'],
        'body': ['"DM Sans"', 'ui-sans-serif', 'system-ui', 'sans-serif'],
      },
      colors: {
        'warm-gray': {
          50: '#faf9f7',
          100: '#f5f4f1',
          200: '#e8e6e1',
          300: '#d6d3cb',
          400: '#a8a39a',
          500: '#8a8479',
          600: '#6b665c',
          700: '#4f4b44',
          800: '#35332e',
          900: '#1f1e1b',
        },
        'kitchen-orange': {
          50: '#fff7ed',
          100: '#ffedd5',
          200: '#fed7aa',
          300: '#fdba74',
          400: '#fb923c',
          500: '#f97316',
          600: '#ea580c',
          700: '#c2410c',
          800: '#9a3412',
          900: '#7c2d12',
        },
      },
      boxShadow: {
        'soft': '0 2px 8px rgba(0, 0, 0, 0.08), 0 4px 16px rgba(0, 0, 0, 0.04)',
        'soft-lg': '0 4px 16px rgba(0, 0, 0, 0.1), 0 8px 32px rgba(0, 0, 0, 0.05)',
      },
    },
  },
  plugins: [],
}