import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

// In development the API and uploaded files come from the Node server.
const proxy = { '/api': 'http://localhost:5000', '/uploads': 'http://localhost:5000' };

export default defineConfig({
  plugins: [react()],
  // host: true lets phones/tablets on the same WiFi open http://<this PC's IP>:5173
  server: { host: true, port: 5173, strictPort: true, proxy },
  preview: { proxy },
  build: {
    rollupOptions: {
      output: {
        manualChunks: {
          vendor: ['react', 'react-dom', 'react-router-dom'],
          motion: ['framer-motion'],
        },
      },
    },
  },
});
