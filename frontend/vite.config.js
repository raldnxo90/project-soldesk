import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

// npm run dev 로 개발할 때만 쓰는 프록시.
// (docker compose로 띄우면 nginx가 같은 역할을 한다)
// Jenkins가 8080을 쓰고 있으므로 개발용 백엔드는 8081로 띄운다: SERVER_PORT=8081
export default defineConfig({
  plugins: [react()],
  server: {
    port: 5173,
    proxy: {
      '/api': 'http://localhost:8081',
      '/ai': 'http://localhost:8000',
    },
  },
})
