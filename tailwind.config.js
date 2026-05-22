/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      colors: {
        /** Satu aksen biru untuk menu aktif (sidebar utama + bilah dimensi). */
        app: {
          sidebar: '#1a1f27',
          sidebarInk: '#adb5bd',
          sidebarMuted: '#6c757d',
          accent: '#1d6fd6',
          'accent-hover': '#176cc9',
          rail: '#f4f7fb',
          'rail-border': '#e2e8f0',
          'rail-ink': '#475569',
        },
        canvas: '#f4f6f9',
        ink: '#0f172a',
        inst: {
          blue: '#023b63',
          'blue-deep': '#012a4a',
          gold: '#c9a227',
          'gold-bright': '#e3bc3a',
        },
        navy: {
          950: '#021524',
          900: '#052c4d',
          850: '#063556',
          800: '#0a3d62',
          700: '#0f4a73',
          600: '#155a8a',
        },
        gold: {
          50: '#fffbeb',
          100: '#fef3c7',
          400: '#e3bc3a',
          500: '#c9a227',
          600: '#a67f0f',
        },
      },
      fontFamily: {
        sans: ['"Public Sans"', 'system-ui', 'sans-serif'],
      },
      boxShadow: {
        card: '0 1px 2px rgba(15, 23, 42, 0.06)',
        header: '0 1px 0 rgba(15, 23, 42, 0.06)',
      },
      keyframes: {
        fadeInUp: {
          '0%': { opacity: '0', transform: 'translateY(8px)' },
          '100%': { opacity: '1', transform: 'translateY(0)' },
        },
        fadeIn: {
          '0%': { opacity: '0' },
          '100%': { opacity: '1' },
        },
        slideInLeft: {
          '0%': { opacity: '0', transform: 'translateX(-8px)' },
          '100%': { opacity: '1', transform: 'translateX(0)' },
        },
      },
      animation: {
        'fade-in-up': 'fadeInUp 0.35s ease-out forwards',
        'fade-in': 'fadeIn 0.25s ease-out forwards',
        'slide-in-left': 'slideInLeft 0.3s ease-out forwards',
      },
    },
  },
  plugins: [],
}
