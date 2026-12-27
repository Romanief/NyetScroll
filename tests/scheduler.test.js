import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {start,answer,advance} from '../docs/engine.js';
import {recordAnswer,reviewState,pickPhrase} from '../docs/learning.js';

const deck=JSON.parse(readFileSync(new URL('../docs/questions.json',import.meta.url)));
const now=Date.parse('2026-03-29T00:59:00Z');
const minute=60000,day=1440*minute;
function randomSource(seed) {
  return ()=>((seed=(seed*1664525+1013904223)>>>0)/4294967296);
}

test('spaced reviews grow only on delayed recall and misses restart the schedule',()=>{
  let h=recordAnswer(null,true,now);
  assert.equal(h.due,now+10*minute);
  for (const gap of [day,3*day,7*day,14*day,30*day,30*day]) {
    const due=h.due;
    h=recordAnswer(h,true,due-1);
    assert.equal(h.due,due);
    h=recordAnswer(h,true,due);
    assert.equal(h.due,due+gap);
  }
  const miss=recordAnswer(h,false,h.last+1);
  assert.equal(miss.stage,0);
  assert.equal(miss.due,miss.last);
  assert.equal(recordAnswer(miss,true,miss.last+1).stage,1);
});

test('legacy totals inform the first review without inventing a streak',()=>{
  const entry={attempts:12,right:11,last:now,lastRight:true};
  const h=reviewState(entry);
  assert.equal(h.stage,1);
  assert.equal(h.due,now+10*minute);
  assert.equal(recordAnswer(entry,true,now+day).right,12);
  assert.equal(reviewState({...entry,lastRight:false}).stage,0);
});

test('a miss returns after three other phrases across short rounds',()=>{
  const history={};
  const ids=[];
  for(let i=0;i<5;i++){
    const r=start(i%2?'practice':'challenge',{goal:1},deck,history,now+i);
    ids.push(r.question.id);
    history[r.question.id]=recordAnswer(null,i!==0,now+i);
    if(i===4) assert.equal(r.reason,'Try again');
  }
  assert.equal(new Set(ids.slice(0,4)).size,4);
  assert.equal(ids[4],ids[0]);
});

test('a review due now gets priority over early practice',()=>{
  const history=Object.fromEntries(deck.slice(0,4).map((q,i)=>[q.id,recordAnswer(null,true,now-10*minute+i)]));
  const next=pickPhrase(deck,history,new Set(),now);
  assert.equal(next.question.id,deck[0].id);
  assert.equal(next.reason,'Due for review');
});

test('correct answers stay out of the round, even for the full deck',()=>{
  const history={}, solved=new Set();
  const r=start('challenge',{goal:20},deck,history,now);
  for(let i=0;i<30 && !r.expiry;i++){
    const q=r.question;
    assert.ok(!solved.has(q.id));
    answer(r,q.options[i%4===0?1:0],now+i);
    if(r.correct) solved.add(q.id);
    history[q.id]=recordAnswer(history[q.id],r.correct,now+i);
    advance(r,history,now+i+1);
  }
  assert.equal(solved.size,20);
  assert.ok(r.expiry);
});

test('even repeated misses leave space for the whole deck over single-answer sessions',()=>{
  for(const difficult of [0,1,5,20]){
    for(let seed=1;seed<=15;seed++){
      const random=randomSource(seed);
      const history={}, recent=[];
      for(let i=0;i<60;i++){
        const at=now+i*10000;
        const {question:q}=pickPhrase(deck,history,new Set(),at,random);
        assert.ok(!recent.slice(-3).includes(q.id));
        recent.push(q.id);
        history[q.id]=recordAnswer(history[q.id],deck.indexOf(q)>=difficult,at);
      }
      assert.equal(Object.keys(history).length,deck.length);
      assert.ok(Math.max(...Object.values(history).map(h=>h.attempts))<=9);
    }
  }
});

test('targeted single-phrase practice still retries without awarding a pass',()=>{
  const r=start('practice',{goal:1},[deck[0]]);
  answer(r,r.question.options[1],now);
  advance(r,{hello:recordAnswer(null,false,now)},now+1);
  assert.equal(r.question.id,'hello');
  answer(r,r.question.options[0],now+2);
  assert.equal(r.expiry,null);
});
