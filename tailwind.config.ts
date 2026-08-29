import type { Config } from 'tailwindcss';

const config: Config = {
  darkMode: 'class',
  content: [
    './src/pages/**/*.{js,ts,jsx,tsx,mdx}',
    './src/components/**/*.{js,ts,jsx,tsx,mdx}',
    './src/app/**/*.{js,ts,jsx,tsx,mdx}',
  ],
  theme: {
    extend: {
      colors: {
        background: {
          dark: '#0F1115',
          light: '#FAFAF9',
        },
        surface: {
          dark: '#1A1D23',
          light: '#FFFFFF',
          darkMuted: '#242831',
          lightMuted: '#F4F4F5',
        },
        primary: {
          DEFAULT: '#6D5EF5',
          hover: '#5B4BE3',
          light: '#EEECFE',
          dark: '#4B3BC4',
        },
        secondary: {
          DEFAULT: '#F5A623',
          hover: '#E09214',
          light: '#FEF6E9',
        },
        confidence: {
          high: '#3DD68C',
          low: '#F5A623',
          none: '#EF4444',
        },
        text: {
          primaryDark: '#F2F2F5',
          primaryLight: '#1A1D23',
          secondary: '#8B8F9A',
          muted: '#636875',
        },
        border: {
          dark: '#2A2E39',
          light: '#E4E4E7',
        }
      },
      fontFamily: {
        sans: ['Inter', '-apple-system', 'BlinkMacSystemFont', 'Segoe UI', 'Roboto', 'sans-serif'],
        heading: ['Manrope', 'Sora', 'Inter', 'sans-serif'],
        mono: ['JetBrains Mono', 'Fira Code', 'Courier New', 'monospace'],
      },
      boxShadow: {
        'soft-dark': '0 8px 30px rgba(0, 0, 0, 0.35)',
        'soft-light': '0 8px 30px rgba(0, 0, 0, 0.06)',
      }
    },
  },
  plugins: [],
};

export default config;
