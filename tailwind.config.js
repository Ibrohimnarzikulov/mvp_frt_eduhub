/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      colors: {
        appbg:   'var(--color-bg)',
        surface: 'var(--color-surface)',
        card:    'var(--color-card)',
        primary: 'var(--color-primary)',
        accent:  'var(--color-accent)',
        apptext: 'var(--color-text)',
        muted:   'var(--color-text-muted)',
        danger:  'var(--color-danger)',
        amber:   'var(--color-amber)',
      },
      fontFamily: {
        syne:   ['Syne', 'sans-serif'],
        dmsans: ['DM Sans', 'sans-serif'],
      },
    },
  },
  plugins: [],
}
