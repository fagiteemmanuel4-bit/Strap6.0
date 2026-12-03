'use strict';
const test=require('node:test');
const assert=require('node:assert/strict');
const GiftRules=require('../gift-card-rules.js');

test('gift-card quote never changes stored card state',()=>{
  const card={id:'g1',code:'SAVE10',type:'value',value:5000,balance:5000,status:'active',redemptions:[]};
  const quote=GiftRules.quote(card,2000,'2026-12-03');
  assert.equal(quote.ok,true);
  assert.equal(quote.discount,2000);
  assert.equal(quote.total,0);
  assert.equal(card.balance,5000);
  assert.equal(card.redemptions.length,0);
});

test('gift-card redemption is idempotent for a stable order reference',()=>{
  const card={id:'g1',code:'SAVE10',type:'value',value:5000,balance:5000,status:'active',redemptions:[]};
  const first=GiftRules.redeem(card,2000,'ENQ-100','2026-12-03',1000);
  assert.equal(first.ok,true);
  assert.equal(first.card.balance,3000);
  const retry=GiftRules.redeem(first.card,2000,'ENQ-100','2026-12-03',2000);
  assert.equal(retry.ok,true);
  assert.equal(retry.alreadyProcessed,true);
  assert.equal(retry.card.balance,3000);
  assert.equal(retry.card.redemptions.length,1);
});

test('gift-card redemption rejects reuse of an order reference with different totals',()=>{
  const card={id:'g1',code:'SAVE10',type:'value',value:5000,balance:5000,status:'active',redemptions:[]};
  const first=GiftRules.redeem(card,2000,'ENQ-100','2026-12-03',1000);
  const retry=GiftRules.redeem(first.card,2500,'ENQ-100','2026-12-03',2000);
  assert.equal(retry.ok,false);
  assert.equal(retry.code,'IDEMPOTENCY_CONFLICT');
});

test('expired and empty gift cards cannot be quoted',()=>{
  assert.equal(GiftRules.quote({status:'active',type:'value',balance:0},1000,'2026-12-03').ok,false);
  assert.equal(GiftRules.quote({status:'active',type:'value',balance:1000,expiresOn:'2026-12-02'},1000,'2026-12-03').code,'EXPIRED');
});
