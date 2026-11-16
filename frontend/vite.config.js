import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'

// https://vite.dev/config/
export default defineConfig({
  plugins: [react()],
  css: {
    modules: {
      // Clasele se scriu kebab-case în .module.css (card-body)
      // și se folosesc camelCase în JSX (styles.cardBody)
      localsConvention: 'camelCaseOnly',
    },
  },
})
