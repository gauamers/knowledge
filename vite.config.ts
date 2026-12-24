import { defineConfig } from 'vite';

export default defineConfig({
  base: '/knowledge/',
  build: {
    target: 'es2022',
    sourcemap: true,
    assetsDir: 'assets',
    emptyOutDir: true,
  },
  server: {
    host: '0.0.0.0',
    port: 5173,
    strictPort: true,
  },
});
