/*
 * Tailwind CSS v3 preset for Gooey
 *
 * Prerequisites:
 *   npm install -D tailwindcss postcss autoprefixer tailwindcss-animate
 *
 * Usage in consumer's tailwind.config.js:
 *
 * import { preset } from '@codinglabsau/gooey/presets/v3'
 * export default {
 *   presets: [preset],
 *   content: ['./node_modules/@codinglabsau/gooey/**\/*.js'],
 * }
 *
 * Usage in consumer's main CSS file:
 *
 * @tailwind base;
 * @tailwind components;
 * @tailwind utilities;
 * @import '@codinglabsau/gooey/dist/presets/slate.css';
 */
import animate from "tailwindcss-animate"
import plugin from "tailwindcss/plugin"

/**
 * shadcn-vue's chart is written for Tailwind v4, whose `bg-(--var)` shorthand v3 can't read —
 * its scanner doesn't even pick the class up — so the two the chart's indicators use are emitted
 * as base rules instead.
 */
const v4VariableShorthands = plugin(({ addBase }) => {
  addBase({
    ".bg-\\(--color-bg\\)": { "background-color": "var(--color-bg)" },
    ".border-\\(--color-border\\)": { "border-color": "var(--color-border)" },
  })
})

export default {
  darkMode: ["class"],
  safelist: ["dark"],

  theme: {
    extend: {
      colors: {
        border: "hsl(var(--border))",
        input: "hsl(var(--input))",
        field: "hsl(var(--field))",
        ring: "hsl(var(--ring))",
        background: "hsl(var(--background))",
        foreground: "hsl(var(--foreground))",
        primary: {
          DEFAULT: "hsl(var(--primary))",
          foreground: "hsl(var(--primary-foreground))",
        },
        secondary: {
          DEFAULT: "hsl(var(--secondary))",
          foreground: "hsl(var(--secondary-foreground))",
        },
        destructive: {
          DEFAULT: "hsl(var(--destructive))",
          foreground: "hsl(var(--destructive-foreground))",
        },
        success: {
          DEFAULT: "hsl(var(--success))",
          foreground: "hsl(var(--success-foreground))",
        },
        warning: {
          DEFAULT: "hsl(var(--warning))",
          foreground: "hsl(var(--warning-foreground))",
        },
        muted: {
          DEFAULT: "hsl(var(--muted))",
          foreground: "hsl(var(--muted-foreground))",
        },
        accent: {
          DEFAULT: "hsl(var(--accent))",
          foreground: "hsl(var(--accent-foreground))",
        },
        popover: {
          DEFAULT: "hsl(var(--popover))",
          foreground: "hsl(var(--popover-foreground))",
        },
        card: {
          DEFAULT: "hsl(var(--card))",
          foreground: "hsl(var(--card-foreground))",
        },
        sidebar: {
          DEFAULT: "hsl(var(--sidebar-background))",
          foreground: "hsl(var(--sidebar-foreground))",
          primary: "hsl(var(--sidebar-primary))",
          "primary-foreground": "hsl(var(--sidebar-primary-foreground))",
          accent: "hsl(var(--sidebar-accent))",
          "accent-foreground": "hsl(var(--sidebar-accent-foreground))",
          border: "hsl(var(--sidebar-border))",
          ring: "hsl(var(--sidebar-ring))",
        },
      },
      borderRadius: {
        xl: "calc(var(--radius) + 4px)",
        lg: "var(--radius)",
        md: "calc(var(--radius) - 2px)",
        sm: "calc(var(--radius) - 4px)",
        xs: "0.125rem",
      },
      keyframes: {
        "accordion-down": {
          from: { height: "0" },
          to: { height: "var(--radix-accordion-content-height)" },
        },
        "accordion-up": {
          from: { height: "var(--radix-accordion-content-height)" },
          to: { height: "0" },
        },
        "collapsible-down": {
          from: { height: "0" },
          to: { height: "var(--radix-collapsible-content-height)" },
        },
        "collapsible-up": {
          from: { height: "var(--radix-collapsible-content-height)" },
          to: { height: "0" },
        },
      },
      animation: {
        "accordion-down": "accordion-down 0.2s ease-out",
        "accordion-up": "accordion-up 0.2s ease-out",
        "collapsible-down": "collapsible-down 0.2s ease-in-out",
        "collapsible-up": "collapsible-up 0.2s ease-in-out",
      },
    },
  },

  plugins: [animate, v4VariableShorthands],
}
