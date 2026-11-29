'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');

test('media library is owner-scoped and excludes private payment proofs', () => {
  const source = fs.readFileSync(require.resolve('../api/[...route].js'), 'utf8');
  const start = source.indexOf("H['media'] =");
  const end = source.indexOf("/* ---- support / contact form", start);
  assert.notEqual(start, -1);
  const handler = source.slice(start, end);
  assert.match(handler, /if \(!id\)/);
  assert.match(handler, /where user_id=\$1 and mime like 'image\/%'/);
  assert.match(handler, /visibility','public'\)='public'/);
  assert.match(handler, /staff\.owner_id/);
  assert.match(handler, /url: '\/api\/media\?id='/);
});

test('product image URLs are persisted and synced only from durable sources', () => {
  const products = fs.readFileSync(require.resolve('../products.js'), 'utf8');
  const route = fs.readFileSync(require.resolve('../api/[...route].js'), 'utf8');
  assert.match(products, /for \(const file of \(Array\.isArray\(p\.media\)/);
  assert.match(products, /savedFiles\.push\(\{ name:/);
  assert.match(products, /files: savedFiles/);
  assert.match(products, /StrapAPI\.call\('GET', 'media'\)/);
  assert.match(products, /durableMediaUrl\(f\.url\)/);
  assert.match(route, /Array\.isArray\(p\.files\)\?p\.files\.map\(file=>file&&file\.url\):\[\]/);
  assert.match(route, /api\\\/media\\\?id=/);
});

test('existing product image picker adds a durable URL rather than a blob preview', () => {
  const products = fs.readFileSync(require.resolve('../products.js'), 'utf8');
  assert.match(products, /data-media-index/);
  assert.match(products, /url: item\.url, file: null/);
  assert.doesNotMatch(products, /data-existing\]\s*,\s*\(\)\s*=>\s*toast\('Your media library is empty'\)/);
});
