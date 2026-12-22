import path from 'node:path'
import react from '@vitejs/plugin-react'
import dotenv from 'dotenv'
import { defineConfig } from 'vite'
import { generateSwManifest } from './plugins/generateSwManifest'

dotenv.config({ path: path.resolve(__dirname, '../../.env') })

// https://vitejs.dev/config/
export default defineConfig(({ isSsrBuild }) => ({
  server: {
    port: Number(process.env.CLIENT_PORT) || 3000,
    proxy: { '/api/': `http://localhost:${process.env.SERVER_PORT || 3001}` },
  },
  resolve: {
    alias: {
      '@shared': path.resolve(__dirname, 'src/shared'),
      '@ant-design/icons/es': '@ant-design/icons/lib',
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
