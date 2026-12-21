module.exports = {
  content: ["./public/index.html", "./src/**/*.{js,jsx}"],
  theme: { extend: { colors: {
    brand: { dark: "#111d1c", green: "#26847a", mint: "#e5f0ef", cream: "#f0f7f6", ink: "#0f1817" }
  }, boxShadow: { soft: "0 18px 55px rgba(17,28,27, .08)" } } },
  plugins: []
};