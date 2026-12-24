import tailwindcss from '@tailwindcss/vite'
import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'

const pages = ['index.html', 'drillmap.html']

// https://vite.dev/config/
export default defineConfig(({ mode }) => ({
  plugins: [react(), tailwindcss()],
  // Each project page is its own HTML file, so a shared link shows its title and description.
  build:
    mode === 'test'
      ? { outDir: 'dist-test', rolldownOptions: { input: [...pages, 'tests/worst/index.html'] } }
      : { rolldownOptions: { input: pages } },
}))
