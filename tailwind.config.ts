import type { Config } from "tailwindcss";

const config: Config = {
  content: [
    "./src/pages/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/components/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/app/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  theme: {
    extend: {
      colors: {
        brand: {
          // Per-store colours from Settings > Branding; defaults live in globals.css.
          primary: "rgb(var(--brand-primary) / <alpha-value>)",
          "primary-dark": "rgb(var(--brand-primary-dark) / <alpha-value>)",
          secondary: "rgb(var(--brand-secondary) / <alpha-value>)",
          "on-primary": "rgb(var(--brand-on-primary) / <alpha-value>)",     // text on the primary colour
          "on-secondary": "rgb(var(--brand-on-secondary) / <alpha-value>)", // text on the header & footer
          accent: "rgb(var(--brand-accent) / <alpha-value>)",              // coloured text: links, prices, highlights
          orange: "#f69a39",
          "orange-dark": "#e8880d",
          black: "#1e1e21",
          "dark-bg": "#1a1a1a",
          "darker-bg": "#010101",
        },
      },
      fontFamily: {
        sans: [
          "Inter",
          "system-ui",
          "-apple-system",
          "BlinkMacSystemFont",
          "Segoe UI",
          "sans-serif",
        ],
      },
      letterSpacing: {
        brand: "0.36px",
        "brand-wide": "0.84px",
        caps: "1.1094px",
      },
      transitionDuration: {
        "400": "400ms",
      },
      aspectRatio: {
        "3/4": "3 / 4",
        "4/3": "4 / 3",
        "tile-tall": "336 / 485",
        "tile-wide": "684 / 500",
      },
      maxWidth: {
        site: "1440px",
      },
    },
  },
  plugins: [],
};

export default config;
