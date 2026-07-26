/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  darkMode: 'class',
  theme: {
    extend: {
      colors: {
        primary: {
          50: '#eff6ff',
          100: '#dbeafe',
          200: '#bfdbfe',
          300: '#93c5fd',
          400: '#60a5fa',
          500: '#3b82f6',
          600: '#2563eb', // Primary Blue
          700: '#1d4ed8',
          800: '#1e40af',
          900: '#1e3a8a',
          950: '#172554',
        },
        darkblue: {
          50: '#f0f4fa',
          100: '#dee7f4',
          200: '#c3d3ea',
          300: '#9cb6db',
          400: '#6e93c8',
          500: '#4c73b3',
          600: '#3a5996',
          700: '#30497b',
          800: '#2c3f68',
          900: '#08152e', // Dark Sidebar
          950: '#030815',
        },
      },
      fontFamily: {
        sans: ['Inter', 'sans-serif'],
      },
      boxShadow: {
        soft: '0 4px 20px -2px rgba(8, 21, 46, 0.05), 0 2px 8px -1px rgba(8, 21, 46, 0.03)',
        'soft-lg': '0 10px 25px -3px rgba(8, 21, 46, 0.08), 0 4px 12px -2px rgba(8, 21, 46, 0.04)',
      },
      borderRadius: {
        '2xl': '16px',
      }
    },
  },
  plugins: [],
}
