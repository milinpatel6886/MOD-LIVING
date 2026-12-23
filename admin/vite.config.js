import { defineConfig, loadEnv } from 'vite';
import react from '@vitejs/plugin-react';

// In development the API and uploaded files come from the Node server.
const proxy = { '/api': 'http://localhost:5000', '/uploads': 'http://localhost:5000' };

export default defineConfig(({ mode }) => {
  // Served under /admin by the Node server. If the admin has its own domain, build with VITE_ADMIN_BASE=/ .
  const base = loadEnv(mode, process.cwd(), '').VITE_ADMIN_BASE || '/admin/';
  return {
    base,
    plugins: [react()],
    server: { port: 5174, strictPort: true, proxy },
    preview: { proxy },
  };
});
