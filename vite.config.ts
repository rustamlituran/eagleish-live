import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'
import { VitePWA } from 'vite-plugin-pwa'

export default defineConfig({
  plugins: [
    react(),
    VitePWA({
      registerType: 'autoUpdate',
      includeAssets: ['icon.svg', 'icon-180.png'],
      workbox: {
        // Recordings are kept as they are heard, so a page listened to once also plays offline.
        runtimeCaching: [{ urlPattern: ({ url }) => url.pathname.startsWith('/voice/'), handler: 'CacheFirst', options: { cacheName: 'voice', expiration: { maxEntries: 3000 }, cacheableResponse: { statuses: [200] } } }],
        globPatterns: ['**/*.{js,css,html,svg,png,woff2}'], globIgnores: ['**/*-{cyrillic,cyrillic-ext,greek,greek-ext,vietnamese,math,symbols}-*.woff2'],
      },
      manifest: {
        name: 'Eagleish: ingiliscə oxuyaraq öyrən',
        short_name: 'Eagleish',
        description: 'Klassik hekayələrlə ingilis dili, A1-dən C1-ə',
        lang: 'az',
        display: 'standalone',
        background_color: '#2b4bff',
        theme_color: '#2b4bff',
        icons: [
          { src: 'icon-192.png', sizes: '192x192', type: 'image/png' },
          { src: 'icon-512.png', sizes: '512x512', type: 'image/png' },
          { src: 'icon-512.png', sizes: '512x512', type: 'image/png', purpose: 'maskable' },
        ],
      },
    }),
  ],
})
