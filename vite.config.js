import { defineConfig } from 'vite';
import tailwindcss from '@tailwindcss/vite';
import { readdirSync, copyFileSync, mkdirSync, cpSync } from 'node:fs';
import { resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = fileURLToPath(new URL('.', import.meta.url));

// Keep non-bundled legacy assets available to static pages and server-rendered storefront HTML.
function preserveLegacyAssets() {
  return {
    name: 'preserve-legacy-assets',
    closeBundle() {
      const out = resolve(root, 'dist');
      mkdirSync(out, { recursive: true });
      for (const name of readdirSync(root)) {
        if (!/\.(?:js|css|svg|webmanifest)$/i.test(name) || name === 'mcp-server.js') continue;
        copyFileSync(resolve(root, name), resolve(out, name));
      }
      cpSync(resolve(root, 'staff-modes'), resolve(out, 'staff-modes'), { recursive: true });
    }
  };
}

export default defineConfig({
  publicDir: false,
  plugins: [tailwindcss(), preserveLegacyAssets()],
  build: {
    outDir: 'dist',
    emptyOutDir: true,
    rollupOptions: {
      output: { assetFileNames: assetInfo => /(?:bloomshopTheme|bloomshop-theme-entry)/i.test(assetInfo.name || '') ? 'assets/bloomshop-theme-entry.css' : 'assets/[name]-[hash][extname]' },
      input: {
        home: resolve(root, 'index.html'),
        dashboard: resolve(root, 'dashboard.html'),
        legal: resolve(root, 'legal.html'),
        support: resolve(root, 'support.html'),
        mcpLogin: resolve(root, 'mcp-login.html'),
        mcpConsent: resolve(root, 'mcp-consent.html'),
        premiumThankYou: resolve(root, 'premium-thank-you.html'),
        bloomshopTheme: resolve(root, 'bloomshop-theme-entry.js')
      }
    }
  }
});
