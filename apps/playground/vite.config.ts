import { fileURLToPath, URL } from 'node:url'
import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import vue from '@vitejs/plugin-vue'
import tailwindcss from '@tailwindcss/vite'

export default defineConfig({
  plugins: [react(), vue(), tailwindcss()],
  resolve: {
    alias: {
      '@opencaptcha/vue': fileURLToPath(
        new URL('../../packages/vue/src/index.ts', import.meta.url),
      ),
      '@opencaptcha/react': fileURLToPath(
        new URL('../../packages/react/src/index.ts', import.meta.url),
      ),
      '@opencaptcha/core': fileURLToPath(
        new URL('../../packages/core/src/index.ts', import.meta.url),
      ),
      '@opencaptcha/mock': fileURLToPath(
        new URL('../../packages/mock/src/index.ts', import.meta.url),
      ),
      '@opencaptcha/elements': fileURLToPath(
        new URL('../../packages/elements/src/index.ts', import.meta.url),
      ),
    },
  },
})
