import type { Config } from "tailwindcss";

export default {
  content: ["./index.html", "./src/**/*.{ts,tsx}"],
  theme: {
    extend: {
      colors: {
        win: {
          blue: "#0078d4",
          blueDark: "#005a9e",
          glass: "rgba(20, 20, 20, 0.55)",
          border: "rgba(255,255,255,0.12)"
        }
      },
      boxShadow: {
        win: "0 18px 50px rgba(0,0,0,0.55)"
      },
      keyframes: {
        "toast-rise": {
          "0%": { opacity: "0", transform: "translateY(28px) scale(0.96)" },
          "100%": { opacity: "1", transform: "translateY(0) scale(1)" },
        },
      },
      animation: {
        "toast-rise": "toast-rise 0.42s cubic-bezier(0.22, 1, 0.36, 1) both",
      },
    }
  },
  plugins: []
} satisfies Config;

