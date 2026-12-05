/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    extend: {
      colors: {
        forest: {
          DEFAULT: '#123C2A',
          50: '#EEF5F1',
          100: '#D4E6DC',
          200: '#A9CDBA',
          600: '#1D5C41',
          700: '#164933',
          800: '#123C2A',
          900: '#0B261B',
        },
        leaf: {
          DEFAULT: '#2E8B57',
          50: '#EDF8F2',
          100: '#D1F0DF',
          500: '#2E8B57',
          600: '#247045',
          700: '#1B5635',
        },
        harvest: {
          DEFAULT: '#F4C542',
          50: '#FEF9E7',
          100: '#FDF0C4',
          300: '#F8DA7D',
          400: '#F4C542',
          500: '#E0AA1B',
          600: '#B8870F',
        },
        cream: {
          DEFAULT: '#F8F7F0',
          50: '#FCFBF7',
          100: '#F8F7F0',
          200: '#EEECE0',
          300: '#E2DFCE',
        },
        charcoal: {
          DEFAULT: '#1E2421',
          muted: '#4A5550',
        },
      },
      fontFamily: {
        sans: [
          '"Plus Jakarta Sans"',
          'system-ui',
          '-apple-system',
          'BlinkMacSystemFont',
          '"Segoe UI"',
          'Roboto',
          'sans-serif',
        ],
        display: [
          '"Plus Jakarta Sans"',
          'system-ui',
          '-apple-system',
          'sans-serif',
        ],
      },
      boxShadow: {
        card: '0 4px 20px -2px rgba(18, 60, 42, 0.06), 0 1px 4px -1px rgba(18, 60, 42, 0.04)',
        soft: '0 10px 30px -5px rgba(18, 60, 42, 0.10)',
      },
    },
  },
  plugins: [],
};
