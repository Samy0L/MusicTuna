import { defineConfig } from 'vite'
import vue from '@vitejs/plugin-vue'
import tailwindcss from '@tailwindcss/vite'

// În serviciul `app` din compose.yaml (MUSICTUNA_DOCKER=1), serverul de dezvoltare:
// - ascultă pe toate interfețele, ca portul 5173 să ajungă la browserul de pe Windows;
// - nu trece pe alt port, pentru că doar 5173 e publicat;
// - verifică fișierele periodic: modificările făcute pe Windows nu ajung ca evenimente în container.
//   Folderele care nu fac parte din aplicație sunt excluse, ca să nu consume procesor.
const inDocker = process.env.MUSICTUNA_DOCKER === '1'
const dockerWatch = {
  usePolling: true,
  interval: 300,
  ignored: ['**/docs/**', '**/dist/**', '**/coverage/**', '**/.playwright-mcp/**'],
}

// Local și în Docker aplicația e servită de la rădăcină ("/").
// Workflow-ul GitHub Pages construiește cu `--base=/<nume-repo>/`.
export default defineConfig({
  plugins: [vue(), tailwindcss()],
  server: inDocker ? { host: true, strictPort: true, watch: dockerWatch } : {},
  test: {
    environment: 'jsdom',
    include: ['tests/**/*.test.js'],
  },
})
