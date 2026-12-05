import { defineConfig } from 'vite';
import tailwindcss from '@tailwindcss/vite';
import { readdirSync, copyFileSync, mkdirSync, cpSync, mkdtempSync, rmSync, readFileSync, writeFileSync } from 'node:fs';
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

      // Keep the original in-project authentication experience available separately
      // before the owner-supplied marketing page is published at the site root.
      copyFileSync(resolve(out, 'index.html'), resolve(out, 'auth.html'));

      for (const name of readdirSync(root)) {
        if (!/\.(?:js|css|svg|webmanifest)$/i.test(name) || name === 'mcp-server.js') continue;
        copyFileSync(resolve(root, name), resolve(out, name));
      }
      cpSync(resolve(root, 'staff-modes'), resolve(out, 'staff-modes'), { recursive: true });

      // Publish the exact owner-supplied marketing page and its original assets at the site root.
      // Only its account-entry navigation is bridged to Strap's own authentication flow.
      const landingTemp = mkdtempSync(resolve(out, '.strap-landing-'));
      try {
        execFileSync('unzip', ['-q', resolve(root, 'strap-landing-site-v2.zip'), '-d', landingTemp]);
        const source = resolve(landingTemp, 'strap-site-v2');
        let landingHtml = readFileSync(resolve(source, 'index.html'), 'utf8');
        const authBridge = [
          '<script data-strap-auth-navigation>',
          '(() => {',
          '  const signIn = /log\\s*in|sign\\s*in|login|signin/i;',
          '  const signUp = /create.{0,24}(account|store|shop)|sign\\s*up|register|get\\s+started|start.{0,20}(free|selling|trial|store)|try.{0,12}strap/i;',
          '  document.addEventListener("click", event => {',
          '    const control = event.target && event.target.closest ? event.target.closest(\'a,button,[role="button"],input[type="button"],input[type="submit"]\') : null;',
          '    if (!control) return;',
          '    const label = [control.innerText, control.value, control.getAttribute("aria-label"), control.getAttribute("title")].filter(Boolean).join(" ");',
          '    const href = control.getAttribute("href") || "";',
          '    const destination = signIn.test(label) || /(?:login|sign-in|signin)(?:\\.html)?(?:[?#]|$)/i.test(href) ? "login" : signUp.test(label) || /(?:signup|sign-up|register)(?:\\.html)?(?:[?#]|$)/i.test(href) ? "signup" : "";',
          '    if (!destination) return;',
          '    event.preventDefault();',
          '    event.stopImmediatePropagation();',
          '    window.location.assign("/auth.html#" + destination);',
          '  }, true);',
          '})();',
          '</script>'
        ].join('\n');
        if (!landingHtml.includes('data-strap-auth-navigation')) {
          landingHtml = landingHtml.replace(/<\/head>/i, authBridge + '\n</head>');
        }
        writeFileSync(resolve(out, 'index.html'), landingHtml, 'utf8');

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
        app: resolve(root, 'index.html'),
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
