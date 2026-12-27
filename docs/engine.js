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

export function start(mode, config, items) {
  return { ...settings(config), mode, queue: shuffle(items), score: 0, tries: 0, expiry: null };
}

export function answer(round, choice, now) {
  if (round.choice || round.score >= round.goal) return false;
  const question = round.queue[0];
  if (!question.options.includes(choice)) return false;
  round.choice = choice;
  round.tries++;
  round.correct = choice === question.options[0];
  if (round.correct) round.score++;
  if (round.score === round.goal && round.mode === 'challenge') {
    // Drop fractional seconds to simplify parsing in Shortcuts.
    round.expiry = Math.floor(now / 1000) * 1000 + round.minutes * 60000;
  }
  return true;
}

export function advance(round) {
  if (!round.choice || round.score >= round.goal) return;
  round.queue.push(round.queue.shift());
  round.choice = null;
}

export function handoff(expiry, now) {
  if (!Number.isSafeInteger(expiry) || expiry <= now || expiry > now + 3600000) return null;
  const iso = new Date(expiry).toISOString().replace('.000Z','Z');
  return 'shortcuts://run-shortcut?name=NyetScroll%20Unlock&input=text&text=' + encodeURIComponent(iso);
}

export function localDay(date) {
  return [date.getFullYear(), date.getMonth()+1, date.getDate()].join('-');
}
