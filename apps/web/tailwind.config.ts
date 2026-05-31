import type { Config } from 'tailwindcss';
export default {
  content: ['./app/**/*.{ts,tsx}', './components/**/*.{ts,tsx}'],
  theme: { extend: {
    fontFamily: { sans: ['Arial', 'Helvetica', 'sans-serif'], display: ['Arial', 'Helvetica', 'sans-serif'] },
    colors: { ink: { 900:'#0b1220',800:'#0f172a',700:'#1f2a44',600:'#334155',500:'#64748b',400:'#94a3b8',200:'#e2e8f0' }, accent: { 500:'#4f46e5',600:'#4338ca' } },
  } }, plugins: [],
} satisfies Config;
