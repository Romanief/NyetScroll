import {pickPhrase} from './learning.js?build=11';

export const defaults = { goal: 3, minutes: 5 };

export function settings(input) {
  function valid(n, max) { return Number.isInteger(n) && n > 0 && n <= max; }
  return {
    goal: valid(input?.goal, 20) ? input.goal : defaults.goal,
    minutes: valid(input?.minutes, 60) ? input.minutes : defaults.minutes
  };
}

export function shuffle(items) {
  const copy = items.slice();
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

export function start(mode, config, items, history={}, now=Date.now()) {
  const solved=new Set();
  return { ...settings(config), mode, items, solved, score:0, tries:0, expiry:null,
    ...pickPhrase(items,history,solved,now) };
}

export function answer(round, choice, now) {
  if (round.choice || round.score >= round.goal) return false;
  const question = round.question;
  if (!question.options.includes(choice)) return false;
  round.choice = choice;
  round.tries++;
  round.correct = choice === question.options[0];
  if (round.correct) {
    round.score++;
    round.solved.add(question.id);
  }
  if (round.score === round.goal && round.mode === 'challenge') {
    // Drop fractional seconds to simplify parsing in Shortcuts.
    round.expiry = Math.floor(now / 1000) * 1000 + round.minutes * 60000;
  }
  return true;
}

export function advance(round, history={}, now=Date.now()) {
  if (!round.choice || round.score >= round.goal) return;
  Object.assign(round,pickPhrase(round.items,history,round.solved,now));
  round.choice = null;
}

// Only allow the two local Unlock names. Never take a shortcut URL from a link.
export function unlockName(shortName) {
  return shortName === true ? 'NyetPass' : 'NyetScroll Unlock';
}

export function handoff(expiry, now, shortName=false) {
  if (!Number.isSafeInteger(expiry) || expiry <= now || expiry > now + 3600000) return null;
  const iso = new Date(expiry).toISOString().replace('.000Z','Z');
  return 'shortcuts://run-shortcut?name=' + encodeURIComponent(unlockName(shortName)) + '&input=text&text=' + encodeURIComponent(iso);
}

export function localDay(date) {
  return [date.getFullYear(), date.getMonth()+1, date.getDate()].join('-');
}
