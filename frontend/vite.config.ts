import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'

// https://vite.dev/config/
export default defineConfig({
  plugins: [react()],
  server: {
    port: 5173,
    // Encaminha /api para o back-end: front e API ficam na mesma origem,
    // o que permite usar o cookie HttpOnly do refresh token sem CORS.
    proxy: {
      '/api': 'http://localhost:5275',
    },
  },
})
