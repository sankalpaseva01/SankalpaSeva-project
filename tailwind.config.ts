import type { Config } from 'tailwindcss';
const config: Config = { content: ['./src/**/*.{js,ts,jsx,tsx,mdx}'], theme: { extend: { colors: { saffron: '#FF7A00', cream: '#FFF8E7', gold: '#D4A017', ink: '#1F1A17', muted: '#5C534E' }, boxShadow: { warm: '0 10px 30px rgba(98, 58, 13, .08)' } } }, plugins: [] };
export default config;
