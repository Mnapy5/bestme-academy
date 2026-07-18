import tailwindcss from '@tailwindcss/vite'
import react from '@vitejs/plugin-react'
import path from 'path'
import { fileURLToPath, URL } from 'url'
import { defineConfig } from 'vite'

export default defineConfig({
  plugins: [react(), tailwindcss()],
  resolve: {
    alias: {
      '@': path.resolve(fileURLToPath(new URL('.', import.meta.url)), './src'),
      '@components': path.resolve(fileURLToPath(new URL('.', import.meta.url)), './src/components'),
      '@pages': path.resolve(fileURLToPath(new URL('.', import.meta.url)), './src/pages'),
      '@hooks': path.resolve(fileURLToPath(new URL('.', import.meta.url)), './src/hooks'),
      '@utils': path.resolve(fileURLToPath(new URL('.', import.meta.url)), './src/utils'),
      '@assets': path.resolve(fileURLToPath(new URL('.', import.meta.url)), './src/assets'),
    },
  },
  server: {
    port: 5173,
    host: true,
    proxy: {
      '/api/v1': {
        target: 'http://localhost:8000',
        changeOrigin: true,
        secure: false,
      },
      '/storage': {
        target: 'http://localhost:8000',
        changeOrigin: true,
        secure: false,
      },
    },
  },
})
