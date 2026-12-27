// Glosses describe the forms used in this deck. Inflections stay separate.
const glossary = {
  вкусно:'tasty', времени:'time', где:'where', давай:'let’s', дела:'things, affairs',
  день:'day', доброе:'good', дома:'at home', домой:'homeward', иду:'I’m walking',
  как:'how', люблю:'I love', меня:'me', метро:'metro', минут:'minutes',
  направо:'to the right', не:'not', ночи:'night', обними:'hug', очень:'very',
  по:'used with скуча́ть to say who you miss', поверни:'turn', повтори:'repeat',
  пожалуйста:'please', понимаю:'I understand', привет:'hi', приготовим:'we’ll prepare',
  прошёл:'went, passed', пять:'five', сколько:'how much, how many', скучаю:'I miss',
  соль:'salt', спокойной:'peaceful', тебе:'you (dative)', тебя:'you (direct object)',
  ты:'you (informal)', ужин:'dinner', утро:'morning', хочешь:'you want',
  чаю:'some tea', через:'in (after an interval)', я:'I'
};

export function plain(text) {
  return text.toLowerCase().replaceAll('\u0301','');
}

function counts(entry) {
  const valid = n => Number.isSafeInteger(n) && n >= 0 ? n : 0;
  const attempts = valid(entry?.attempts);
  return {
    attempts,
    right: Math.min(attempts,valid(entry?.right)),
    last: Math.min(8640000000000000,valid(entry?.last)),
    lastRight: entry?.lastRight === true
  };
}

const minute=60_000;
const day=1440*minute;
// A miss returns after intervening questions. Successful delayed recalls
// progress through this schedule, shared by challenges and free practice.
const intervals=[0,10*minute,day,3*day,7*day,14*day,30*day];

export function reviewState(entry) {
  const stats=counts(entry);
  if (!stats.attempts) return {...stats,stage:0,due:0};
  // Legacy history knows the latest result but not the order of earlier ones.
  const stage=stats.lastRight ? (Number.isInteger(entry.stage) && intervals[entry.stage] ? entry.stage : 1) : 0;
  const due=stage && Number.isSafeInteger(entry.due) && entry.due>0 &&
    entry.due<=stats.last+intervals[stage] ? entry.due : stats.last+intervals[stage];
  const misses=stats.lastRight ? 0 : (entry.misses===2 || entry.misses===3 ? entry.misses : 1);
  return {...stats,stage,due,misses};
}

export function recordAnswer(entry, correct, now) {
  const prior=reviewState(entry);
  const updated={attempts:prior.attempts+1,right:prior.right+Number(correct),last:now,lastRight:correct};
  if (!correct) return {...updated,stage:0,due:now,misses:Math.min(3,(prior.misses || 0)+1)};
  // Rehearsing a phrase early should neither inflate mastery nor postpone review.
  if (prior.stage && now<prior.due) return {...updated,stage:prior.stage,due:prior.due};
  const stage=Math.min(prior.stage+1,intervals.length-1);
  return {...updated,stage,due:now+intervals[stage]};
}

export function pickPhrase(deck, history, solved, now, random=Math.random) {
  const cards=deck.map(question=>({question,...reviewState(history[question.id])}));
  const seen=cards.filter(c=>c.attempts).sort((a,b)=>b.last-a.last);
  const recency=new Map(seen.map((card,index)=>[card,index]));
  const turns=seen.reduce((sum,c)=>sum+c.attempts,0);
  // Keep the last three distinct phrases out of rotation, even across sessions.
  // Relax the gap for tiny decks and when only one unsolved phrase remains.
  const remaining=cards.filter(c=>!solved.has(c.question.id));
  const eligible=remaining.length ? remaining : cards;
  const recent=new Set(seen.slice(0,3));
  let pool=eligible.filter(c=>!recent.has(c));
  if (!pool.length) pool=eligible.slice().sort((a,b)=>a.last-b.last).slice(0,1);

  // Give a stubborn miss a longer break instead of repeating it every fourth
  // turn. After ten minutes elapsed time is enough for another attempt.
  const rested=pool.filter(c=>!c.misses || now-c.last>=10*minute ||
    recency.get(c)>=3+4*(c.misses-1));
  if (rested.length) pool=rested;
  const fresh=pool.filter(c=>!c.attempts);
  const due=pool.filter(c=>c.attempts && c.due<=now);
  const pick=list=>list[Math.floor(random()*list.length)];
  // Introduce useful phrases near the front of the curriculum first.
  const introduce=()=>pick(fresh.slice(0,3));
  const rotate=()=>pick(pool.slice().sort((a,b)=>a.last-b.last).slice(0,3));
  let selected;
  if (turns%3===2) {
    // Reserve a turn for variety so a difficult subset cannot monopolize play.
    selected=fresh.length ? introduce() : rotate();
  } else if (due.length) {
    const priority=c=>(c.lastRight?0:2) + (c.attempts-c.right)/c.attempts
      + Math.min(2,(now-c.due)/day) + 1.5*recency.get(c)/seen.length + random()*.35;
    selected=due.map(card=>({card,score:priority(card)}))
      .sort((a,b)=>b.score-a.score)[0].card;
  } else {
    // In a fast session, revisit a first success after six other phrases.
    const available=new Set(pool);
    const firstReviews=seen.slice(6).filter(c=>c.attempts===1 && available.has(c));
    if (turns%3===1 && firstReviews.length) selected=pick(firstReviews.slice(-3));
    else selected=fresh.length ? introduce() : rotate();
  }
  const reason=!selected.attempts ? 'New phrase' : !selected.lastRight ? 'Try again'
    : selected.due<=now ? 'Due for review' : 'Extra practice';
  return {question:selected.question,reason};
}

// One attempt per answered prompt. Repeated words inside one prompt count once.
export function learningSummary(deck, history) {
  const words=new Map();
  const phrases=[];
  let attempts=0, right=0;
  for (const q of deck) {
    const stats=reviewState(history[q.id]);
    if (!stats.attempts) continue;
    attempts+=stats.attempts;
    right+=stats.right;
    phrases.push({...stats,ru:q.ru,en:q.options[0],items:[q]});
    const seen=new Set();
    for (const token of q.ru.match(/[а-яё\u0301]+/giu) ?? []) {
      const key=plain(token);
      if (seen.has(key)) continue;
      seen.add(key);
      const word=words.get(key) ?? {ru:token.toLowerCase(),en:glossary[key] || '',items:[],attempts:0,right:0,last:0};
      word.items.push(q);
      word.attempts+=stats.attempts;
      word.right+=stats.right;
      if (stats.last>=word.last) {
        word.last=stats.last;
        word.lastRight=stats.lastRight;
      }
      words.set(key,word);
    }
  }
  const recent=(a,b)=>b.last-a.last;
  return {phrases:phrases.sort(recent), words:[...words.values()].sort(recent), attempts, right};
}
