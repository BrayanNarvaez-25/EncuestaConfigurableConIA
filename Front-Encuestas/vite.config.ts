import react from '@vitejs/plugin-react';
import path from 'path';
import {defineConfig} from 'vite';

export default defineConfig({
  plugins: [react()],
  // Preempaqueta las librerías de React para que no se dupliquen en .vite/deps.
  optimizeDeps: {
    include: ['react', 'react-dom', 'react-dom/client', 'lucide-react'],
  },
  resolve: {
    dedupe: ['react', 'react-dom'],
    alias: {
      '@': path.resolve(import.meta.dirname, '.'),
    },
  },
  server: {
    // En desarrollo, las peticiones a /api se reenvían al back.
    proxy: {
      '/api': 'http://localhost:8000',
    },
  },
});
