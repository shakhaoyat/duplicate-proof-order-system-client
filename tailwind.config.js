const { heroui } = require('@heroui/react');

/** @type {import('tailwindcss').Config} */
module.exports = {
  content: [
    './src/**/*.{js,jsx,ts,tsx}',
    './node_modules/@heroui/theme/dist/**/*.{js,ts,jsx,tsx}',
  ],
  theme: {
    extend: {
      colors: {
        obsidian: '#11100E',
        'obsidian-card': '#1B1916',
        'obsidian-elevated': '#25221D',
        champagne: '#C6A76B',
        'champagne-hover': '#D8BC8A',
        ivory: '#F3EBDD',
        'warm-gray': '#A69D90',
        'warm-border': '#39332A',
        sage: '#82966A',
        terracotta: '#C16B60',
      },
      fontFamily: {
        serif: ['"Cormorant Garamond"', '"Didot"', '"Bodoni MT"', 'Georgia', 'serif'],
        sans: ['"Plus Jakarta Sans"', '"Inter"', 'system-ui', 'sans-serif'],
        mono: ['"JetBrains Mono"', 'ui-monospace', 'SFMono-Regular', 'monospace'],
      },
    },
  },
  darkMode: 'class',
  plugins: [
    heroui({
      defaultTheme: 'dark',
      themes: {
        dark: {
          colors: {
            background: '#11100E',
            foreground: '#F3EBDD',
            primary: {
              DEFAULT: '#C6A76B',
              foreground: '#11100E',
            },
            default: {
              DEFAULT: '#25221D',
              foreground: '#F3EBDD',
            },
            success: {
              DEFAULT: '#82966A',
              foreground: '#11100E',
            },
            danger: {
              DEFAULT: '#C16B60',
              foreground: '#F3EBDD',
            },
          },
        },
      },
    }),
  ],
};
