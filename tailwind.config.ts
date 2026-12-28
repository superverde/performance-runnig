import type { Config } from 'tailwindcss'

const config: Config = {
  content: [
    './pages/**/*.{js,ts,jsx,tsx,mdx}',
    './components/**/*.{js,ts,jsx,tsx,mdx}',
    './app/**/*.{js,ts,jsx,tsx,mdx}',
  ],
  theme: {
    extend: {
      colors: {
        brand: {
          green: '#2EE6A8',
          blue: '#0066FF',
          dark: '#06110C',
          gray: '#0B1D15',
          muted: '#0B1D15',
          border: '#DDE6DF',
          text: '#4C5D54',
        },
      },
      fontFamily: {
        sans: ['var(--font-geist-sans)', 'system-ui', 'sans-serif'],
        mono: ['var(--font-geist-mono)', 'monospace'],
        display: ['var(--font-display)', 'Impact', 'Arial Narrow', 'sans-serif'],
      },
      typography: {
        invert: {
          css: {
            '--tw-prose-body': '#d4d4d4',
            '--tw-prose-headings': '#ffffff',
            '--tw-prose-links': '#0A7A55',
            '--tw-prose-bold': '#ffffff',
            '--tw-prose-code': '#0A7A55',
            '--tw-prose-pre-bg': '#111111',
          },
        },
      },
    },
  },
  plugins: [],
}

export default config
