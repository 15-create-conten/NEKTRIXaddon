import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
export default defineConfig({
  plugins: [react()],
  server: { host: '0.0.0.0', allowedHosts: true, fs: { deny: ['.env', '.env.*', '**/.git/**', '**/server/**', '**/data/**', '**/scripts/**'] } },
  build: { outDir: 'dist', sourcemap: false, chunkSizeWarningLimit: 800 }
});
