/**
 * Vite config — Vercel build (no Cloudflare plugin)
 */
import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import tailwind from '@tailwindcss/vite';
import path from 'path';
import { VitePWA } from 'vite-plugin-pwa';

export default defineConfig({
  plugins: [
    react(),
    tailwind(),
    VitePWA({
      registerType: 'autoUpdate',
      includeAssets: ['favicon.ico', 'apple-touch-icon.png', 'pwa-icon.svg'],
      manifest: {
        name: 'MARTE Electronics',
        short_name: 'MARTE',
        description: 'პრემიუმ ელექტრონიკის მაღაზია',
        theme_color: '#6366f1',
        background_color: '#050508',
        display: 'standalone',
        start_url: '/',
        lang: 'ka',
        icons: [
          { src: '/pwa-192.png', sizes: '192x192', type: 'image/png' },
          { src: '/pwa-512.png', sizes: '512x512', type: 'image/png', purpose: 'any maskable' },
        ],
        shortcuts: [
          { name: 'მაღაზია', url: '/products', icons: [{ src: '/pwa-192.png', sizes: '192x192' }] },
          { name: 'Admin',   url: '/admin',    icons: [{ src: '/pwa-192.png', sizes: '192x192' }] },
          { name: 'POS',     url: '/pos',      icons: [{ src: '/pwa-192.png', sizes: '192x192' }] },
        ],
      },
      workbox: {
        globPatterns: ['**/*.{js,css,html,ico,png,svg,woff2}'],
        runtimeCaching: [
          {
            urlPattern: /^https:\/\/images\.unsplash\.com\/.*/i,
            handler: 'CacheFirst',
            options: {
              cacheName: 'unsplash-images',
              expiration: { maxEntries: 60, maxAgeSeconds: 30 * 24 * 60 * 60 },
              cacheableResponse: { statuses: [0, 200] },
            },
          },
        ],
      },
    }),
  ],
  root: '.',
  build: {
    outDir: 'dist/client',
    emptyOutDir: true,
    rollupOptions: {
      input: { main: path.resolve(__dirname, 'index.html') },
    },
  },
  resolve: {
    alias: { '@': path.resolve(__dirname, './src/web') },
  },
  define: {
    // expose env vars to frontend
    'import.meta.env.VITE_SUPABASE_URL':       JSON.stringify(process.env.SUPABASE_URL       || ''),
    'import.meta.env.VITE_SUPABASE_ANON_KEY':  JSON.stringify(process.env.SUPABASE_ANON_KEY  || ''),
    'import.meta.env.VITE_APP_URL':             JSON.stringify(process.env.NEXT_PUBLIC_APP_URL|| ''),
  },
  server: {
    allowedHosts: true,
    hmr: { overlay: false },
    proxy: {
      '/api': {
        target: 'http://localhost:3001',
        changeOrigin: true,
      },
    },
  },
});
