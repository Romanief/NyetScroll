import test from 'node:test';
import assert from 'node:assert/strict';
import {answer, advance, start, handoff, settings, localDay} from '../docs/engine.js';
import {readFileSync} from 'node:fs';
const items = JSON.parse(readFileSync(new URL('../docs/questions.json',import.meta.url)));
const now = Date.parse('2026-03-29T00:59:00Z');
const play = (r, index=0) => answer(r, r.question.options[index], now);
test('20 distinct prompts with four distinct answers and explanations',()=>{
  assert.equal(new Set(items.map(q=>q.ru)).size,20);
  for(const q of items) {
    assert.equal(new Set(q.options).size,4);
    assert.ok(q.note && q.options.every(Boolean));
  }
});
test('wrong answers, repeated taps and early handoff',()=>{
  const r=start('challenge',{},items);
  play(r,1);
  assert.equal(play(r),false);
  assert.equal(r.score,0);
  assert.equal(r.tries,1);
  advance(r);
  for(let i=0;i<3;i++){
    assert.equal(handoff(r.expiry,now),null);
    play(r); advance(r);
  }
  assert.equal(play(r),false);
  assert.equal(r.expiry,now+300000);
  assert.equal(r.tries,4);
});
test('fixed UTC expiry, identical retries, strict boundary and invalid values',()=>{
  const t=now+300000;
  const url=new URL(handoff(t,now));
  assert.equal(url.searchParams.get('name'),'NyetScroll Unlock');
  assert.equal(url.searchParams.get('input'),'text');
  assert.equal(url.searchParams.get('text'),'2026-03-29T01:04:00Z');
  assert.equal(handoff(t,t-1),url.href);
  for(const expiry of [t,t-1,NaN,null,'',t+3600001]) assert.equal(handoff(expiry,t),null);
});
test('practice never unlocks and shorter custom challenges work',()=>{
  for (const mode of ['practice','challenge']){
    const r=start(mode,{goal:1,minutes:1},items);
    play(r);
    assert.equal(r.expiry,mode==='challenge'?now+60000:null);
  }
});
test('invalid preferences fall back and days roll over locally',()=>{
  assert.deepEqual(settings({goal:0,minutes:99}),{goal:3,minutes:5});
  assert.notEqual(localDay(new Date(2026,1,1,23,59)),localDay(new Date(2026,1,2)));
});

test('short name changes only the target and never the pass or its lifetime',()=>{
  const t=now+60000;
  assert.equal(handoff(t,now,true),handoff(t,now).replace('NyetScroll%20Unlock','NyetPass'));
  assert.equal(handoff(t,t,true),null);
  assert.equal(handoff(t,now,'Other shortcut'),handoff(t,now));
});
