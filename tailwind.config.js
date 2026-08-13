/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        sand: {
          50: '#FDFBF9',
          100: '#FBF8F5',
          200: '#F4F0EA',
          300: '#EBE6DF',
          400: '#D8D0C5',
          500: '#B8AD9E',
        },
        terracotta: {
          50: '#FDF6F3',
          100: '#F9ECE7',
          200: '#F2D5CB',
          300: '#E7B3A2',
          400: '#D98971',
          500: '#C85A32', // Primary Warm Accent
          600: '#B54924',
          700: '#94381B',
          800: '#77301B',
          900: '#612A1B',
        },
        espresso: {
          50: '#F7F6F6',
          100: '#EAE8E7',
          200: '#D5D1CF',
          300: '#B5AEAA',
          400: '#8E8580',
          500: '#6E6662',
          700: '#3D3735',
          800: '#2D2826',
          900: '#1A1615', // Main Deep Text
        },
        crimson: {
          50: '#FDF0EE',
          100: '#FCE0DB',
          200: '#F9C5BB',
          300: '#F49C8B',
          400: '#ED6C55',
          500: '#D9381E', // SOS Emergency Crimson
          600: '#C4260D',
          700: '#A31C07',
          800: '#861B0B',
          900: '#6F1C0E',
        },
        emerald: {
          50: '#F2F9F5',
          100: '#E2F2E7',
          500: '#2E6B4F', // Safe / Verified
          700: '#1F4B37',
        },
        ochre: {
          50: '#FDF9F2',
          100: '#FAF0DE',
          500: '#D99B26', // Warning / Medium Risk
          700: '#A37014',
        }
      },
      fontFamily: {
        serif: ['Playfair Display', 'Georgia', 'serif'],
        sans: ['Plus Jakarta Sans', 'Inter', 'sans-serif'],
        mono: ['JetBrains Mono', 'monospace'],
      },
      boxShadow: {
        'warm-sm': '0 2px 8px rgba(26, 22, 21, 0.04), 0 1px 2px rgba(26, 22, 21, 0.02)',
        'warm-md': '0 8px 24px rgba(26, 22, 21, 0.06), 0 2px 6px rgba(26, 22, 21, 0.03)',
        'warm-lg': '0 16px 40px rgba(26, 22, 21, 0.08), 0 4px 12px rgba(26, 22, 21, 0.04)',
        'crimson-glow': '0 0 40px rgba(217, 56, 30, 0.45)',
      },
      borderRadius: {
        '2xl': '1rem',
        '3xl': '1.5rem',
        '4xl': '2rem',
      }
    },
  },
  plugins: [],
}
