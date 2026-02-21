/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      fontFamily: {
        heading: ['"Space Grotesk"', 'sans-serif'],
        body: ['"DM Sans"', 'sans-serif'],
      },
      colors: {
        coral: '#FF6B6B',
        yellow: '#FBBF24',
        violet: '#A78BFA',
        mint: '#34D399',
        pink: '#F472B6',
        black: '#000000',
        white: '#FFFFFF',
      },
      boxShadow: {
        brutal: '4px 4px 0px #000',
        'brutal-lg': '6px 6px 0px #000',
        'brutal-sm': '2px 2px 0px #000',
        none: 'none',
      },
    },
  },
  plugins: [],
}
