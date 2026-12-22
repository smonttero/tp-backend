import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

// El puerto coincide con el que la API permite por CORS
export default defineConfig({
  plugins: [react()],
  server: { port: 5173, strictPort: true },
})
