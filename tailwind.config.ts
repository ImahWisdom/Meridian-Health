import type { Config } from "tailwindcss";
export default {
  content: ["./app/**/*.{ts,tsx}", "./components/**/*.{ts,tsx}", "./lib/**/*.{ts,tsx}"],
  theme: { extend: {
    colors: {
      ink: "#0E1F1C", muted: "#52635F", line: "#DDE5E1", danger: "#C2362F",
      sage: { 50: "#F3F7F5", 100: "#E5EEEA", 200: "#CADBD3" },
      brand: { DEFAULT: "#0E5A4A", 600: "#0B4A3D", 700: "#083A30", 900: "#05261F" },
      lime: { DEFAULT: "#D4EC73" },
    },
    fontFamily: { display: ["var(--font-display)", "system-ui", "sans-serif"], sans: ["var(--font-sans)", "system-ui", "sans-serif"] },
    boxShadow: { card: "0 1px 2px rgba(14,31,28,.05), 0 10px 28px -14px rgba(14,31,28,.16)" },
    keyframes: { bar: { "0%": { transform: "translateX(-100%)" }, "100%": { transform: "translateX(250%)" } } },
    animation: { bar: "bar 1.2s ease-in-out infinite" },
  } },
  plugins: [],
} satisfies Config;
