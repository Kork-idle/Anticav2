import tailwindcss from '@tailwindcss/vite';
import react from '@vitejs/plugin-react';
import fs from 'fs';
import path from 'path';
import {defineConfig} from 'vite';
import {VitePWA} from 'vite-plugin-pwa';
import {OUTFITS} from './src/game/data/outfits.ts';

export default defineConfig(() => {
  return {
    plugins: [
      react(),
      tailwindcss(),
      VitePWA({
        registerType: 'autoUpdate',
        filename: 'sw.js',
        manifestFilename: 'manifest.json',
        includeAssets: ['icon.svg', 'apple-touch-icon.png', 'pwa-192x192.png', 'pwa-512x512.png', 'pwa-maskable-512x512.png'],
        manifest: {
          id: '/',
          name: 'Quimera Idle',
          short_name: 'Quimera Idle',
          description: 'RPG Idle 2D estilo Tibia e TibiaME com Auto-Hunt, hotkeys F1-F12 e Hunt Analyzer.',
          theme_color: '#26262c',
          background_color: '#141418',
          display: 'standalone',
          orientation: 'landscape',
          start_url: '/',
          scope: '/',
          icons: [
            {
              src: '/pwa-192x192.png',
              sizes: '192x192',
              type: 'image/png',
              purpose: 'any',
            },
            {
              src: '/pwa-512x512.png',
              sizes: '512x512',
              type: 'image/png',
              purpose: 'any',
            },
            {
              src: '/pwa-maskable-512x512.png',
              sizes: '512x512',
              type: 'image/png',
              purpose: 'maskable',
            },
          ],
        },
        workbox: {
          globPatterns: ['**/*.{js,css,html,ico,png,svg,woff,woff2}'],
          globIgnores: ['assets/aistudio/**', 'assets/Appearances*.png', 'Outfits/**'],
          maximumFileSizeToCacheInBytes: 12 * 1024 * 1024,
          runtimeCaching: [
            {
              urlPattern: /\/(?:assets\/Appearances[^/]*|Outfits\/.*\/Appearances[^/]*)\.png$/i,
              handler: 'CacheFirst',
              options: {
                cacheName: 'appearance-sprites',
                expiration: {maxEntries: 1500, maxAgeSeconds: 60 * 60 * 24 * 30},
                cacheableResponse: {statuses: [0, 200]},
              },
            },
            {
              urlPattern: /^https:\/\/fonts\.googleapis\.com\/.*/i,
              handler: 'CacheFirst',
              options: {
                cacheName: 'google-fonts-cache',
                expiration: { maxEntries: 10, maxAgeSeconds: 60 * 60 * 24 * 365 },
                cacheableResponse: { statuses: [0, 200] },
              },
            },
            {
              urlPattern: /^https:\/\/fonts\.gstatic\.com\/.*/i,
              handler: 'CacheFirst',
              options: {
                cacheName: 'gstatic-fonts-cache',
                expiration: { maxEntries: 10, maxAgeSeconds: 60 * 60 * 24 * 365 },
                cacheableResponse: { statuses: [0, 200] },
              },
            },
          ],
        },
        devOptions: {
          enabled: false,
          type: 'module',
        },
      }),
      // Copies src/assets into dist/ so root-relative URLs like
      // "/src/assets/images/..." (e.g. generate_image output) still resolve
      // in production builds. Do not remove.
      {
        name: 'copy-unbundled-src-assets',
        apply: 'build',
        closeBundle(error?: Error): void {
          if (error) {
            return;
          }
          const distDir = path.resolve(__dirname, 'dist');
          const srcAssets = path.resolve(__dirname, 'src/assets');
          const distAssets = path.resolve(distDir, 'src/assets');
          const outfitsDir = path.resolve(__dirname, 'Outfits');
          const distOutfits = path.resolve(distDir, 'Outfits');
          if (fs.existsSync(distDir) && fs.existsSync(srcAssets)) {
            fs.cpSync(srcAssets, distAssets, {recursive: true, force: true});
          }
          if (fs.existsSync(distDir) && fs.existsSync(outfitsDir)) {
            const outfitFirstIds = new Map<string, number>();
            for (const outfit of OUTFITS) {
              for (const source of Object.values(outfit.spriteSources || {})) {
                if (source) outfitFirstIds.set(source.folder, source.firstAppearanceId);
              }
            }
            fs.cpSync(outfitsDir, distOutfits, {
              recursive: true,
              force: true,
              filter(sourcePath: string): boolean {
                const relativePath = path.relative(outfitsDir, sourcePath);
                if (!relativePath) return true;
                const [folder, ...parts] = relativePath.split(path.sep);
                const firstId = outfitFirstIds.get(folder);
                if (firstId === undefined) return false;
                if (parts.length === 0) return true;
                if (parts.length !== 1) return false;
                const fileMatch = path.basename(sourcePath).match(/^Appearances(?:_png)?_(\d+)\.png$/);
                if (!fileMatch) return false;
                const appearanceId = Number(fileMatch[1]);
                return appearanceId >= firstId && appearanceId < firstId + 144;
              },
            });
          }
        },
      },
    ],
    resolve: {
      alias: {
        '@': path.resolve(__dirname, '.'),
      },
      assetsInlineLimit: 0,
    },
    server: {
      // HMR is disabled in AI Studio via DISABLE_HMR env var.
      // Do not modify—file watching is disabled to prevent flickering during agent edits.
      hmr: process.env.DISABLE_HMR !== 'true',
      // Disable file watching when DISABLE_HMR is true to save CPU during agent edits.
      watch: process.env.DISABLE_HMR === 'true' ? null : {},
    },
  };
});
