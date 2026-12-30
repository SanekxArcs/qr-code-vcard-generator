const token = (name) => `rgb(var(--${name}) / <alpha-value>)`;

/** @type {import('tailwindcss').Config} */
module.exports = {
  content: ["./src/**/*.{js,jsx}"],
  theme: {
    extend: {
      colors: {
        ground: token("ground"),
        surface: token("surface"),
        body: token("body"),
        muted: token("muted"),
        line: token("line"),
        edge: token("edge"),
        accent: token("accent"),
        "on-accent": token("on-accent"),
        danger: token("danger"),
      },
      fontFamily: {
        sans: ["Noto Sans", "system-ui", "sans-serif"],
        mono: ["Geist Mono", "ui-monospace", "Consolas", "monospace"],
      },
      fontWeight: { heading: "550" },
    },
  },
  plugins: [],
};
