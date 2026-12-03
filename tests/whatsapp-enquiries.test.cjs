'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const root = path.resolve(__dirname, '..');
const read = file => fs.readFileSync(path.join(root, file), 'utf8');

test('public shop uses the lightweight /s route and storefront checkout', () => {
  const api = read('api/[...route].js'), js = read('whatsapp-shop.js'), css = read('whatsapp-shop.css'), routes = read('vercel.json');
  assert.match(api, /H\['storefront\/page'\]/);
  assert.match(api, /whatsapp-shop\.css/);
  assert.match(api, /whatsapp-shop\.js/);
  const rewrites = JSON.parse(routes).rewrites;
  assert.ok(rewrites.some(x => x.source === '/s/:slug'));
  assert.ok(!rewrites.some(x => x.source.startsWith('/store/:slug')));
  assert.match(api, /H\['storefront\/order'\]/);
  assert.doesNotMatch(api, /H\['storefront\/orders'\]/);
  assert.match(js, /checkout method/i);
  assert.match(js, /gift card/i);
  assert.match(js, /name="phone".*required/);
  assert.match(js, /proof/);
  assert.match(css, /min-width:320px/);
});

test('storefront checkout requires customer contact and supports WhatsApp or bank transfer', () => {
  const api = read('api/[...route].js'), js = read('whatsapp-shop.js');
  assert.match(api, /H\['storefront\/order'\]/);
  assert.match(api, /payment_status/);
  assert.match(api, /proof_data/);
  assert.match(api, /GiftRules\.redeem/);
  assert.match(api, /phoneDigits\.length<8/);
  assert.match(js, /name="website"/);
  assert.match(js, /payment_method:payMethod/);
  assert.match(js, /customer_phone:phone/);
  assert.match(js, /fetch\('\/api\/storefront\/order'/);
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
  assert.match(pages, /View transfer receipt/);
});

test('shop settings retain product sync, banner uploads and bank transfer settings', () => {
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

test('legacy storefront checkout and template files are no longer build inputs', () => {
  const api = read('api/[...route].js'), vite = read('vite.config.js'), html = read('dashboard.html');
  assert.doesNotMatch(api, /H\['storefront\/orders(?:\/update)?'\]/);
  assert.doesNotMatch(vite, /bloomshopTheme|bloomshop-theme-entry/);
  assert.doesNotMatch(html, /storefront-admin\.css/);
});


test('dashboard new-customer metric uses saved customer records instead of a fixed zero', () => {
  const features = read('features.js');
  assert.match(features, /StrapStore\.records\('customers'\)/);
  assert.match(features, /customers, stock:/);
  assert.doesNotMatch(features, /customers:\s*0/);
});


test('Premium entry remains Coming soon and does not expose a checkout action', () => {
  const features = read('features.js'), dashboard = read('dashboard.js'), settings = read('settings.js');
  assert.match(features, /PAGES\.premium = s =>/);
  assert.match(features, /Coming soon/);
  assert.doesNotMatch(features.slice(features.indexOf('PAGES.premium = s =>'), features.indexOf('Server-authoritative plan state')), /data-up|Continue to secure payment/);
  assert.match(dashboard, /\['premium', 'Premium', 'crown', 'soon'\]/);
  assert.match(settings, /fx\('premium', 'crown', 'Plan'/);
  assert.doesNotMatch(dashboard, /Renew Premium|Subscription management/);
});


test('dashboard accepts only the server-bootstrapped staff session and does not erase it', () => {
  const dashboard = read('dashboard.js');
  assert.match(dashboard, /sessionStorage\.getItem\('staff\.session'\)/);
  assert.match(dashboard, /parsedStaff\.id && parsedStaff\.role && Array\.isArray\(parsedStaff\.allowedRoutes\)/);
  assert.doesNotMatch(dashboard, /sessionStorage\.removeItem\('staff\.session'\)/);
  assert.doesNotMatch(dashboard, /const STAFF = null/);
});


test('merchant banner manager supports individual artwork, preview, ordering and deletion', () => {
  const pages = read('pages.js');
  assert.match(pages, /function bannerRows\(\)/);
  assert.match(pages, /data-banner-file=/);
  assert.match(pages, /data-banner-up=/);
  assert.match(pages, /data-banner-down=/);
  assert.match(pages, /data-banner-delete=/);
  assert.match(pages, /data-banner-add/);
  assert.match(pages, /banners\.length>=10/);
  assert.match(pages, /Upload banner artwork/);
});


test('merchant can create custom collections and assign products', () => {
  const api = read('api/[...route].js'), pages = read('pages.js');
  assert.match(api, /collections:\[\.\.\.new Set\(\(Array\.isArray\(s\.collections\)/);
  assert.match(api, /category=coalesce\(\$6,category\)/);
  assert.match(api, /collectionNames=\[\.\.\.new Set\(\[\.\.\.settings\.collections/);
  assert.match(pages, /data-collection-add/);
  assert.match(pages, /data-collection-remove=/);
  assert.match(pages, /data-category=/);
});

test('bank-transfer WhatsApp handoff links the seller to the enquiry dashboard', () => {
  const shop = read('whatsapp-shop.js');
  assert.match(shop, /Review order and receipt:/);
  assert.match(shop, /dashboard\.html#orders/);
});
