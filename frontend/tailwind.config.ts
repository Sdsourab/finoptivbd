import type { Config } from "tailwindcss";

const config: Config = {
  content: ["./app/**/*.{ts,tsx}", "./components/**/*.{ts,tsx}"],
  theme: {
    extend: {
      colors: {
        "deep-forest-green": "#062E27",
        "emerald-green": "#0B8E4C",
        "lime-accent": "#B7E000",
        "lime-accent-hover": "#CAF224",
        "pure-white": "#FFFFFF",
        "light-gray": "#F4F7F6",
        graphite: "#13221F",

        "bg-main": "#041814",
        "bg-card": "#072620",
        "bg-hover": "#0B352D",
        "bg-active": "#104A3F",

        success: "#16C784",
        warning: "#FFC857",
        error: "#FF4D5A",
        info: "#3AA8FF",

        "text-primary": "#FFFFFF",
        "text-secondary": "#C9D6D3",
        "text-muted": "#8FA6A0",
      },
      backgroundImage: {
        "brand-gradient": "linear-gradient(90deg, #062E27 0%, #0B8E4C 50%, #B7E000 100%)",
      },
      fontFamily: {
        display: ["var(--font-display)", "sans-serif"],
        body: ["var(--font-body)", "sans-serif"],
        mono: ["var(--font-mono)", "monospace"],
      },
      fontSize: {
        "display-1": ["clamp(2.5rem, 1.8rem + 3.1vw, 4.25rem)", { lineHeight: "1.03", letterSpacing: "-0.03em" }],
        "display-2": ["clamp(1.9rem, 1.45rem + 1.6vw, 2.85rem)", { lineHeight: "1.08", letterSpacing: "-0.025em" }],
        "display-3": ["clamp(1.375rem, 1.15rem + 0.7vw, 1.875rem)", { lineHeight: "1.18", letterSpacing: "-0.02em" }],
        "display-4": ["1.2rem", { lineHeight: "1.32", letterSpacing: "-0.015em" }],
        body: ["1rem", { lineHeight: "1.65" }],
        small: ["0.875rem", { lineHeight: "1.55" }],
        caption: ["0.75rem", { lineHeight: "1.45" }],
      },
      boxShadow: {
        signature: "0 28px 80px -24px rgba(0,0,0,0.45)",
        editorial: "0 20px 60px -28px rgba(4,24,20,0.16)",
        glow: "0 0 30px rgba(183,224,0,0.22)",
      },
      backdropBlur: { glass: "18px" },
    },
  },
  plugins: [],
};

export default config;
