/** @type {import('tailwindcss').Config} */
module.exports = {
  content: ["./src/**/*.{js,ts,jsx,tsx,mdx}"],
  theme: {
    extend: {
      colors: {
        signal: {
          black: "#030712",
          navy: "#06111f",
          panel: "#0a1a2d",
          cyan: "#30d9ff",
          green: "#5cff9d",
          red: "#ff4f62",
          amber: "#ffd166",
          muted: "#8ea8bb"
        }
      },
      boxShadow: {
        glow: "0 0 42px rgba(48, 217, 255, 0.18)",
        green: "0 0 36px rgba(92, 255, 157, 0.2)"
      }
    }
  },
  plugins: []
};
