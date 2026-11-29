'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');

test('storefront ships the unmodified ThemeWagon BloomShop stylesheet', () => {
  const css = fs.readFileSync(require.resolve('../bloomshop-template.css'), 'utf8');
  assert.equal(Buffer.byteLength(css), 6452);
  assert.match(css, /@import "tailwindcss";/);
  assert.match(css, /@theme inline/);
  assert.match(css, /--primary: oklch\(0\.7686 0\.1647 70\.0804\)/);
  assert.match(css, /@layer base/);
});

test('Vite compiles the original BloomShop stylesheet and scans storefront markup', () => {
  const vite = fs.readFileSync(require.resolve('../vite.config.js'), 'utf8');
  const entry = fs.readFileSync(require.resolve('../bloomshop-theme-entry.css'), 'utf8');
  const api = fs.readFileSync(require.resolve('../api/[...route].js'), 'utf8');
  assert.match(vite, /@tailwindcss\/vite/);
  assert.match(vite, /tailwindcss\(\)/);
  assert.match(vite, /bloomshopTheme/);
  assert.match(entry, /bloomshop-template\.css/);
  assert.match(entry, /@source "\.\/bloomshop-storefront\.js"/);
  assert.match(api, /\/assets\/bloomshop-theme-entry\.css/);
  assert.doesNotMatch(api, /href="\/bloomshop-storefront\.css"/);
});

test('dynamic storefront reuses BloomShop component utility classes and preserves template attribution', () => {
  const js = fs.readFileSync(require.resolve('../bloomshop-storefront.js'), 'utf8');
  assert.match(js, /group overflow-hidden bg-card border-border hover:shadow-lg/);
  assert.match(js, /grid gap-6 grid-cols-1 sm:grid-cols-2 lg:grid-cols-3/);
  assert.match(js, /Template by/);
  assert.match(js, /ThemeWagon/);
});
