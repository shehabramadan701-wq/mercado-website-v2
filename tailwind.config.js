/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{ts,tsx}', './scripts/**/*.{html,tsx}'],
  theme: {
    extend: {
      // 🎨 الألوان: ink = خلفية الصفحة، paper = لون الكلام — بيتغيروا حسب الشكل (فاتح/غامق/وردي)
      // القيم نفسها في src/index.css تحت [data-theme=...]
      colors: {
        ink: {
          DEFAULT: 'rgb(var(--ink) / <alpha-value>)',
          800: 'rgb(var(--ink-800) / <alpha-value>)',
          700: 'rgb(var(--ink-700) / <alpha-value>)',
          600: 'rgb(var(--ink-600) / <alpha-value>)',
        },
        paper: {
          DEFAULT: 'rgb(var(--paper) / <alpha-value>)',
          200: 'rgb(var(--paper-200) / <alpha-value>)',
        },
        // ثابتة في كل الأشكال (للفوتر الغامق وما شابه)
        night: { DEFAULT: '#1B1C21', 800: '#23252B' },
        brand: {
          pink: { DEFAULT: '#E2268F', deep: '#8E1A5A', dark: '#5E123D', soft: '#F59CCB' },
          teal: '#22B5AF',
          gray: '#8B8E98',
        },
      },
      // 🔤 الخطوط (متحمّلة من Google Fonts في index.html)
      fontFamily: {
        sans: ['Alexandria', 'system-ui', 'sans-serif'],
        display: ['Alexandria', 'system-ui', 'sans-serif'],
      },
      keyframes: {
        marquee: {
          from: { transform: 'translateX(0)' },
          to: { transform: 'translateX(-50%)' },
        },
      },
      animation: {
        marquee: 'marquee var(--duration, 40s) linear infinite',
      },
    },
  },
  plugins: [],
};
