import { defineConfig, loadEnv } from 'vite';
import react from '@vitejs/plugin-react';
import path from 'path';
import { fileURLToPath } from 'url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));

/**
 * No build da Vercel as duas URLs são obrigatórias: sem VITE_API_URL o app
 * chamaria /api no próprio domínio do frontend e toda requisição cairia no
 * index.html da SPA.
 */
function requireDeployEnv(mode: string) {
  if (mode !== 'production' || !process.env.VERCEL) return;
  const env = loadEnv(mode, process.cwd(), 'VITE_');
  const missing = ['VITE_API_URL', 'VITE_SHORT_BASE_URL'].filter(
    (key) => !env[key]?.startsWith('http'),
  );
  if (missing.length) {
    throw new Error(
      `Defina ${missing.join(' e ')} nas variáveis de ambiente da Vercel (URL completa, com https://).`,
    );
  }
}

export default defineConfig(({ mode }) => {
  requireDeployEnv(mode);
  return {
    plugins: [react()],
    resolve: {
      alias: {
        '@': path.resolve(__dirname, './src'),
      },
    },
    build: {
      rollupOptions: {
        output: {
          // Gráficos (recharts/d3) num chunk próprio: só carregam nas telas de analytics.
          manualChunks(id) {
            if (!id.includes('node_modules')) return;
            if (id.includes('recharts') || id.includes('/d3-') || id.includes('victory')) {
              return 'charts';
            }
            return 'vendor';
          },
        },
      },
    },
    server: {
      port: 5173,
      proxy: {
        // Em dev, /api vai para o backend (sem CORS). Backend do mini-link em 3003.
        '/api': { target: 'http://localhost:3003', changeOrigin: true },
      },
    },
  };
});
