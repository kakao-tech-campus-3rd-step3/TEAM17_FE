/// <reference types="vitest/config" />
import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import path from 'path';
import fs from 'fs';

const KEY_PATH = './cert/localhost-key.pem';
const CERT_PATH = './cert/localhost-cert.pem';

// https://vite.dev/config/
export default defineConfig(({ command }) => {
  const isDev = command === 'serve';
  const hasCert = fs.existsSync(KEY_PATH) && fs.existsSync(CERT_PATH);

  return {
    plugins: [react()],
    resolve: {
      alias: {
        '@': path.resolve(__dirname, './src'),
      },
    },
    test: {
      environment: 'node',
      env: { VITE_API_URL: 'http://localhost' },
      setupFiles: ['./src/test/setup.ts'],
    },
    server: isDev
      ? {
          https: hasCert
            ? { key: fs.readFileSync(KEY_PATH), cert: fs.readFileSync(CERT_PATH) }
            : undefined,
          port: 5173,
        }
      : undefined,
  };
});
