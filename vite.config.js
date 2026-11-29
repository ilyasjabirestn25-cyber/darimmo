import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

// En dev, /api et /uploads sont envoyés vers le backend PHP (php -S localhost:8000)
const php = { target: 'http://localhost:8000', changeOrigin: true }
export default defineConfig({
  plugins: [react()],
  server: { proxy: { '/api': php, '/uploads': php } },
})
