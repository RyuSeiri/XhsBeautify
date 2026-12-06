import { defineConfig } from 'vite'

import packageJson from './package.json'
import { isDev, r } from './scripts/utils'
import { sharedConfig } from './vite.config'

// Bundle the content script using Vite as IIFE
export default defineConfig({
  ...sharedConfig,
  build: {
    watch: isDev
      ? { include: ['./src/**/*'] }
      : undefined,
    outDir: r('extension/dist/contentScripts'),
    cssCodeSplit: false,
    emptyOutDir: false,
    sourcemap: false,
    lib: {
      entry: r('src/contentScripts/index.ts'),
      name: packageJson.name,
      formats: ['iife'],
    },
    rollupOptions: {
      output: {
        entryFileNames: 'index.global.js',
        assetFileNames: (assetInfo) => {
          if (assetInfo.name?.endsWith('.css'))
            return 'style.css'
          return '[name].[ext]'
        },
        extend: true,
      },
    },
  },
})
