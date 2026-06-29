import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import path from 'path'
import fs from 'fs'

export default defineConfig({
  plugins: [react()],
  resolve: { alias: { '@': path.resolve(__dirname, 'src') } },
  server: {
    port: 5173,
    proxy: { '/api': { target: 'http://localhost:3001', changeOrigin: true } },
  },
  configureServer(server) {
    // تجنب 404 لـ favicon.ico في التطوير: إرجاع favicon.svg
    server.middlewares.use((req, res, next) => {
      if (req.url === '/favicon.ico') {
        const svgPath = path.resolve(__dirname, 'public/favicon.svg')
        if (fs.existsSync(svgPath)) {
          res.setHeader('Content-Type', 'image/svg+xml')
          res.end(fs.readFileSync(svgPath))
          return
        }
      }
      next()
    })
  },
})
