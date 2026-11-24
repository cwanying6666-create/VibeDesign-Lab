import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';
import { crawlContent } from './crawl-content';
import { designPicksAssets } from './scripts/design-picks-assets.mjs';
export default defineConfig(({ mode }) => ({
  plugins: [react(), tailwindcss(), crawlContent(), mode === 'combined' && designPicksAssets()],
  build: mode === 'combined' ? {
    target: ['chrome89', 'edge89', 'firefox89', 'safari15'],
    rollupOptions: {
      input: ['index.html', 'design-picks/index.html', 'design-picks/article.html', 'design-picks/saved.html'],
    },
  } : undefined,
  server: {
    fs: { deny: ['.env', '.env.*', '*.{crt,pem}', '**/.git/**', '**/hackernews/**'] },
  },
}));
