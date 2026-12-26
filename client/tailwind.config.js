/** @type {import('tailwindcss').Config} */
export default {
  darkMode: ['class'],
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    container: {
      center: true,
      padding: '1.25rem',
      screens: {
        '2xl': '1380px',
      },
    },
    extend: {
      colors: {
        border: 'hsl(var(--border))',
        input: 'hsl(var(--input))',
        ring: 'hsl(var(--ring))',
        background: 'hsl(var(--background))',
        foreground: 'hsl(var(--foreground))',
        primary: {
          DEFAULT: 'hsl(var(--primary))',
          foreground: 'hsl(var(--primary-foreground))',
        },
        secondary: {
          DEFAULT: 'hsl(var(--secondary))',
          foreground: 'hsl(var(--secondary-foreground))',
        },
        destructive: {
          DEFAULT: 'hsl(var(--destructive))',
          foreground: 'hsl(var(--destructive-foreground))',
        },
        muted: {
          DEFAULT: 'hsl(var(--muted))',
          foreground: 'hsl(var(--muted-foreground))',
        },
        accent: {
          DEFAULT: 'hsl(var(--accent))',
          foreground: 'hsl(var(--accent-foreground))',
        },
        popover: {
          DEFAULT: 'hsl(var(--popover))',
          foreground: 'hsl(var(--popover-foreground))',
        },
        card: {
          DEFAULT: 'hsl(var(--card))',
          foreground: 'hsl(var(--card-foreground))',
        },
        navy: {
          50: '#eef2f7',
          100: '#d5dfec',
          200: '#afc2db',
          300: '#7f9ec4',
          400: '#5178a9',
          500: '#355c8c',
          600: '#27466f',
          700: '#1f3657',
          800: '#172740',
          900: '#0f1c2e',
          950: '#09111d',
        },
        gold: {
          50: '#fbf7eb',
          100: '#f5eac9',
          200: '#ebd290',
          300: '#dfb455',
          400: '#cf9832',
          500: '#b88224',
          600: '#98651c',
          700: '#794d19',
          800: '#643e1b',
          900: '#54351b',
        },
        ivory: {
          50: '#fdfcf9',
          100: '#f9f6ee',
          200: '#f2ece0',
          300: '#e8dfd0',
          400: '#d6c8b2',
        },
        terracotta: {
          50: '#fcf4ef',
          100: '#f7e4d8',
          200: '#edc5af',
          300: '#e09d7c',
          400: '#d0724d',
          500: '#b85633',
          600: '#9c4327',
          700: '#7e3521',
        },
        sage: {
          50: '#f2f6f3',
          100: '#e0eae3',
          200: '#c3d5c8',
          300: '#9ab7a3',
          400: '#6f937b',
          500: '#50745d',
          600: '#3e5c4a',
          700: '#334a3d',
        },
      },
      fontFamily: {
        serif: ['"Cormorant Garamond"', '"Playfair Display"', 'Georgia', 'serif'],
        display: ['"Playfair Display"', '"Cormorant Garamond"', 'Georgia', 'serif'],
        sans: ['Inter', '"Noto Sans"', '"Noto Sans Kannada"', '"Noto Sans Devanagari"', 'system-ui', 'sans-serif'],
      },
      borderRadius: {
        lg: 'var(--radius)',
        md: 'calc(var(--radius) - 2px)',
        sm: 'calc(var(--radius) - 4px)',
      },
      boxShadow: {
        editorial: '0 4px 24px -6px rgba(15, 28, 46, 0.08), 0 1px 4px rgba(15, 28, 46, 0.04)',
        'editorial-lg': '0 16px 40px -12px rgba(15, 28, 46, 0.14), 0 4px 12px rgba(15, 28, 46, 0.06)',
      },
      keyframes: {
        'fade-up': {
          '0%': { opacity: '0', transform: 'translateY(14px)' },
          '100%': { opacity: '1', transform: 'translateY(0)' },
        },
      },
      animation: {
        'fade-up': 'fade-up 0.55s ease-out forwards',
      },
    },
  },
  plugins: [],
};
