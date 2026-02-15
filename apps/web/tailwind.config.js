module.exports = {
  content: ["./index.html", "./src/**/*.{ts,tsx}"],
  theme: {
    extend: {
      colors: {
        shell: {
          50: "#f3f8ff",
          100: "#dce8ff",
          400: "#6ba0f9",
          700: "#1d4ed8",
        },
      },
      boxShadow: {
        panel:
          "0 18px 48px -40px rgb(15 23 42 / 0.55), 0 24px 60px -30px rgb(15 23 42 / 0.35)",
      },
      borderRadius: {
        xl: "1.15rem",
      },
    },
  },
  plugins: [],
};
