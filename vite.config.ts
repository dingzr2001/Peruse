import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import { resolve } from 'path';

// TAURI_DEV_HOST is set by `tauri dev` when targeting a physical device/remote host.
const host = process.env['TAURI_DEV_HOST'];

export default defineConfig({
  plugins: [react()],

  resolve: {
    alias: {
      '@': resolve(import.meta.dirname, './src'),
    },
  },

  // prevent vite from obscuring rust errors
  clearScreen: false,

  server: {
    port: 1420,
    strictPort: true,
    host: host ?? false,
    // Only set hmr when host is defined — undefined is not valid for exactOptionalPropertyTypes
    ...(host !== undefined ? { hmr: { protocol: 'ws', host, port: 1421 } } : {}),
    watch: {
      ignored: ['**/src-tauri/**'],
    },
  },
});
