'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const root = path.resolve(__dirname, '..');
const read = file => fs.readFileSync(path.join(root, file), 'utf8');

test('public shop keeps the lightweight /s route and supports direct checkout', () => {
  const api = read('api/[...route].js'), js = read('whatsapp-shop.js'), css = read('whatsapp-shop.css'), routes = read('vercel.json');
  assert.match(api, /H\['storefront\/page'\]/);
  assert.match(api, /whatsapp-shop\.css/);
  assert.match(api, /whatsapp-shop\.js/);
  const rewrites = JSON.parse(routes).rewrites;
  assert.ok(rewrites.some(x => x.source === '/s/:slug'));
  assert.ok(!rewrites.some(x => x.source.startsWith('/store/:slug')));
  assert.doesNotMatch(api, /H\['storefront\/order'\]/);
  assert.doesNotMatch(api, /H\['storefront\/orders'\]/);
  assert.match(js, /shop-payment/);
  assert.match(js, /bank_transfer/);
  assert.match(js, /shop-gift-row/);
  assert.match(css, /min-width:320px/);
});

test('WhatsApp enquiry saves before handoff and still opens WhatsApp after save failure', () => {
  const api = read('api/[...route].js'), js = read('whatsapp-shop.js');
  assert.match(api, /H\['storefront\/enquiry'\]/);
  assert.match(api, /insert into store_enquiries/);
  assert.match(api, /insert into store_enquiries/);
  assert.match(api, /'whatsapp_tap'/);
  assert.match(api, /normalizedPhone/);
  assert.match(api, /actionBlocked\(req,ip,'store-enquiry'\)/);
  assert.match(api, /recordAction\(req,ip,'store-enquiry'\)/);
  assert.match(api, /String\(b\.website\|\|''\)\.trim\(\)/);
  assert.match(api, /SET LOCAL ROLE strap_enquiry/);
  assert.match(js, /name="website"/);
  const popup = js.indexOf("window.open('about:blank'");
  const save = js.indexOf("fetch('/api/storefront/enquiry'");
  assert.ok(popup >= 0 && save > popup, 'popup is reserved before the enquiry is saved');
  assert.match(js, /Your WhatsApp number/);
  assert.match(js, /payment-proof/);
  assert.match(js, /wa\.me\//);
  assert.match(js, /detail-qty/);
});

test('merchant enquiries support search, statuses, notes, WhatsApp and calls', () => {
  const api = read('api/[...route].js'), pages = read('pages.js');
  assert.match(api, /H\['storefront\/enquiries'\]/);
  assert.match(api, /H\['storefront\/enquiry\/update'\]/);
  assert.match(api, /payment_status/);
  assert.match(pages, /Confirm payment/);
  assert.match(pages, /View transfer receipt/);
  assert.match(pages, /Search name, phone or reference/);
  for (const status of ['New','Contacted','Completed','Cancelled']) assert.ok(pages.includes(status));
  assert.match(pages, /merchant_note/);
  assert.match(pages, /https:\/\/wa\.me\//);
  assert.match(pages, /tel:/);
});

test('shop settings retain product sync and expose WhatsApp profile controls', () => {
  const pages = read('pages.js'), settings = read('settings.js');
  for (const value of ['whatsappNumber','about','address','data-copy','data-share','data-toggle','data-sync','data-banner-file','bankTransfer']) assert.ok(pages.includes(value), value);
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


test('storefront banners upload artwork and remain capped at ten', () => {
  const pages=read('pages.js'), api=read('api/[...route].js'), css=read('online-store.css');
  assert.match(pages,/data-banner-add/);
  assert.match(pages,/data-banner-file/);
  assert.match(pages,/uploadBanner/);
  assert.match(pages,/banners.length>=10/);
  assert.match(api,/H\['media'\]/);
  assert.match(css,/enq-banner-editor/);
});

test('gift-card checkout quotes server-side and redeems only after seller confirmation', () => {
  const api=read('api/[...route].js'), js=read('whatsapp-shop.js'), pages=read('pages.js');
  assert.match(api,/H\['storefront\/gift\/quote'\]/);
  assert.match(api,/GiftRules.quote/);
  assert.match(api,/GiftRules.redeem/);
  assert.match(api,/STORE-ENQ-/);
  assert.match(js,/apply-gift/);
  assert.match(pages,/data-payment-status="paid"/);
});

test('Premium navigation is retained as coming soon with a crown icon', () => {
  const dash=read('dashboard.js'), ui=read('ui.js');
  assert.match(dash,/\['premium', 'Premium', 'crown', 'soon'\]/);
  assert.match(ui,/crown:/);
  assert.doesNotMatch(dash,/Renew Premium|Subscription management/);
});

test('legacy storefront checkout and template files are no longer build inputs', () => {
  const api = read('api/[...route].js'), vite = read('vite.config.js'), html = read('dashboard.html');
  assert.doesNotMatch(api, /H\['storefront\/order(?:s|\/update)?'\]/);
  assert.doesNotMatch(vite, /bloomshopTheme|bloomshop-theme-entry/);
  assert.doesNotMatch(html, /storefront-admin\.css/);
});
