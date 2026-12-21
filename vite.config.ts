import path from 'node:path'
import tailwindcss from '@tailwindcss/vite'
import react from '@vitejs/plugin-react'
import { defineConfig } from 'vitest/config'

// https://vite.dev/config/
export default defineConfig({
  base: '/choinom/',
  plugins: [react(), tailwindcss()],
  resolve: {
    alias: { '@': path.resolve(import.meta.dirname, './src') },
  },
  worker: { format: 'es' },
  test: {
    projects: [
      {
        extends: true,
        test: {
          name: 'unit',
          environment: 'jsdom',
          globals: true,
          include: ['src/**/*.test.{ts,tsx}'],
          setupFiles: ['src/test/setup.ts'],
          exclude: ['src/**/*.voice.test.ts'],
        },
      },
      {
        // Runs the real compiled voice; needs `npm run voice` first.
        extends: true,
        test: { name: 'voice', environment: 'node', include: ['src/**/*.voice.test.ts'] },
      },
    ],
  },
})
