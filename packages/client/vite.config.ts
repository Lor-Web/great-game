import path from 'node:path'
import react from '@vitejs/plugin-react'
import dotenv from 'dotenv'
import { defineConfig } from 'vite'
import { generateSwManifest } from './plugins/generateSwManifest'

dotenv.config()

console.log('[vite config] файл загружен, noExternal:', [
  'antd',
  '@ant-design/icons',
])

// https://vitejs.dev/config/
export default defineConfig(({ isSsrBuild }) => ({
  server: {
    port: Number(process.env.CLIENT_PORT) || 3000,
  },
  resolve: {
    alias: {
      '@shared': path.resolve(__dirname, 'src/shared'),
    },
  },
  define: {
    __EXTERNAL_SERVER_URL__: JSON.stringify(process.env.EXTERNAL_SERVER_URL),
    __INTERNAL_SERVER_URL__: JSON.stringify(process.env.INTERNAL_SERVER_URL),
  },
  build: {
    outDir: isSsrBuild ? 'dist/ssr' : 'dist/client',
    manifest: !isSsrBuild,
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
  ssr: {
    noExternal: [/^antd$/, /^rc-/, /^@rc-component\//],
  },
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
