/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx,ts,tsx}'],
  theme: {
    extend: {
      colors: {
        racing: '#075B3B',
        forest: '#062A20',
        obsidian: '#090D0B',
        ivory: '#F7F8F5',
        gold: '#C9A45C',
        'gold-soft': '#E0C588',
        balmerol: '#C8282B',
      },
      fontFamily: {
        display: ['"Playfair Display"', 'Georgia', 'serif'],
        grotesk: ['"Space Grotesk"', 'Inter', 'sans-serif'],
        manrope: ['Manrope', 'Inter', 'sans-serif'],
        sans: ['Inter', 'system-ui', 'sans-serif'],
      },
      boxShadow: {
        luxury: '0 24px 60px -20px rgba(6, 42, 32, 0.45)',
        gold: '0 10px 30px -10px rgba(201, 164, 92, 0.35)',
        card: '0 12px 40px -16px rgba(9, 13, 11, 0.14)',
      },
      backgroundImage: {
        'racing-radial':
          'radial-gradient(circle at 20% 20%, rgba(7,91,59,0.55), transparent 55%), radial-gradient(circle at 80% 80%, rgba(201,164,92,0.16), transparent 50%)',
      },
    },
  },
  plugins: [],
};
