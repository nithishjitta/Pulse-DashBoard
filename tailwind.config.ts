import type { Config } from "tailwindcss";
export default {
  darkMode: "class",
  content: ["./app/**/*.tsx", "./components/**/*.tsx"],
  theme: { extend: { colors: {
    bg: "var(--bg)", card: "var(--card)", fg: "var(--fg)", muted: "var(--muted)",
    line: "var(--line)", accent: "var(--accent)", hi: "var(--hi)", mint: "var(--mint)",
  }, fontFamily: { display: ["var(--f-display)"], sans: ["var(--f-body)"] } } },
} satisfies Config;