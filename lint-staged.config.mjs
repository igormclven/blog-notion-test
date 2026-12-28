const config = {
  '*.{js,jsx,ts,tsx}': ['eslint --fix', 'prettier --write'],
  '*.{json,md,mdx,css,html,yml,yaml,scss,sass}': ['prettier --write'],
}

export default config
