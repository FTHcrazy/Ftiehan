import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import path from 'path';

export default defineConfig({
  root: path.resolve('./resources/webview'),
  base: './',
  plugins: [react()],
  build: {
    outDir: path.resolve('./resources/dist'),
    emptyOutDir: true,
    sourcemap: true,
    rollupOptions: {
      input: path.resolve('./resources/webview/index.html'),
    },
  },
});
