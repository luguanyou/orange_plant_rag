const path = require('path');

// 统一转换为正斜杠以兼容 glob 匹配
const resolvePath = (p) => path.resolve(__dirname, p).replace(/\\/g, '/');

/** @type {import('tailwindcss').Config} */
module.exports = {
  content: [
    resolvePath('./index.html'), 
    resolvePath('./App.vue'), 
    resolvePath('./pages/**/*.{vue,js,ts,jsx,tsx}'), 
    resolvePath('./components/**/*.{vue,js,ts,jsx,tsx}'), 
    resolvePath('./hooks/**/*.{ts,js}')
  ],
  theme: {
    extend: {},
  },
  plugins: [],
  corePlugins: {
    preflight: false
  }
}

