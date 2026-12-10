import { defineConfig, type Plugin } from 'vite'
import react from '@vitejs/plugin-react'

/**
 * Social previews need absolute image URLs. Uses VITE_SITE_URL if set, otherwise
 * Vercel's production domain; falls back to relative paths for local builds.
 */
function siteUrl(): Plugin {
  const fromVercel = process.env.VERCEL_PROJECT_PRODUCTION_URL ? `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}` : ''
  const url = (process.env.VITE_SITE_URL || fromVercel).replace(/\/+$/, '')
  return { name: 'kova-site-url', transformIndexHtml: (html) => html.split('__SITE_URL__').join(url) }
}

export default defineConfig({
  plugins: [react(), siteUrl()],
  build: {
    target: 'es2020',
    // The Three.js hero chunk (~830 kB, ~225 kB gzip) is lazy-loaded after the page is idle.
    chunkSizeWarningLimit: 900,
    rollupOptions: {
      output: {
        manualChunks: {
          react: ['react', 'react-dom', 'react-router-dom'],
          gsap: ['gsap', 'lenis'],
        },
      },
    },
  },
})
