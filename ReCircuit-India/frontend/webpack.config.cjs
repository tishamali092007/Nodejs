const path = require("path");
const HtmlWebpackPlugin = require("html-webpack-plugin");
const webpack = require("webpack");

module.exports = {
  mode: process.argv.includes("serve") ? "development" : "production",
  entry: "./src/main.jsx",
  output: { path: path.resolve(__dirname, "dist"), filename: "bundle.js", clean: true, publicPath: "/" },
  devServer: { port: 5173, open: true, historyApiFallback: true, hot: true },
  module: { rules: [
    { test: /\.(js|jsx)$/, exclude: /node_modules/, use: { loader: "babel-loader", options: { presets: ["@babel/preset-env", ["@babel/preset-react", { runtime: "automatic" }]] } } },
    { test: /\.css$/, use: ["style-loader", "css-loader", "postcss-loader"] }
  ]},
  resolve: { extensions: [".js", ".jsx"] },
  plugins: [new HtmlWebpackPlugin({ template: "./public/index.html" }), new webpack.DefinePlugin({ "process.env.REACT_APP_API_URL": JSON.stringify(process.env.REACT_APP_API_URL || "http://localhost:5000/api") })]
};