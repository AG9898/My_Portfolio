const plugin = require('tailwindcss/plugin')

// Window contents lay out by the window's width, never the browser's.
// Needs an ancestor with the `win-container` class (AppFrame provides it).
const WINDOW_WIDTHS = { 'win-sm': 440, 'win-md': 560, 'win-lg': 720, 'win-xl': 860 }

/** @type {import('tailwindcss').Config} */
module.exports = {
  content: [
    './src/pages/**/*.{js,ts,jsx,tsx,mdx}',
    './src/components/**/*.{js,ts,jsx,tsx,mdx}',
    './src/app/**/*.{js,ts,jsx,tsx,mdx}',
  ],
  theme: {
    extend: {
      colors: {
        // Legacy next.js vars (keep for any scaffolded usage)
        background: 'var(--background)',
        foreground: 'var(--foreground)',
        // Semantic surface tokens (flip between dark/light via CSS vars)
        desktop:         'var(--color-desktop)',
        window:          'var(--color-window)',
        chrome:          'var(--color-chrome)',
        'glass-edge':    'var(--color-glass-edge)',
        'label-primary':   'var(--color-label-primary)',
        'label-secondary': 'var(--color-label-secondary)',
        accent:          'var(--color-accent)',
        // Behind white text, where the plain accent is too light to read
        'accent-strong':   'var(--color-accent-strong)',
        'label-tertiary':  'var(--color-label-tertiary)',
        // Window contents: opaque, so text contrast never depends on the wallpaper
        paper:           'var(--color-paper)',
        'paper-raised':  'var(--color-paper-raised)',
        ink:             'var(--color-ink)',
        'ink-soft':      'var(--color-ink-soft)',
        rule:            'var(--color-rule)',
        bar:             'var(--color-bar)',
        // Each app's own colour, set by data-app-tint on AppFrame
        tint:            'var(--tint)',
        'tint-ink':      'var(--tint-ink)',
        // macOS system semantic colors (dark-canonical; light inversion handled by globals.css)
        'system-blue':   '#0A84FF',
        'system-red':    '#FF453A',
        'system-green':  '#30D158',
        'system-yellow': '#FFD60A',
        // Traffic lights — fixed, never change
        'traffic-red':    '#FF5F57',
        'traffic-yellow': '#FEBC2E',
        'traffic-green':  '#28C840',
        // PigeonCoop's sample session: a dark canvas and its state colours
        'pigeon-canvas':  '#0f1218',
        'pigeon-node':    '#1b212c',
        'pigeon-line':    '#3a4456',
        'pigeon-text':    '#e6ebf5',
        'pigeon-muted':   '#9aa5b8',
        'pigeon-run':     '#73d8d3',
        'pigeon-done':    '#69c98d',
        'pigeon-paused':  '#d6a657',
        // Cloo Storm product palette (intentionally fixed across portfolio themes)
        'cloo-frame':   '#0f0f16',
        'cloo-surface': '#1a1b26',
        'cloo-raised':  '#24283b',
        'cloo-border':  '#2a2e42',
        'cloo-accent':  '#bb9af7',
        'cloo-primary': '#c0caf5',
        'cloo-text':    '#a9b1d6',
        'cloo-muted':   '#8b94bf',
        'cloo-success': '#9ece6a',
        'cloo-warning': '#e0af68',
        'cloo-error':   '#f7768e',
        'cloo-info':    '#7dcfff',
      },
    },
  },
  plugins: [
    plugin(({ addVariant }) => {
      for (const [name, width] of Object.entries(WINDOW_WIDTHS)) {
        addVariant(name, `@container win (min-width: ${width}px)`)
      }
    }),
  ],
}
