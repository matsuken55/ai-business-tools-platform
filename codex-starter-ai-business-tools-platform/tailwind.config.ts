import type { Config } from "tailwindcss";

const config: Config = {
  content: [
    "./app/**/*.{js,ts,jsx,tsx,mdx}",
    "./components/**/*.{js,ts,jsx,tsx,mdx}",
    "./lib/**/*.{js,ts,jsx,tsx,mdx}"
  ],
  theme: {
    extend: {
      colors: {
        ink: "#17202a",
        muted: "#5d6b7a",
        line: "#d8e0e8",
        paper: "#fbfcfd",
        accent: "#0f766e",
        warm: "#f59e0b"
      },
      boxShadow: {
        soft: "0 16px 48px rgba(23, 32, 42, 0.08)"
      }
    }
  },
  plugins: []
};

export default config;
