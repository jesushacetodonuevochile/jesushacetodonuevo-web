import tailwindcss from '@tailwindcss/vite';
import react from '@vitejs/plugin-react';
import fs from 'fs';
import path from 'path';
import {defineConfig} from 'vite';
import {SHARE_CARDS} from './src/data/nativityBoxes';

function escapeHtmlAttr(value: string): string {
  return value
    .replace(/&/g, '&amp;')
    .replace(/"/g, '&quot;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;');
}

export default defineConfig(() => {
  return {
    plugins: [
      react(),
      tailwindcss(),
      // Copies src/assets into dist/ so root-relative URLs like
      // "/src/assets/images/..." (e.g. generate_image output) still resolve
      // in production builds, and emits per-card OpenGraph pages for WhatsApp sharing.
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
          if (fs.existsSync(distDir) && fs.existsSync(srcAssets)) {
            fs.cpSync(srcAssets, distAssets, {recursive: true, force: true});
          }

          const indexHtmlPath = path.resolve(distDir, 'index.html');
          if (!fs.existsSync(indexHtmlPath)) {
            return;
          }
          const baseHtml = fs.readFileSync(indexHtmlPath, 'utf-8');
          const siteOrigin = 'https://jesushacetodonuevo.cl';

          for (const card of SHARE_CARDS) {
            const cardDir = path.resolve(distDir, 'tarjeta', card.id);
            fs.mkdirSync(cardDir, {recursive: true});

            const safeTitle = escapeHtmlAttr(`${card.scriptTitle} — Jesús hace todo nuevo`);
            const safeDesc = escapeHtmlAttr(`${card.scriptTitle} ${card.body}`);
            const safeUrl = escapeHtmlAttr(`${siteOrigin}/tarjeta/${card.id}/`);
            const safeImage = escapeHtmlAttr(`${siteOrigin}${card.image}`);

            const cardHtml = baseHtml
              .replace(/<title>[\s\S]*?<\/title>/i, `<title>${safeTitle}</title>`)
              .replace(
                /<meta\s+name="description"[^>]*>/i,
                `<meta name="description" content="${safeDesc}" />`,
              )
              .replace(
                /<meta\s+property="og:url"[^>]*>/i,
                `<meta property="og:url" content="${safeUrl}" />`,
              )
              .replace(
                /<meta\s+property="og:title"[^>]*>/i,
                `<meta property="og:title" content="${safeTitle}" />`,
              )
              .replace(
                /<meta\s+property="og:description"[^>]*>/i,
                `<meta property="og:description" content="${safeDesc}" />`,
              )
              .replace(
                /<meta\s+property="og:image"[^>]*>/i,
                `<meta property="og:image" content="${safeImage}" />`,
              )
              .replace(
                /<meta\s+property="og:image:alt"[^>]*>/i,
                `<meta property="og:image:alt" content="${safeDesc}" />`,
              )
              .replace(
                /<meta\s+name="twitter:title"[^>]*>/i,
                `<meta name="twitter:title" content="${safeTitle}" />`,
              )
              .replace(
                /<meta\s+name="twitter:description"[^>]*>/i,
                `<meta name="twitter:description" content="${safeDesc}" />`,
              )
              .replace(
                /<meta\s+name="twitter:image"[^>]*>/i,
                `<meta name="twitter:image" content="${safeImage}" />`,
              );

            fs.writeFileSync(path.resolve(cardDir, 'index.html'), cardHtml, 'utf-8');
          }
        },
      },
    ],
    // Pre-bundle pre-installed React hook libraries at boot so lazy discovery
    // with HMR disabled cannot split React across mismatched .vite/deps hashes.
    optimizeDeps: {
      include: ['react', 'react-dom', 'react-dom/client', 'lucide-react'],
    },
    resolve: {
      dedupe: ['react', 'react-dom'],
      alias: {
        '@': path.resolve(__dirname, '.'),
      },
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
