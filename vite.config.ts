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
      // 테스트는 실제 시드가 아니라 값이 고정된 테스트 전용 fixture를 쓴다.
      alias: [
        {
          find: /^.*fixtures\/seed\.json$/,
          replacement: path.resolve(__dirname, './src/mocks/fixtures/seed.test.json'),
        },
      ],
      // 화면을 통째로 그리는 jsdom 파일의 첫 테스트는 컴퓨터가 바쁘면 기본 5초를 넘긴다.
      testTimeout: 15000,
    },
    server: isDev
      ? {
          https: hasCert
            ? { key: fs.readFileSync(KEY_PATH), cert: fs.readFileSync(CERT_PATH) }
            : undefined,
          port: 5173,
          // VITE_USE_MOCK=false, VITE_API_URL= 로 띄우면 /api 요청이 로컬 백엔드(./gradlew bootTestRun)로 간다.
          proxy: { '/api': 'http://localhost:8080' },
        }
      : undefined,
  };
});
