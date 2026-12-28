import path from 'node:path';
import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';
import { localDataPlugin } from './vite-plugin-local-data';

export default defineConfig({
  plugins: [
    react(),
    tailwindcss(),
    localDataPlugin(path.resolve(__dirname, 'data')),
  ],
  server: {
    port: 5173,
    open: false,
  },
});
