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
      }
    }
  },
  plugins: []
} satisfies Config;

