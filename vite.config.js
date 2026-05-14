import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'


// https://vite.dev/config/
export default defineConfig({
  plugins: [react(), tailwindcss()],
  /**
   * CoinGecko blocks many direct browser calls (CORS). Proxy same-origin `/coingecko/*` → their REST API.
   * Client: `src/api/coingecko.js` uses `/coingecko` in dev / `vite preview` unless `VITE_COINGECKO_PROXY_BASE` is set.
   */
  server: {
    proxy: {
      "/coingecko": {
        target: "https://api.coingecko.com",
        changeOrigin: true,
        rewrite: (path) => path.replace(/^\/coingecko/, "/api/v3"),
      },
    },
  },
  preview: {
    proxy: {
      "/coingecko": {
        target: "https://api.coingecko.com",
        changeOrigin: true,
        rewrite: (path) => path.replace(/^\/coingecko/, "/api/v3"),
      },
    },
  },
});
