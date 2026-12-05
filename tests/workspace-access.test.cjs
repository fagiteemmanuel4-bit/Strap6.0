'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');

test('Free plan keeps the core store workspace available and gates Premium tools', () => {
  const source = fs.readFileSync(require.resolve('../dashboard.js'), 'utf8');
  const start = source.indexOf("!['home'");
  const end = source.indexOf('].includes(id)', start);
  assert.notEqual(start, -1, 'Premium navigation allow-list must be present');
  assert.notEqual(end, -1, 'Premium navigation allow-list must close correctly');
  const allowed = source.slice(start, end);
  for (const route of ['home','products','customers','online','orders','settings','premium','billing-overview','billing-history','billing-receipts','billing-results','billing-renew','billing-subscription','billing-notifications','billing-reconciliation']) {
    assert.ok(allowed.includes("'" + route + "'"), route + ' must remain accessible on the free plan');
  }
  for (const route of ['purchase','transfers','gift','sales-today','sales-history','new-sale','inventory','collections','growth','mcp']) {
    assert.ok(!allowed.includes("'" + route + "'"), route + ' must require Premium');
  }
});
