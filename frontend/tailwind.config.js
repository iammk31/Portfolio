/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    extend: {
      fontFamily: {
        sans: ['Space Grotesk', 'Inter', 'system-ui', '-apple-system', 'sans-serif'],
        heading: ['Big Shoulders Display', 'Impact', 'sans-serif'],
        display: ['Big Shoulders Display', 'Plus Jakarta Sans', 'Inter', 'sans-serif'],
        body: ['Manrope', 'Space Grotesk', 'sans-serif'],
        serif: ['Instrument Serif', 'Georgia', 'serif'],
        mono: ['JetBrains Mono', 'monospace'],
      },
      colors: {
        obsidian: '#06080f',
        charcoal: '#0b0f1a',
        surface: '#111827',
        ivory: '#F4F1EA',
        parchment: '#ECE8DF',
        ink: '#141414',
        mutedInk: '#5E5A54',
        electric: '#2563EB',
        violet: '#7C3AED',
      },
      backgroundImage: {
        'grid-pattern':
          'linear-gradient(to right, rgba(255,255,255,0.03) 1px, transparent 1px), linear-gradient(to bottom, rgba(255,255,255,0.03) 1px, transparent 1px)',
      },
    },
  },
  plugins: [],
};
