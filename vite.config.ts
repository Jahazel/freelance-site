import tailwindcss from '@tailwindcss/vite'
import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'

// https://vite.dev/config/
export default defineConfig(({ mode }) => ({
  plugins: [react(), tailwindcss()],
  build:
    mode === 'test'
      ? { outDir: 'dist-test', rolldownOptions: { input: ['index.html', 'tests/worst/index.html'] } }
      : undefined,
}))
