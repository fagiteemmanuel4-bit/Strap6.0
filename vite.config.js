import { defineConfig } from 'vite';
import tailwindcss from '@tailwindcss/vite';
import { readdirSync, copyFileSync, mkdirSync, cpSync, mkdtempSync, rmSync } from 'node:fs';
import { execFileSync } from 'node:child_process';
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

      // Publish the exact landing page and assets from the owner-supplied ZIP.
      const landingTemp = mkdtempSync(resolve(out, '.strap-landing-'));
      try {
        execFileSync('unzip', ['-q', resolve(root, 'strap-landing-site-v2.zip'), '-d', landingTemp]);
        const source = resolve(landingTemp, 'strap-site-v2');
        copyFileSync(resolve(source, 'index.html'), resolve(out, 'landing.html'));
        for (const name of ['css', 'js', 'media', 'vendor', 'intro-videos']) {
          cpSync(resolve(source, name), resolve(out, name), { recursive: true });
        }
        copyFileSync(resolve(source, 'intro.html'), resolve(out, 'intro.html'));
      } finally {
        rmSync(landingTemp, { recursive: true, force: true });
      }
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
      input: {
        home: resolve(root, 'index.html'),
        landing: resolve(root, 'landing.html'),
        dashboard: resolve(root, 'dashboard.html'),
        legal: resolve(root, 'legal.html'),
        support: resolve(root, 'support.html'),
        mcpLogin: resolve(root, 'mcp-login.html'),
        mcpConsent: resolve(root, 'mcp-consent.html'),
        premiumThankYou: resolve(root, 'premium-thank-you.html')
      }
    }
  }
});
