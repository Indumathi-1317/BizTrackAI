import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'

// https://vite.dev/config/
export default defineConfig({
  base: '/BizTrackAI/',
  plugins: [react()],
  build: {
    outDir: '.pages',
    assetsDir: '',
    emptyOutDir: true,
    rollupOptions: {
      output: {
        entryFileNames: 'built-app.js',
        chunkFileNames: 'built-[name].js',
        assetFileNames: 'built-[name][extname]',
      },
    },
  },
})
