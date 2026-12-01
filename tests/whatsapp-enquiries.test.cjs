'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const root = path.resolve(__dirname, '..');
const read = file => fs.readFileSync(path.join(root, file), 'utf8');

test('public shop uses the lightweight /s route and storefront order checkout', () => {
  const api = read('api/[...route].js'), js = read('whatsapp-shop.js'), css = read('whatsapp-shop.css'), routes = read('vercel.json');
  assert.match(api, /H\['storefront\/page'\]/);
  assert.match(api, /whatsapp-shop\.css/);
  assert.match(api, /whatsapp-shop\.js/);
  const rewrites = JSON.parse(routes).rewrites;
  assert.ok(rewrites.some(x => x.source === '/s/:slug'));
  assert.ok(!rewrites.some(x => x.source.startsWith('/store/:slug')));
  assert.match(api, /H\['storefront\/order'\]/);
  assert.doesNotMatch(api, /H\['storefront\/orders'\]/);
  assert.match(js, /checkout method/);\n  assert.match(js, /gift card/i);\n  assert.match(js, /name=\"phone\" required/);\n  assert.match(js, /proof/);
  assert.match(css, /min-width:320px/);
});

test('storefront checkout requires customer contact and supports WhatsApp or bank transfer', () => {
  const api = read('api/[...route].js'), js = read('whatsapp-shop.js');
  assert.match(api, /H\['storefront\/enquiry'\]/);
  assert.match(api, /insert into store_enquiries/);
  assert.match(api, /source\) values\([\s\S]*'whatsapp_tap'/);
  assert.match(api, /actionBlocked\(req,ip,'store-enquiry'\)/);
  assert.match(api, /recordAction\(req,ip,'store-enquiry'\)/);
  assert.match(api, /String\(b\.website\|\|''\)\.trim\(\)/);
  assert.match(api, /SET LOCAL ROLE strap_enquiry/);
  assert.match(js, /name="website"/);
  const popup = js.indexOf("window.open('about:blank'");
  const save = js.indexOf("fetch('/api/storefront/enquiry'");
  const fallback = js.indexOf("else location.href=target");
  assert.ok(popup >= 0 && save > popup && fallback > save, 'popup is reserved before save and WhatsApp remains available after failure');
  assert.match(js, /Not saved/);
  assert.match(js, /detail-qty/);
});

test('merchant enquiries support search, statuses, notes, WhatsApp and calls', () => {
  const api = read('api/[...route].js'), pages = read('pages.js');
  assert.match(api, /H\['storefront\/enquiries'\]/);
  assert.match(api, /H\['storefront\/enquiry\/update'\]/);
  assert.match(pages, /Search name, phone or reference/);
  for (const status of ['New','Contacted','Completed','Cancelled']) assert.ok(pages.includes(status));
  assert.match(pages, /merchant_note/);
  assert.match(pages, /https:\/\/wa\.me\//);
  assert.match(pages, /tel:/);
});

test('shop settings retain product sync and expose WhatsApp profile controls', () => {
  const pages = read('pages.js'), settings = read('settings.js');
  for (const value of ['whatsappNumber','about','address','data-copy','data-share','data-toggle','data-sync']) assert.ok(pages.includes(value), value);
  assert.match(settings, /nav\('online', 'store', 'Online store'/);
  assert.match(settings, /ctx\.go\('online'\)/);
  assert.match(pages, /storefront\/products/);
});

test('shop layout has one, two, three and four-column responsive ranges', () => {
  const css = read('whatsapp-shop.css');
  assert.match(css, /grid-template-columns:1fr/);
  assert.match(css, /@media\(min-width:375px\).*repeat\(2,/);
  assert.match(css, /@media\(min-width:900px\).*repeat\(3,/);
  assert.match(css, /@media\(min-width:1200px\).*repeat\(4,/);
  assert.match(css, /min-height:48px/);
});

test('legacy storefront checkout and template files are no longer build inputs', () => {
  const api = read('api/[...route].js'), vite = read('vite.config.js'), html = read('dashboard.html');
  assert.doesNotMatch(api, /H\['storefront\/orders(?:\/update)?'\]/);
  assert.doesNotMatch(vite, /bloomshopTheme|bloomshop-theme-entry/);
  assert.doesNotMatch(html, /storefront-admin\.css/);
});
