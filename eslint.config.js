let js = require('@eslint/js')
let prettier = require('eslint-config-prettier')

module.exports = [
  js.configs.recommended,
  prettier,
  { languageOptions: { sourceType: 'commonjs' } }
]
