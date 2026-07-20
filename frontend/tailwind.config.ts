import type { Config } from "tailwindcss";

const config: Config = {
  darkMode: ["class"],
  content: [
    "./src/pages/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/components/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/app/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  theme: {
    extend: {
      colors: {
        // Brand palette
        brand: {
          50:  "#f0f4ff",
          100: "#e0eaff",
          200: "#c7d7fe",
          300: "#a5b8fc",
          400: "#818cf8",
          500: "#6366f1",
          600: "#4f46e5",
          700: "#4338ca",
          800: "#3730a3",
          900: "#312e81",
          950: "#1e1b4b",
        },
        // Accent – electric violet
        accent: {
          50:  "#faf5ff",
          100: "#f3e8ff",
          200: "#e9d5ff",
          300: "#d8b4fe",
          400: "#c084fc",
          500: "#a855f7",
          600: "#9333ea",
          700: "#7e22ce",
          800: "#6b21a8",
          900: "#581c87",
        },
        // Success / error / warning
        success: { DEFAULT: "#22c55e", light: "#dcfce7", dark: "#15803d" },
        danger:  { DEFAULT: "#ef4444", light: "#fee2e2", dark: "#b91c1c" },
        warning: { DEFAULT: "#f59e0b", light: "#fef3c7", dark: "#b45309" },
        // Neutral surface tokens
        surface: {
          DEFAULT: "#0f0f13",
          50:      "#fafafa",
          100:     "#f4f4f5",
          800:     "#1c1c22",
          900:     "#141418",
          950:     "#0a0a0e",
        },
      },
      fontFamily: {
        sans:  ["Inter", "system-ui", "sans-serif"],
        mono:  ["JetBrains Mono", "Fira Code", "monospace"],
        display: ["Cal Sans", "Inter", "system-ui", "sans-serif"],
      },
      fontSize: {
        "2xs": ["0.625rem", { lineHeight: "0.875rem" }],
      },
      borderRadius: {
        "4xl": "2rem",
        "5xl": "2.5rem",
      },
      backgroundImage: {
        "gradient-radial":    "radial-gradient(var(--tw-gradient-stops))",
        "gradient-conic":     "conic-gradient(from 180deg at 50% 50%, var(--tw-gradient-stops))",
        "hero-glow":          "radial-gradient(ellipse 80% 60% at 50% -10%, rgba(99,102,241,0.35), transparent)",
        "card-glow":          "radial-gradient(ellipse 60% 60% at 50% 50%, rgba(99,102,241,0.08), transparent)",
        "noise":              "url('/noise.svg')",
      },
      boxShadow: {
        "glow-sm":   "0 0 12px rgba(99,102,241,0.3)",
        "glow-md":   "0 0 24px rgba(99,102,241,0.4)",
        "glow-lg":   "0 0 48px rgba(99,102,241,0.4)",
        "card":      "0 1px 3px rgba(0,0,0,0.4), 0 1px 2px rgba(0,0,0,0.6)",
        "card-hover":"0 4px 16px rgba(0,0,0,0.5), 0 0 0 1px rgba(99,102,241,0.25)",
      },
      keyframes: {
        "fade-in":   { from: { opacity: "0" },                      to: { opacity: "1" } },
        "fade-up":   { from: { opacity: "0", transform: "translateY(16px)" }, to: { opacity: "1", transform: "translateY(0)" } },
        "fade-down": { from: { opacity: "0", transform: "translateY(-16px)" }, to: { opacity: "1", transform: "translateY(0)" } },
        "slide-in":  { from: { transform: "translateX(-100%)" },    to: { transform: "translateX(0)" } },
        "scale-in":  { from: { opacity: "0", transform: "scale(0.95)" }, to: { opacity: "1", transform: "scale(1)" } },
        "shimmer":   { from: { backgroundPosition: "-200% 0" },     to: { backgroundPosition: "200% 0" } },
        "pulse-slow":{ "0%,100%": { opacity: "1" },                  "50%": { opacity: "0.5" } },
        "spin-slow": { from: { transform: "rotate(0deg)" },          to: { transform: "rotate(360deg)" } },
        "bounce-sm": { "0%,100%": { transform: "translateY(0)" },    "50%": { transform: "translateY(-4px)" } },
        "typing":    { from: { width: "0" },                         to: { width: "100%" } },
        "progress":  { from: { width: "0%" },                        to: { width: "var(--progress-width)" } },
      },
      animation: {
        "fade-in":   "fade-in 0.3s ease-out",
        "fade-up":   "fade-up 0.4s ease-out",
        "fade-down": "fade-down 0.4s ease-out",
        "scale-in":  "scale-in 0.2s ease-out",
        "shimmer":   "shimmer 2s linear infinite",
        "pulse-slow":"pulse-slow 2s ease-in-out infinite",
        "spin-slow": "spin-slow 3s linear infinite",
        "bounce-sm": "bounce-sm 1s ease-in-out infinite",
      },
    },
  },
  plugins: [],
};

export default config;
