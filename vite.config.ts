/** Built with anti gravity By Vishnu Prasad */
import { defineConfig } from 'vite';

export default defineConfig({
  build: {
    target: 'esnext',
    cssCodeSplit: true,
    chunkSizeWarningLimit: 650,
    rollupOptions: {
      output: {
        manualChunks: {
          'vendor-chart': ['chart.js'],
          'vendor-icons': ['lucide']
        }
      }
    }
  }
});
