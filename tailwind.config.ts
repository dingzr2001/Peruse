import type { Config } from 'tailwindcss';

const config: Config = {
  content: ['./index.html', './src/**/*.{ts,tsx}'],
  theme: {
    extend: {
      // Theme CSS variables will be wired in here as feature/themes develops.
      // e.g. colors: { background: 'var(--color-background)', ... }
    },
  },
  plugins: [],
};

export default config;
