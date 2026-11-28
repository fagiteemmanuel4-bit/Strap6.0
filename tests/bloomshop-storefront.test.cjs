const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');

const root = path.resolve(__dirname, '..');
const read = file => fs.readFileSync(path.join(root, file), 'utf8');

test('public storefront serves the BloomShop theme assets', () => {
  const api = read('api/[...route].js');
  assert.match(api, /\/bloomshop-storefront\.css/);
  assert.match(api, /\/bloomshop-storefront\.js/);
  assert.match(api, /class="bloom-store"/);
  assert.match(api, /id="bs-footer-root"/);
});

test('BloomShop storefront renders dynamic store and catalogue data', () => {
  const client = read('bloomshop-storefront.js');
  assert.match(client, /\/api\/storefront\/public\?slug=/);
  assert.match(client, /data\.store\.name/);
  assert.match(client, /data\.products/);
  assert.match(client, /image_url/);
  assert.match(client, /store\.currency/);
});

test('BloomShop cart submits through Strap order API with existing payment choices', () => {
  const client = read('bloomshop-storefront.js');
  assert.match(client, /\/api\/storefront\/order/);
  assert.match(client, /bank_transfer/);
  assert.match(client, /pay_on_delivery/);
  assert.match(client, /delivery_address/);
  assert.match(client, /transfer_reference/);
});

test('BloomShop storefront supports product detail, search and per-store cart persistence', () => {
  const client = read('bloomshop-storefront.js');
  assert.match(client, /cfg\.product/);
  assert.match(client, /bs-search/);
  assert.match(client, /strap-store-cart-/);
  assert.match(client, /data-quick/);
  assert.match(client, /data-fav/);
});

test('BloomShop theme includes responsive catalogue, product and cart layouts', () => {
  const css = read('bloomshop-storefront.css');
  assert.match(css, /\.bs-grid/);
  assert.match(css, /\.bs-product/);
  assert.match(css, /\.bs-cart-layout/);
  assert.match(css, /@media\(max-width:680px\)/);
});
