import type { Config } from 'tailwindcss'

const config: Config = {
  content: [
    './app/**/*.{js,ts,jsx,tsx,mdx}',
    './components/**/*.{js,ts,jsx,tsx,mdx}',
    './lib/**/*.{js,ts,jsx,tsx,mdx}',
    './constants/**/*.{js,ts,jsx,tsx,mdx}',
  ],
  theme: {
    extend: {
      colors: {
        'green-primary': '#1D9E75',
        'green-dark':    '#085041',
        'green-light':   '#E8F8F2',
        'amber':         '#EF9F27',
        'coral':         '#D85A30',
        'surface':       '#F5F5F3',
        'brand-border':  '#E8E6E0',
        'text-primary':  '#1a1a18',
        'text-secondary':'#5F5E5A',
        'text-tertiary': '#B4B2A9',
      },
      borderRadius: {
        card:      '12px',
        component: '8px',
      },
    },
  },
  plugins: [],
}

export default config
