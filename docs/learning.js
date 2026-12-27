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

export function recordAnswer(entry, correct, now) {
  const {attempts,right}=counts(entry);
  return {attempts: attempts+1, right:right+Number(correct), last:now, lastRight:correct};
}

// One attempt per answered prompt. Repeated words inside one prompt count once.
export function learningSummary(deck, history) {
  const words=new Map();
  const phrases=[];
  let attempts=0, right=0;
  for (const q of deck) {
    const stats=counts(history[q.id]);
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
