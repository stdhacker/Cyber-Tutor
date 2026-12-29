import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';

export default defineConfig({
  base: './',
  plugins: [react(), tailwindcss()],
  build: {
    chunkSizeWarningLimit: 3200,
    rollupOptions: {
      output: {
        manualChunks(id) {
          const normalized = id.replace(/\\/g, '/');
          if (normalized.includes('node_modules')) {
            if (normalized.includes('lucide-react')) return 'vendor-icons';
            if (normalized.includes('react')) return 'vendor-react';
            return 'vendor-misc';
          }
          if (normalized.includes('src/data/books/chapter_questions.json') || normalized.includes('src/data/books/english_questions.json')) {
            return 'data-questions';
          }
          if (normalized.includes('src/data/books/net_vol')) {
            return 'data-net-books';
          }
          if (normalized.includes('src/data/books/')) {
            return 'data-other-books';
          }
          if (normalized.includes('src/features/learning/data/')) {
            return 'data-visualizers';
          }
        },
      },
    },
  },
  server: {
    port: 5173,
    strictPort: true,
  },
});
