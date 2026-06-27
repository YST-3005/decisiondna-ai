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
        background: "#030712", // Very dark futuristic navy
        foreground: "#f3f4f6",
        card: "rgba(17, 24, 39, 0.45)", // Semi-transparent glassmorphic cards
        border: "rgba(255, 255, 255, 0.08)",
        
        // Agent Colors
        agentBlue: "#3b82f6",     // Document scanner (Electric Blue)
        agentPurple: "#a855f7",   // Hindsight memory (Neon Purple)
        agentCyan: "#06b6d4",     // Knowledge Graph (Cyan)
        agentGold: "#eab308",     // Decision Intelligence (Gold)
        agentRed: "#ef4444",      // Devil's Advocate (Crimson Red)
        agentGreen: "#10b981",    // Model Router (Emerald Green)
        agentWhite: "#f9fafb",    // Response Generator (White with Glow)
        agentOrange: "#f97316",   // Analytics Agent (Orange)
        agentHelix: "#22c55e",    // Learning Agent (Neon Helix)
      },
      fontFamily: {
        sans: ["var(--font-sans)", "Inter", "system-ui", "sans-serif"],
      },
      boxShadow: {
        glass: "0 8px 32px 0 rgba(0, 0, 0, 0.37)",
        "neon-blue": "0 0 15px rgba(59, 130, 246, 0.5)",
        "neon-purple": "0 0 15px rgba(168, 85, 247, 0.5)",
        "neon-green": "0 0 15px rgba(16, 185, 129, 0.5)",
        "neon-gold": "0 0 15px rgba(234, 179, 8, 0.5)",
        "neon-red": "0 0 15px rgba(239, 68, 68, 0.5)",
      },
      backdropBlur: {
        xs: "2px",
      },
      animation: {
        "spin-slow": "spin 20s linear infinite",
        "spin-reverse": "spin-reverse 15s linear infinite",
        pulse_glow: "pulse-glow 3s ease-in-out infinite",
        orbit_1: "orbit-1 12s linear infinite",
        orbit_2: "orbit-2 18s linear infinite",
        orbit_3: "orbit-3 24s linear infinite",
      },
      keyframes: {
        "spin-reverse": {
          "0%": { transform: "rotate(360deg)" },
          "100%": { transform: "rotate(0deg)" },
        },
        "pulse-glow": {
          "0%, 100%": { opacity: "0.45", filter: "brightness(1) blur(1px)" },
          "50%": { opacity: "0.95", filter: "brightness(1.5) blur(3px)" },
        },
      },
    },
  },
  plugins: [],
};

export default config;
