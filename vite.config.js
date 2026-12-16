import { defineConfig } from 'vite'
import vue from '@vitejs/plugin-vue'
import tailwindcss from '@tailwindcss/vite'

// Local și în Docker aplicația e servită de la rădăcină ("/").
// Workflow-ul GitHub Pages construiește cu `--base=/<nume-repo>/`.
export default defineConfig({
  plugins: [vue(), tailwindcss()],
  test: {
    environment: 'jsdom',
    include: ['tests/**/*.test.js'],
  },
})
