'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');

test('product selection returns to count and Clear only', () => {
  const source = fs.readFileSync(require.resolve('../products.js'), 'utf8');
  const start = source.indexOf('<div class="pm-selbar"');
  const end = source.indexOf('<div id="pm-body"', start);
  assert.notEqual(start, -1, 'selection bar must exist');
  assert.notEqual(end, -1, 'selection bar must end before product body');
  const bar = source.slice(start, end);
  assert.ok(bar.includes('<b></b>'), 'selection count label must remain');
  assert.match(bar, /id="pm-clear">Clear/);
  for (const id of ['pm-sel-import','pm-sel-publish','pm-sel-share','pm-export-toggle']) {
    assert.ok(!bar.includes(id), id + ' must not appear in the selection bar');
  }
  assert.ok(!source.includes('Share selected products'), 'selected-product share sheet must be removed');
  assert.ok(!source.includes('function publishSelected'), 'bulk publish action must be removed');
});
