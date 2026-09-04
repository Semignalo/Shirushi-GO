import path from 'node:path'
import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'
import basicSsl from '@vitejs/plugin-basic-ssl'

// ThreeUI's background scenes (GenerativeTree, etc.) render inside a
// sandboxed (opaque-origin) iframe, so their font/asset requests need an
// explicit CORS allow header even though they're same-origin from our
// perspective.
const corsHeaders = { 'Access-Control-Allow-Origin': '*' }

export default defineConfig({
  // basicSsl: dev-only self-signed cert, supaya npm run dev bisa dibuka via
  // HTTPS dari HP di LAN — Web Share API (tombol Share/Instagram di Form)
  // butuh secure context dan tidak aktif di HTTP biasa. Browser HP akan
  // menampilkan peringatan "not trusted", itu wajar untuk cert self-signed,
  // tinggal lanjutkan ("Advanced" > "Proceed").
  plugins: [react(), tailwindcss(), basicSsl()],
  resolve: {
    alias: {
      '@': path.resolve(__dirname, './src'),
    },
  },
  server: {
    host: true,
    https: true,
    headers: corsHeaders
  },
  preview: {
    headers: corsHeaders
  }
})
