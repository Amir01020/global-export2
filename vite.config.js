import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

export default defineConfig({
  plugins: [react()],
  // three.js is a separate chunk, loaded when the 3D sections approach the viewport
  build: { chunkSizeWarningLimit: 700 },
  server: { port: 5181, strictPort: true, host: true },
  preview: { port: 4181 },
});
