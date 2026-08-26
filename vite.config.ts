import path from 'node:path'
import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'

// ThreeUI's background scenes (GenerativeTree, etc.) render inside a
// sandboxed (opaque-origin) iframe, so their font/asset requests need an
// explicit CORS allow header even though they're same-origin from our
// perspective.
const corsHeaders = { 'Access-Control-Allow-Origin': '*' }

export default defineConfig({
  plugins: [react(), tailwindcss()],
  resolve: {
    alias: {
      '@': path.resolve(__dirname, './src'),
    },
  },
  server: {
    host: true,
    headers: corsHeaders
  },
  preview: {
    headers: corsHeaders
  }
})
