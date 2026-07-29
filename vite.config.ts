import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import path from 'path';

export default defineConfig({
  root: path.resolve(__dirname, 'resources', 'webview'),
  base: './',
  plugins: [react()],
  build: {
    outDir: path.resolve(__dirname, 'resources', 'dist'),
    emptyOutDir: true,
    sourcemap: true,
    rollupOptions: {
      input: path.resolve(__dirname, 'resources', 'webview', 'index.html'),
    },
  },
});
