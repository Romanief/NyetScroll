import {settings, shuffle, start, answer, advance, handoff, localDay} from './engine.js';

const paths = {
  gear:'<path d="M10 2h4l.7 2.4 2 .9 2.3-1.1 2.8 3-1.2 2.1.8 2.1 1.1.4v2l-2.1.7-.9 2 1 2.1-2.8 2.7-2.1-1.1-2.1.8-.5 1.5H10L9.3 20l-2-.9L5 20.2l-2.8-3 1.2-2.1-.8-2.1-1.1-.4v-2l2.1-.7.9-2-1-2.1 2.8-2.7 2.1 1.1L10 3Z"/><circle cx="12" cy="12" r="3.6"/>',
  lock:'<rect x="4" y="10" width="16" height="12" rx="3"/><path d="M7 10V7a5 5 0 0 1 10 0v3m-5 5v2"/>',
  arrow:'<path d="M4 12h16m-7-7 7 7-7 7"/>',
  next:'<path d="m9 6 6 6-6 6"/>',
  check:'<circle cx="12" cy="12" r="9"/><path d="m8 12 3 3 5-6"/>',
  key:'<circle cx="8" cy="15" r="5.5"/><path d="m12 11 8-8m-4 4 3 3m0-6 2 2"/>',
  clock:'<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>',
  book:'<path d="M12 6Q7 3 2 5v14q5-2 10 1 5-3 10-1V5q-5-2-10 1v14"/>',
  layers:'<path d="m2 8 10-6 10 6-10 6zM2 12l10 6 10-6M2 16l10 6 10-6"/>'
};
const icon = name => `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${paths[name]}</svg>`;
const badge = (name,color) => `<span class="icon ${color}">${icon(name)}</span>`;
const main = document.querySelector('main');
const key = 'nyetscroll.v1';
let deck, round, state, page;
function warn() {
  document.querySelector('#warning').textContent = 'Local storage unavailable. Changes may be lost when you close the app.';
}
function read() {
  let data;
  try { data = JSON.parse(localStorage.getItem(key)); } catch { warn(); }
  const today = localDay(new Date());
  const count = n => Number.isSafeInteger(n) && n >= 0 ? n : 0;
  return {config:settings(data?.config), day:today, expiry:count(data?.expiry),
    steps:Array.isArray(data?.steps) ? data.steps.map(Boolean) : [],
    correct:data?.day === today ? count(data.correct) : 0,
    wins:data?.day === today ? count(data.wins) : 0,
    minutes:data?.day === today ? count(data.minutes) : 0};
}
function save() {
  try { localStorage.setItem(key,JSON.stringify(state)); } catch { warn(); }
}
function render(name, html) {
  page=name;
  main.innerHTML=html;
  main.focus({preventScroll:true});
  window.scrollTo(0,0);
}
function stat(name,color,value,label) {
  return `<div class="stat">${badge(name,color)}<div><strong>${value}</strong><small>${label}</small></div></div>`;
}
function tile(action,name,color,title,info) {
  return `<button class="tile" data-action="${action}">${badge(name,color)}<span><b>${title}</b><small>${info}</small></span>${icon('next')}</button>`;
}
const back = `<button class="back" data-action="home">${icon('arrow')} Home</button>`;
function home() {
  const {goal,minutes} = state.config;
  const valid = handoff(state.expiry,Date.now());
  render('home',`<section class="hero">
    <div class="scene"></div>
    <div class="label">${icon('lock')} Scroll challenge</div>
    <h1>Nyet. <span>Russian first.</span></h1>
    <p>${goal} correct ${goal===1?'answer':'answers'} for ${minutes} ${minutes===1?'minute':'minutes'} of scrolling.</p>
    <img class="bear" src="bear.svg" alt="A grumpy bear in a red hat with arms folded">
    <button class="primary" data-action="challenge">Start challenge ${icon('arrow')}</button>
    </section>
    ${valid?'<button class="secondary" data-action="retry">Retry last Shortcuts handoff →</button>':''}
    <h2>Today’s progress</h2>
    <section class="stats surface">
      ${stat('check','green',state.correct,'Correct answers')}
      ${stat('key','gold',state.wins,'Unlocks earned')}
      ${stat('clock','',state.minutes+' min','Time earned')}
    </section>
    <div class="cards">
      ${tile('practice','book','blue','Free practice','A1 · 20 everyday phrases')}
      ${tile('guide','layers','','Shortcuts setup','Connect your iPhone apps')}
    </div>`);
}
function begin(mode) {
  if (!deck) {
    render('error',`<div class="panel">${back}<p>The questions didn’t load. Reconnect and try again.</p><button class="primary" data-action="reload">Reload</button></div>`);
    return;
  }
  round=start(mode,state.config,deck);
  ask();
}
function ask() {
  const q=round.queue[0];
  const practice=round.mode==='practice';
  const options=shuffle(q.options);
  render('quiz',`<div class="panel">
    ${back}
    <div class="between"><b>${practice?'Free practice':'Scroll challenge'}</b><b id="score"></b></div>
    <div class="progress"><div></div></div>
    <small>${practice?'Practice only · No scrolling time earned':'Earn '+round.minutes+' min · A wrong answer won’t reset your score'}</small>
    <section class="surface prompt"><small>What does this mean?</small><h1 lang="ru">${q.ru}</h1></section>
    ${options.map((opt,i)=>`<button class="answer" data-option="${i}"><span>${'ABCD'[i]}</span>${opt}</button>`).join('')}
    <div id="result" aria-live="polite"></div></div>`);
  progress();
  main.querySelectorAll('.answer').forEach(button => {
    button.onclick=()=>respond(options[button.dataset.option],options);
  });
}
function progress() {
  main.querySelector('#score').textContent=round.score+' / '+round.goal+' correct';
  main.querySelector('.progress div').style.width=100*round.score/round.goal+'%';
}
function respond(choice,options) {
  if (!answer(round,choice,Date.now())) return;
  if (round.correct) state.correct++;
  if (round.expiry) {
    state.expiry=round.expiry;
    state.wins++;
    state.minutes+=round.minutes;
  }
  save();
  progress();
  const q=round.queue[0];
  main.querySelectorAll('.answer').forEach((button,i)=>{
    button.disabled=true;
    if (options[i]===q.options[0]) button.classList.add('good');
    else if (options[i]===choice) button.classList.add('bad');
  });
  const result=main.querySelector('#result');
  result.innerHTML=`<div class="feedback ${round.correct?'good':'bad'}">
    <img src="icon-180.png" alt=""><b>${round.correct?'The bear approves.':'Not quite. '+q.options[0]}</b>
    <p>${q.note}</p></div>
    <button class="primary" data-action="next">${round.expiry?'Claim scrolling time':round.score===round.goal?'Finish practice':'Continue'} ${icon('arrow')}</button>`;
  result.querySelector('button').focus({preventScroll:true});
  result.scrollIntoView({block:'nearest'});
}
function finish(expiry) {
  const url=handoff(expiry,Date.now());
  const time=new Date(expiry).toLocaleTimeString();
  render('finish',`<div class="panel">${back}<section class="surface center">
    <img src="icon-180.png" alt=""><h1>${url?'Time earned!':'Time expired'}</h1>
    ${url?`<p>Send your pass to Shortcuts, then reopen your app. This pass ends at <b>${time}</b> on your phone.</p>
    <a class="primary" href="${url}">Run NyetScroll Unlock ${icon('arrow')}</a>
    <p><small>The clock started on your last correct answer. Retrying won’t extend it. Only Shortcuts can confirm the save.</small></p>`:
    '<p>Another round? The bear is waiting.</p><button class="primary" data-action="challenge">Start challenge</button>'}
    <button class="secondary" data-action="guide">Shortcuts setup</button>
    </section></div>`);
  const link=main.querySelector('a');
  if (link) link.onclick=e=>{
    if (!handoff(expiry,Date.now())) {e.preventDefault();finish(expiry);}
  };
}
function next() {
  if (round.expiry) return finish(round.expiry);
  if (round.score===round.goal) {
    render('practiceDone',`<div class="panel">${back}<div class="surface center"><h1>Молоде́ц!</h1>
      <p>${round.score} correct in ${round.tries} attempts. Practice doesn’t earn scrolling time.</p>
      <button class="primary" data-action="practice">Practice again</button></div></div>`);
    return;
  }
  advance(round);
  ask();
}
function preferences() {
  render('settings',`<div class="panel">${back}<h1>Settings</h1>
    <form class="surface">
    <label class="line">Correct answers per round<input required type="number" inputmode="numeric" min="1" max="20" value="${state.config.goal}" name="goal"></label>
    <label class="line">Minutes per unlock<input required type="number" inputmode="numeric" min="1" max="60" value="${state.config.minutes}" name="minutes"></label>
    <small>1–20 answers · 1–60 minutes. Changes apply to the next round.</small>
    <button class="primary">Save settings</button></form>
    <p>${navigator.standalone || matchMedia('(display-mode: standalone)').matches?'Home Screen app':'Browser'} · <span id="offline">Offline cache unconfirmed</span></p>
    <small>Progress stays here on this device. Safari and the Home Screen app can have separate histories.</small>
    <button class="secondary" data-action="guide">Shortcuts setup →</button></div>`);
  navigator.serviceWorker?.ready.then(()=> {
    const status=document.querySelector('#offline');
    if (status) status.textContent='Ready offline';
  });
  main.querySelector('form').onsubmit=e=>{
    e.preventDefault();
    const fields=e.target.elements;
    state.config=settings({goal:fields.goal.valueAsNumber,minutes:fields.minutes.valueAsNumber});
    save();home();
  };
}
function guide() {
  render('guide',`<div class="panel" id="guide">${back}${document.querySelector('template').innerHTML}</div>`);
  main.querySelector('#site').textContent=new URL('./',location.href).href;
  const tasks=[...main.querySelectorAll('input')];
  const update=()=>main.querySelector('#done').textContent=tasks.filter(x=>x.checked).length+' of '+tasks.length+' steps done';
  tasks.forEach((box,i)=>{
    box.checked=!!state.steps[i];
    box.onchange=()=>{
      state.steps[i]=box.checked;
      save();update();
    };
  });
  update();
}
const actions={home,guide,next,challenge:()=>begin('challenge'),practice:()=>begin('practice'),
  retry:()=>finish(state.expiry),reload:()=>location.reload()};
main.addEventListener('click',e=>{
  const action=e.target.closest('[data-action]')?.dataset.action;
  if (action) actions[action]();
});
document.querySelector('#brand').onclick=home;
document.querySelector('#settings').innerHTML=icon('gear');
document.querySelector('#settings').onclick=preferences;
state=read();
document.addEventListener('visibilitychange',()=>{
  if (document.hidden) return;
  state=read();
  if (page==='home') home();
  if (page==='finish') finish(state.expiry);
});
window.addEventListener('storage',e=>{
  if (e.key===key) { state=read(); if (page==='home') home(); }
});
if ('serviceWorker' in navigator) navigator.serviceWorker.register('./sw.js').catch(()=> {
  document.querySelector('#warning').textContent='Offline setup failed. Reconnect and reload.';
});
try {
  const response=await fetch('./questions.json');
  if (response.ok) deck=await response.json();
} catch { /* The guide and settings remain available. */ }
if (!page) home();
