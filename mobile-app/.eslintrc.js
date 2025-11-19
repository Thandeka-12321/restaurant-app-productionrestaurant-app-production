module.exports = {
  env: {
    'react-native': true,
    jest: true,
    node: true
  },
  extends: ['react-native', 'prettier'],
  plugins: ['prettier'],
  rules: {
    'prettier/prettier': 'error',
    'react/react-in-jsx-scope': 'off',
    'react-native/no-raw-text': 'off'
  }
};
