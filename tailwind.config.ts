import type { Config } from "tailwindcss";

const config: Config = {
  content: ["./src/**/*.{js,ts,jsx,tsx,mdx}"],
  theme: {
    extend: {
      colors: {
        "brand-green": "#00ED64",
        "brand-green-dark": "#00684A",
        "brand-green-mid": "#71E5A5",
        "brand-green-soft": "#E6F9EF",
        "brand-teal-deep": "#001E2B",
        "brand-teal": "#023430",
        "brand-teal-mid": "#0A4A3F",
        canvas: "#FFFFFF",
        "canvas-dark": "#0F1C1A",
        surface: "#F9FBFA",
        "surface-soft": "#F2F6F4",
        "surface-feature": "#E6F9EF",
        hairline: "#E8EDEB",
        "hairline-soft": "#EEF2F0",
        "hairline-strong": "#D2DBD7",
        "hairline-dark": "#2E4A43",
        ink: "#001E2B",
        charcoal: "#1C2D38",
        slate: "#5C6C75",
        steel: "#6C7A83",
        stone: "#9AA5AB",
        muted: "#B8C0C2",
        "on-dark": "#FFFFFF",
        "on-dark-muted": "#9FB6AD",
        "on-primary": "#001E2B",
      },
      fontFamily: {
        display: ["var(--font-instrument-sans)", "system-ui", "sans-serif"],
        body: ["var(--font-instrument-sans)", "system-ui", "sans-serif"],
        mono: [
          "var(--font-source-code)",
          "'SF Mono'",
          "Menlo",
          "Consolas",
          "monospace",
        ],
      },
      borderRadius: {
        xs: "4px",
        sm: "6px",
        md: "8px",
        lg: "12px",
        xl: "16px",
        xxl: "24px",
        full: "9999px",
      },
      boxShadow: {
        "elev-4": "rgba(0, 30, 43, 0.16) 0px 16px 48px -8px",
      },
    },
  },
  plugins: [],
};

export default config;
