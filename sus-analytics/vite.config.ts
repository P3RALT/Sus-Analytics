// ==============================================================================
// ARQUIVO: vite.config.ts
// OBJETIVO: Configurar Proxy para burlar o CORS e buscar dados REAIS do SUS.
// ==============================================================================

import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'

export default defineConfig({
  plugins: [react(), tailwindcss()],
  server: {
    proxy: {
      // Redireciona chamadas de '/api-cnes' para a API oficial do Ministério da Saúde
      '/api-cnes': {
        target: 'https://apidadosabertos.saude.gov.br/cnes',
        changeOrigin: true,
        rewrite: (path) => path.replace(/^\/api-cnes/, ''),
      },
    },
  },
})