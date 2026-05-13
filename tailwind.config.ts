import type { Config } from "tailwindcss";

const config: Config = {
  content: ["./src/**/*.{ts,tsx}"],
  theme: {
    extend: {
      colors: {
        // Fresh editorial palette — not the usual AI dark UI
        bone: {
          DEFAULT: "#F5F1EA",
          50: "#FAF7F2",
          100: "#F5F1EA",
          200: "#ECE5D8",
          300: "#DCD1BD",
        },
        ink: {
          DEFAULT: "#1C1A17",
          soft: "#2E2A25",
          muted: "#6B635A",
        },
        clay: {
          // terracotta accent
          DEFAULT: "#C66B3D",
          50: "#F6E2D6",
          100: "#EEC6AE",
          500: "#C66B3D",
          600: "#A8532A",
          700: "#84401F",
        },
        sage: {
          DEFAULT: "#6E8B6A",
          50: "#E3ECDF",
          100: "#C6D7C0",
          500: "#6E8B6A",
          600: "#52704F",
        },
        cream: "#FFFDF8",
      },
      fontFamily: {
        serif: ['"Instrument Serif"', "Georgia", "serif"],
        sans: ['"Inter"', "system-ui", "sans-serif"],
        mono: ['"JetBrains Mono"', "ui-monospace", "monospace"],
      },
      boxShadow: {
        polaroid:
          "0 1px 2px rgba(28,26,23,0.04), 0 8px 24px -8px rgba(28,26,23,0.18)",
        ticket:
          "0 1px 0 rgba(28,26,23,0.06), 0 6px 20px -10px rgba(28,26,23,0.25)",
      },
      backgroundImage: {
        grain:
          "radial-gradient(rgba(28,26,23,0.05) 1px, transparent 1px)",
      },
      backgroundSize: {
        grain: "4px 4px",
      },
      keyframes: {
        "slide-up": {
          "0%": { transform: "translateY(8px)", opacity: "0" },
          "100%": { transform: "translateY(0)", opacity: "1" },
        },
        shimmer: {
          "0%": { backgroundPosition: "-200% 0" },
          "100%": { backgroundPosition: "200% 0" },
        },
      },
      animation: {
        "slide-up": "slide-up 400ms cubic-bezier(0.22, 1, 0.36, 1)",
        shimmer: "shimmer 2.4s linear infinite",
      },
    },
  },
  plugins: [],
};

export default config;
