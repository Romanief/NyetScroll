import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { recordAnswer, learningSummary, plain } from '../docs/learning.js';

const deck=JSON.parse(readFileSync(new URL('../docs/questions.json',import.meta.url)));
test('stable phrase keys and a gloss for each form',()=>{
  assert.equal(new Set(deck.map(q=>q.id)).size,deck.length);
  const history=Object.fromEntries(deck.map(q=>[q.id,recordAnswer(null,true,1)]));
  const result=learningSummary(deck,history);
  assert.equal(result.words.length,42);
  assert.ok(result.words.every(word=>word.en));
  assert.equal(plain('Приве́т'),'привет');
});
test('across days, counts include wrong answers and aggregate shared words',()=>{
  const history={salt:recordAnswer(null,false,1),metro:recordAnswer(null,true,2)};
  history.salt=recordAnswer(history.salt,true,86400001);
  const result=learningSummary(deck,history);
  assert.equal(result.attempts,3);
  assert.equal(result.right,2);
  assert.equal(result.phrases[0].attempts,2);
  const where=result.words.find(word=>word.ru==='где');
  assert.equal(where.items.length,2);
  assert.equal(where.attempts,3);
  assert.equal(where.right,2);
  assert.equal(where.last,86400001);
});
test('repetition inside one prompt counts once and missing history stays empty',()=>{
  assert.deepEqual(learningSummary(deck,{}).phrases,[]);
  const result=learningSummary([{id:'test',ru:'Да, да!',options:['Yes!']}],{test:recordAnswer(null,false,4)});
  assert.equal(result.words[0].attempts,1);
  assert.equal(result.words[0].right,0);
});
