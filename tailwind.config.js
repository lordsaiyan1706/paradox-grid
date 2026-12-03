/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{ts,tsx}'],
  theme: {
    extend: {
      colors: {
        ink: { 950: '#0b0f18', 900: '#10151f', 850: '#141a26', 800: '#18202e', 700: '#222b3c', 600: '#2e3a4f', 500: '#46536b' },
        paper: { DEFAULT: '#f2ece0', dim: '#c9c2b4', mute: '#8c93a3' },
        knight: { DEFAULT: '#74b08d', dim: '#3f6b53', deep: '#1c3326' },
        knave: { DEFAULT: '#cf7171', dim: '#7a4040', deep: '#3a1d1f' },
        gold: { DEFAULT: '#d6ad5c', dim: '#8a6f3a', deep: '#33291a' },
        /** Refined palette used by the cinematic introduction. */
        cine: { night: '#10131C', slate: '#202634', ivory: '#F0EBDD', sage: '#A5C7B4', rose: '#D18B91', gold: '#C6A86A' },
      },
      fontFamily: {
        display: ['Fraunces', 'Georgia', 'serif'],
        sans: ['Inter', 'system-ui', '-apple-system', 'Segoe UI', 'sans-serif'],
      },
      keyframes: {
        shake: { '0%,100%': { transform: 'translateX(0)' }, '20%,60%': { transform: 'translateX(-4px)' }, '40%,80%': { transform: 'translateX(4px)' } },
        pop: { '0%': { transform: 'scale(0.96)', opacity: '0' }, '100%': { transform: 'scale(1)', opacity: '1' } },
        fadein: { '0%': { opacity: '0' }, '100%': { opacity: '1' } },
        rise: { '0%': { transform: 'translateY(8px)', opacity: '0' }, '100%': { transform: 'translateY(0)', opacity: '1' } },
        glow: { '0%': { boxShadow: '0 0 0 0 rgba(116,176,141,0)' }, '40%': { boxShadow: '0 0 0 3px rgba(116,176,141,0.55)' }, '100%': { boxShadow: '0 0 0 0 rgba(116,176,141,0)' } },
      },
      animation: {
        shake: 'shake 0.45s ease-in-out',
        pop: 'pop 0.22s ease-out',
        fadein: 'fadein 0.25s ease-out',
        rise: 'rise 0.35s ease-out both',
        glow: 'glow 1.1s ease-out both',
      },
    },
  },
  plugins: [],
};
