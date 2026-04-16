const plugins = [
  require('tailwindcss')(),
  require('autoprefixer')()
];

const platform = process.env.UNI_PLATFORM || process.env.VUE_APP_PLATFORM || '';
const isMiniProgram = /^mp-/.test(platform);

if (isMiniProgram) {
  plugins.push(require('weapp-tailwindcss')());
}

module.exports = {
  plugins
};
