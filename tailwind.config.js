/** @type {import('tailwindcss').Config} */
const token = (name) => `rgb(var(--${name}) / <alpha-value>)`

export default {
  content: ['./index.html', './src/**/*.{ts,tsx}'],
  theme: {
    extend: {
      colors: {
        espresso: token('espresso'),
        roast: token('roast'),
        crema: token('crema'),
        muted: token('muted'),
        ember: token('ember'),
        ice: token('ice'),
      },
      fontFamily: {
        display: ['Unbounded', 'system-ui', 'sans-serif'],
        sans: ['"Hanken Grotesk"', 'system-ui', 'sans-serif'],
        mono: ['"IBM Plex Mono"', 'ui-monospace', 'monospace'],
      },
      fontSize: {
        // Fluid type scale
        'label': ['clamp(0.6875rem, 0.66rem + 0.12vw, 0.75rem)', { lineHeight: '1.4', letterSpacing: '0.14em' }],
        'body': ['clamp(1rem, 0.96rem + 0.2vw, 1.125rem)', { lineHeight: '1.6' }],
        'lead': ['clamp(1.125rem, 1.02rem + 0.5vw, 1.5rem)', { lineHeight: '1.5' }],
        'h3': ['clamp(1.375rem, 1.15rem + 1vw, 2rem)', { lineHeight: '1.15', letterSpacing: '-0.01em' }],
        'h2': ['clamp(2rem, 1.4rem + 3vw, 4.5rem)', { lineHeight: '1', letterSpacing: '-0.03em' }],
        'h1': ['clamp(2.75rem, 1.6rem + 6vw, 8rem)', { lineHeight: '0.95', letterSpacing: '-0.04em' }],
        'mega': ['clamp(4.5rem, 1rem + 17vw, 18rem)', { lineHeight: '0.85', letterSpacing: '-0.05em' }],
      },
      spacing: {
        gutter: 'var(--gutter)',
      },
      maxWidth: {
        site: '1600px',
      },
      transitionTimingFunction: {
        expo: 'cubic-bezier(0.16, 1, 0.3, 1)',
      },
      zIndex: {
        nav: '50',
        badge: '60',
        overlay: '70',
        curtain: '90',
        preloader: '100',
        cursor: '110',
      },
    },
  },
  plugins: [],
}
