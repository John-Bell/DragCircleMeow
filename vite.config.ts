import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';
import { VitePWA } from 'vite-plugin-pwa';

export default defineConfig({
  base: '/DragCircleMeow/',
  plugins: [
    react(),
    tailwindcss(),
    VitePWA({
      registerType: 'autoUpdate',
      includeAssets: ['favicon.svg', 'apple-touch-icon.svg', 'alpine-backdrop.jpg'],
      manifest: {
        id: '/DragCircleMeow/',
        name: 'Drag Circle Meow',
        short_name: 'Drag Circle Meow',
        lang: 'en-GB',
        description: 'A calming, tactile offline-first anagram crossword puzzle game.',
        theme_color: '#0C0F0D',
        background_color: '#0C0F0D',
        display: 'standalone',
        orientation: 'portrait',
        scope: '/DragCircleMeow/',
        start_url: '/DragCircleMeow/',
        icons: [
          {
            src: 'favicon.svg',
            sizes: 'any',
            type: 'image/svg+xml',
            purpose: 'any maskable',
          },
        ],
      },
      workbox: {
        globPatterns: ['**/*.{js,css,html,svg,png,jpg,woff2,woff}'],
        cleanupOutdatedCaches: true,
        clientsClaim: true,
        skipWaiting: true,
      },
    }),
  ],
});
