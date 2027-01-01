import { defineConfig } from 'nitro'

export default defineConfig({
  preset: 'cloudflare_module',
  cloudflare: {
    deployConfig: true,
  },
  // In dev, Nitro answers `<img>` requests with its own 404 unless an explicit route claims them.
  routes: {
    '/api/prompt-images/:imageId': {
      handler: './src/features/prompt-library/server/prompt-image-start-entry.ts',
      method: 'GET',
      format: 'web',
    },
    '/api/shared-prompt-images/:shareId/:imageId': {
      handler: './src/features/prompt-library/server/prompt-image-start-entry.ts',
      method: 'GET',
      format: 'web',
    },
  },
})
