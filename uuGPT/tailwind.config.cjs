/** @type {import('tailwindcss').Config} */
module.exports = {
  content: [
    "./index.html",
    "./src/**/*.{vue,js,ts,jsx,tsx}",
  ],
  theme: {
    screens: {
      'xs': '475px',
      'sm': '640px',
      'md': '768px',
      'lg': '1024px',
      'xl': '1280px',
      '2xl': '1536px',
    },
    extend: {
      colors: {
        themegreen: '#4A928C',
        themegreenhover: '#54A09A',
        themegrey: '#505860',
        themegreylight: '#ABABAB',
        themegreyhover: '#EBEDED',
        themegreyhover2: '#dddee1',
        themegreyborder: '#EBEDED',
        primary: '#fff',
        secondary: '#F9F9F9',
        'warning-hover': '#e56865',
        warning: '#c23e45',
        good3: '#96c561',
        good2: '#4889fe',
        good: '#2563eb',
        hover: '#2b3038',
        hover2: '#333943',
        chat: '#454c5a',
      },
      spacing: {
        'shareModel': 'calc(100vh - clamp(24px, 10vh, 72px) * 2)',
      },
      opacity: {
        'hover': '0.2',
      }
    },
  },
  plugins: [],
}
