'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');

test('public checkout, seller order list and order updates are connected', () => {
  const api = fs.readFileSync(require.resolve('../api/[...route].js'), 'utf8');
  const storefront = fs.readFileSync(require.resolve('../bloomshop-storefront.js'), 'utf8');
  const pages = fs.readFileSync(require.resolve('../pages.js'), 'utf8');
  assert.match(api, /H\['storefront\/order'\]/);
  assert.match(api, /H\['storefront\/orders'\]/);
  assert.match(api, /H\['storefront\/order\/update'\]/);
  assert.match(api, /insert into store_orders\(/);
  assert.match(api, /items_snapshot/);
  assert.match(storefront, /fetch\("\/api\/storefront\/order"/);
  assert.match(storefront, /Order received/);
  assert.match(pages, /req\('GET','storefront\/orders'\)/);
  assert.match(pages, /storefront\/order\/update/);
  assert.match(pages, /data-order-action="verify"/);
});

test('checkout requires delivery details and supported payment options', () => {
  const api = fs.readFileSync(require.resolve('../api/[...route].js'), 'utf8');
  assert.match(api, /\['bank_transfer','pay_on_delivery'\]/);
  assert.match(api, /Enter your contact details, delivery address and payment option/);
  assert.match(api, /payment proof/);
});
