/** @type {import('tailwindcss').Config} */
export default { content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'], theme: { extend: { colors: { brand: { 50: '#eef2ff', 100: '#e0e7ff', 500: '#5b68e8', 600: '#4c57d5', 700: '#3e47b8' } }, boxShadow: { card: '0 12px 35px rgba(27, 38, 74, .06)' } } }, plugins: [] }
