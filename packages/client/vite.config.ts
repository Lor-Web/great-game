import path from 'node:path'
import react from '@vitejs/plugin-react'
import dotenv from 'dotenv'
import { defineConfig } from 'vite'
import { generateSwManifest } from './plugins/generateSwManifest'

dotenv.config()

// https://vitejs.dev/config/
export default defineConfig(({ isSsrBuild }) => ({
  server: {
    port: Number(process.env.CLIENT_PORT) || 3000,
  },
  define: {
    __EXTERNAL_SERVER_URL__: JSON.stringify(process.env.EXTERNAL_SERVER_URL),
    __INTERNAL_SERVER_URL__: JSON.stringify(process.env.INTERNAL_SERVER_URL),
  },
  build: {
    outDir: isSsrBuild
      ? path.join(__dirname, 'dist/server')
      : path.join(__dirname, 'dist/client'),
    rollupOptions: isSsrBuild
      ? {
          output: {
            format: 'cjs',
            entryFileNames: '[name].js',
          },
        }
      : undefined,
  },
  plugins: [react(), !isSsrBuild && generateSwManifest()],
  test: {
    globals: true,
    environment: 'jsdom',
    setupFiles: ['./src/test-setup.ts'],
    // Исключаем тесты Playwright из зоны видимости Vitest
    exclude: [
      '**/node_modules/**',
      '**/dist/**',
      '**/e2e/**',
      '**/*.e2e.{ts,tsx}',
    ],
  },
}))
