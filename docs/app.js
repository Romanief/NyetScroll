import {recordAnswer,learningSummary,plain} from './learning.js?build=11';
import {settings, shuffle, start, answer, advance, handoff, unlockName, localDay} from './engine.js?build=11';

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
const build = '11';
let deck, round, state, page;
const standalone = navigator.standalone || matchMedia('(display-mode: standalone)').matches;
const contextName = standalone ? 'Home Screen app' : 'Browser';
function warn() {
  document.querySelector('#warning').textContent = 'Local storage unavailable. Changes may be lost when you close the app.';
}
function read() {
  let data;
  try { data = JSON.parse(localStorage.getItem(key)); } catch { warn(); }
  const today = localDay(new Date());
  const count = n => Number.isSafeInteger(n) && n >= 0 ? n : 0;
  return {config:settings(data?.config), shortName:data?.shortName===true, day:today, expiry:count(data?.expiry),
    steps:Array.isArray(data?.steps) ? data.steps.map(Boolean) : [],
    correct:data?.day === today ? count(data.correct) : 0,
    wins:data?.day === today ? count(data.wins) : 0,
    minutes:data?.day === today ? count(data.minutes) : 0};
}
function save() {
  try { localStorage.setItem(key,JSON.stringify(state)); return true; } catch { warn(); return false; }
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
// Keep history independent of the daily counters and of writes from old tabs.
const historyKey='nyetscroll.answers.v1';
let memoryHistory={};
function historyData() {
  try {
    const data=JSON.parse(localStorage.getItem(historyKey));
    if (data && typeof data==='object' && !Array.isArray(data)) return data;
  } catch { warn(); }
  return memoryHistory;
}
function track(question,correct) {
  const entries=historyData();
  entries[question.id]=recordAnswer(entries[question.id],correct,Date.now());
  memoryHistory=entries;
  try { localStorage.setItem(historyKey,JSON.stringify(entries)); } catch { warn(); }
  return entries[question.id];
}
function attemptLine(entry) {
  return entry.attempts+' '+(entry.attempts===1?'attempt':'attempts')+' · '+entry.right+' correct · '+(entry.attempts-entry.right)+' missed';
}
function reviewHint(entry) {
  if (!entry.lastRight) return 'We’ll bring this back after a few other phrases.';
  if (entry.due<=Date.now()) return 'Due for review';
  return 'Next review target · '+new Date(entry.due).toLocaleString(undefined,{month:'short',day:'numeric',hour:'numeric',minute:'2-digit'});
}
function learning() {
  if (!deck) return begin('practice');
  const summary=learningSummary(deck,historyData());
  const accuracy=summary.attempts ? Math.round(summary.right*100/summary.attempts)+'%' : '—';
  render('learning',`<div class="panel study">${back}
    <h1>My learning</h1>
    <p>All time · ${contextName}</p>
    <section class="surface stats">
      ${stat('book','blue',summary.phrases.length+'/'+deck.length,'Phrases')}
      ${stat('layers','gold',summary.words.length,'Words seen')}
      ${stat('check','green',accuracy,'Accuracy')}
    </section>
    ${!summary.attempts?`<div class="surface"><h2>Your first phrase awaits.</h2>
      <p>Answer a question in practice or a challenge to start tracking. Earlier versions only saved daily totals.</p>
      <button class="primary" data-action="practice">Start practice</button></div>`:`
    <div class="switch" role="group" aria-label="View history">
      <button type="button" aria-pressed="true" data-view="phrases">Phrases</button>
      <button type="button" aria-pressed="false" data-view="words">Words</button>
    </div>
    <input id="find" type="search" aria-label="Search Russian or English" placeholder="Search Russian or English">
    <div class="between"><small id="count" aria-live="polite"></small>
      <label class="filter"><input type="checkbox" id="misses"> Missed before</label></div>
    <small id="explain"></small><div class="surface" id="entries"></div>
    <small>Missed phrases come back sooner. As you remember them over time, reviews get further apart. Practice and challenges share your progress here.</small>`}
    </div>`);
  if (!summary.attempts) return;
  let view='phrases';
  const find=main.querySelector('#find');
  const misses=main.querySelector('#misses');
  const entries=main.querySelector('#entries');
  const buttons=main.querySelectorAll('[data-view]');
  function list() {
    const search=plain(find.value.trim()).replaceAll('ё','е');
    const filtered=summary[view].filter(item=>
      (!misses.checked || item.attempts>item.right) &&
      plain(item.ru+' '+item.en).replaceAll('ё','е').includes(search));
    main.querySelector('#count').textContent=filtered.length+' of '+summary[view].length+' '+view;
    main.querySelector('#explain').textContent=view==='words'
      ?'Each attempt counts one answered phrase containing this word. Scores are for the whole phrase.'
      :'Most recent first. Tap a phrase to see the explanation and practice it again.';
    entries.innerHTML=filtered.map(entry=>`<details>
      <summary><span class="entry"><b lang="ru">${entry.ru}</b><small>${entry.en}</small>
      <span class="record">${attemptLine(entry)}</span></span>${icon('next')}</summary>
      <small>Last practiced ${new Date(entry.last).toLocaleString()} · ${entry.lastRight?'Correct':'Missed'}</small>
      ${view==='phrases'?`<small>${reviewHint(entry)}</small>`:''}
      ${entry.items.map(q=>`<div class="example">
        ${view==='words'?`<b lang="ru">${q.ru}</b> · ${q.options[0]}`:''}
        <p>${q.note}</p>
        <button class="secondary" data-review="${q.id}">Practice this phrase ${icon('arrow')}</button>
      </div>`).join('')}
      </details>`).join('') || '<p>No matching entries.</p>';
  }
  entries.onclick=e=>{
    const id=e.target.closest('[data-review]')?.dataset.review;
    if (!id) return;
    round=start('practice',{...state.config,goal:1},[deck.find(q=>q.id===id)],historyData());
    ask();
  };
  buttons.forEach(button=>button.onclick=()=>{
    view=button.dataset.view;
    buttons.forEach(option=>option.setAttribute('aria-pressed',String(option===button)));
    list();
  });
  find.oninput=list;
  misses.onchange=list;
  list();
}

function home(saved=false) {
  const {goal,minutes} = state.config;
  const valid = passLink(state.expiry);
  render('home',`${saved?'<p role="status" class="saved">Settings saved · '+contextName+'</p>':''}<section class="hero">
    <div class="scene"></div>
    <div class="label">${icon('lock')} Scroll challenge</div>
    <h1>Nyet. <span>Russian first.</span></h1>
    <p>${goal} correct ${goal===1?'answer':'answers'} for ${minutes} ${minutes===1?'minute':'minutes'} of scrolling.</p>
    <img class="bear" src="bear.svg" alt="A grumpy bear in a red hat with arms folded">
    <button class="primary" data-action="challenge">Start challenge ${icon('arrow')}</button>
    </section>
    ${valid?'<button class="secondary" data-action="retry">Open Unlock again →</button>':''}
    <div class="between today"><h2>Today’s progress</h2><button class="secondary" data-action="learning">My learning ${icon("next")}</button></div>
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
    render('error',`<div class="panel">${back}<p>The questions didn’t load. Reconnect and try again.</p><button class="primary" data-action="reload">Reload</button><a class="repair" href="./repair.html">Repair offline files</a></div>`);
    return;
  }
  round=start(mode,state.config,deck,historyData());
  ask();
}
function ask() {
  const q=round.question;
  const practice=round.mode==='practice';
  const options=shuffle(q.options);
  const canUnlock=!practice && round.score+1===round.goal;
  const tag=canUnlock?'a':'button';
  render('quiz',`<div class="panel">
    ${back}
    <div class="between"><b>${practice?'Free practice':'Scroll challenge'}</b><b id="score"></b></div>
    <div class="progress"><div></div></div>
    <small>${practice?'Practice only · No scrolling time earned':'Earn '+round.minutes+' min · A wrong answer won’t reset your score'}</small>
    <section class="surface prompt"><span class="reason">${round.items.length===1?'Your pick':round.reason}</span><small>What does this mean?</small><h1 lang="ru">${q.ru}</h1></section>
    ${options.map((opt,i)=>`<${tag} ${canUnlock?'href="#result" role="button"':''} class="answer" data-option="${i}"><span>${'ABCD'[i]}</span>${opt}</${tag}>`).join('')}
    <div id="result" aria-live="polite"></div></div>`);
  progress();
  main.querySelectorAll('.answer').forEach(button => {
    button.onclick=event=>respond(event, options[button.dataset.option],options);
    if (canUnlock) button.onkeydown=event=>{
      if (event.key===' ') { event.preventDefault(); button.click(); }
    };
  });
}
function progress() {
  main.querySelector('#score').textContent=round.score+' / '+round.goal+' correct';
  main.querySelector('.progress div').style.width=100*round.score/round.goal+'%';
}
function respond(event,choice,options) {
  if (!answer(round,choice,Date.now())) {
    event.preventDefault();
    return;
  }
  if (!round.expiry) event.preventDefault();
  if (round.correct) state.correct++;
  if (round.expiry) {
    state.expiry=round.expiry;
    state.wins++;
    state.minutes+=round.minutes;
  }
  save();
  const q=round.question;
  const stats=track(q,round.correct);
  if (round.expiry) {
    // Let the user's actual tap follow the link. Keep it attached until
    // WebKit performs the default navigation, then show the manual fallback.
    const expiry=round.expiry;
    const url=passLink(expiry);
    if (url) event.currentTarget.href=url;
    else event.preventDefault();
    setTimeout(()=>{
      if (page==='quiz' && round.expiry===expiry) finish(expiry,q,stats);
    },0);
    return;
  }
  progress();
  main.querySelectorAll('.answer').forEach((button,i)=>{
    button.disabled=true;
    button.removeAttribute('href');
    button.setAttribute('aria-disabled','true');
    if (options[i]===q.options[0]) button.classList.add('good');
    else if (options[i]===choice) button.classList.add('bad');
  });
  const result=main.querySelector('#result');
  result.innerHTML=`<div class="feedback ${round.correct?'good':'bad'}">
    <img src="icon-180.png" alt=""><b>${round.correct?'The bear approves.':'Not quite. '+q.options[0]}</b>
    <p>${q.note}</p><small class="record">${attemptLine(stats)}</small></div>
    <button class="primary" data-action="next">${round.score===round.goal?'Finish practice':'Continue'} ${icon('arrow')}</button>`;
  result.querySelector('button').focus({preventScroll:true});
  result.scrollIntoView({block:'nearest'});
}
function passLink(expiry) {
  return handoff(expiry,Date.now(),state.shortName);
}
function shortcutPicker(label) {
  return `<details class="shortcut-picker"><summary>${label}</summary>
    <p>If iOS can’t find Unlock, press and hold the green Unlock tile in Shortcuts. Tap <b>Rename</b>, enter <b>NyetPass</b> with no spaces, then select that name here. Keep Gate unchanged.</p>
    <div class="switch" role="group" aria-label="Unlock shortcut name">
      <button data-name="full">${unlockName(false)}</button>
      <button data-name="short">${unlockName(true)}</button>
    </div>
    <small role="status"></small>
    <a class="secondary" id="check-name">Test name in Shortcuts ${icon('arrow')}</a>
    <small>This should open the green shortcut’s editor. It won’t run the shortcut or change your pass.</small>
  </details>`;
}
function bindShortcutPicker(expiry) {
  const picker=main.querySelector('.shortcut-picker');
  const buttons=picker.querySelectorAll('[data-name]');
  const check=picker.querySelector('#check-name');
  function sync() {
    const name=unlockName(state.shortName);
    for (const button of buttons) {
      button.setAttribute('aria-pressed',String(button.textContent===name));
    }
    check.href='shortcuts://open-shortcut?name='+encodeURIComponent(name);
    picker.querySelector('[role=status]').textContent='Using '+name+' on this device.';
  }
  for (const button of buttons) button.onclick=()=>{
    state.shortName=button.dataset.name==='short';
    save();
    sync();
    const retry=main.querySelector('#open-unlock');
    if (retry) {
      const url=passLink(expiry);
      if (url) retry.href=url;
      else finish(expiry);
    }
  };
  sync();
}
function finish(expiry, question, stats) {
  const url=passLink(expiry);
  const time=new Date(expiry).toLocaleTimeString();
  render('finish',`<div class="panel">${back}<section class="surface center">
    <img src="icon-180.png" alt=""><h1>${url?'Time earned!':'Time expired'}</h1>
    ${url?`<p>${question?'<b>'+round.score+' / '+round.goal+' correct · '+round.minutes+' min earned</b><br>':''}Pass ends at <b>${time}</b></p>
    <a class="primary" id="open-unlock" href="${url}">Open Unlock ${icon('arrow')}</a>
    <p>Unlock saves your pass and opens Instagram. If Shortcuts didn’t open, tap <b>Open Unlock</b>.</p>
    ${shortcutPicker("Shortcut not found?")}
    ${question?`<div class="feedback good"><b>The bear approves.</b>
      <p><span lang="ru">${question.ru}</span> · ${question.options[0]}</p><p>${question.note}</p><small class="record">${attemptLine(stats)}</small></div>`:''}
    <small>Retrying won’t extend your time.</small>`:
    `<p>Another round? The bear is waiting.</p><button class="primary" data-action="challenge">Start challenge</button>${shortcutPicker("Shortcut not found?")}`}
    <button class="secondary" data-action="guide">Shortcuts setup</button>
    </section></div>`);
  const link=main.querySelector('#open-unlock');
  bindShortcutPicker(expiry);
  if (link) link.onclick=e=>{
    const target=passLink(expiry);
    if (target) link.href=target;
    else {e.preventDefault();finish(expiry);}
  };
}
function next() {
  if (round.score===round.goal) {
    render('practiceDone',`<div class="panel">${back}<div class="surface center"><h1>Молоде́ц!</h1>
      <p>${round.score} correct in ${round.tries} attempts. Practice doesn’t earn scrolling time.</p>
      <button class="primary" data-action="challenge">Start unlock challenge</button><button class="secondary" data-action="practice">Practice again</button><br><button class="secondary" data-action="learning">My learning</button></div></div>`);
    return;
  }
  advance(round,historyData());
  ask();
}
function preferences(config=state.config) {
  render('settings',`<div class="panel">${back}<h1>Settings</h1>
    <p><b>${contextName}</b> · <span id="offline">Offline cache unconfirmed</span></p>
    <small>Build ${build} · ${standalone?'Settings stay on this iPhone.':'Open the bear icon for your installed app settings.'}</small>
    <form class="surface">
    <label class="line">Correct answers per round<input required type="number" inputmode="numeric" min="1" max="20" value="${config.goal}" name="goal"></label>
    <label class="line">Minutes per unlock<input required type="number" inputmode="numeric" min="1" max="60" value="${config.minutes}" name="minutes"></label>
    <small>1–20 answers · 1–60 minutes. Changes apply to the next round.</small>
    <button class="primary">Save settings</button></form>
    ${shortcutPicker("Unlock shortcut")}
    <details><summary>Copy settings to another device</summary>
    <small>This optional link includes only the two numbers above.</small>
    <button class="secondary" id="copy">Copy settings link</button>
    <small id="copied" role="status">Open this link in another browser to review and save these two values there. Your progress stays here.</small></details>
    <button class="secondary" data-action="guide">Shortcuts setup →</button>
    <div><button class="secondary" id="check-update">Check for updates</button>
    <small role="status" id="update-status"></small></div>
    <a class="repair" href="./repair.html">Repair offline files</a></div>`);
  bindShortcutPicker();
  main.querySelector('#check-update').onclick=()=>checkUpdate(true);
  checkCache();
  const form=main.querySelector('form');
  const selection=()=>settings({goal:form.elements.goal.valueAsNumber,minutes:form.elements.minutes.valueAsNumber});
  form.onsubmit=e=>{
    e.preventDefault();
    state.config=selection();
    home(save());
  };
  main.querySelector('#copy').onclick=async()=>{
    if (!form.reportValidity()) return;
    const {goal,minutes}=selection();
    const link=new URL('settings.html#settings='+goal+','+minutes, location.href).href;
    const status=main.querySelector('#copied');
    try {
      await navigator.clipboard.writeText(link);
      status.textContent='Copied. Open on the other device, then tap Save settings.';
    } catch {
      status.textContent=link;
    }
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
const actions={home,guide,learning,next,challenge:()=>begin('challenge'),practice:()=>begin('practice'),
  retry:()=>finish(state.expiry),reload:()=>location.reload()};
main.addEventListener('click',e=>{
  const action=e.target.closest('[data-action]')?.dataset.action;
  if (action) actions[action]();
});
document.querySelector('#brand').onclick=()=>home();
document.querySelector('#settings').innerHTML=icon('gear');
document.querySelector('#settings').onclick=()=>preferences();
state=read();
document.addEventListener('visibilitychange',()=>{
  if (document.hidden) return;
  state=read();
  if (page==='home') home();
  if (page==='finish' && (!passLink(state.expiry) || state.expiry!==round?.expiry)) {
    finish(state.expiry);
  }
});
window.addEventListener('storage',e=>{
  if (e.key===key) { state=read(); if (page==='home') home(); }
});
// A resumed Home Screen app can stay open across many deployments. Check
// on foreground and offer a reload instead of interrupting an active round.
let lastCheck=0;
function offerUpdate() {
  const banner=document.querySelector('#update');
  banner.hidden=false;
  banner.querySelector('button').onclick=()=>location.reload();
}
async function checkUpdate(manual=false) {
  const status=manual && document.querySelector('#update-status');
  if (status) status.textContent='Checking…';
  if (!('serviceWorker' in navigator)) {
    if (status) status.textContent='Reopen online to update.';
    return;
  }
  lastCheck=Date.now();
  try {
    const reg=await navigator.serviceWorker.getRegistration();
    if (!reg) throw new Error('No registration');
    if (!reg.installing) await reg.update();
    const worker=reg.installing || reg.waiting;
    if (worker) {
      await new Promise((resolve,reject)=>{
        const check=()=>{
          if (worker.state==='activated') resolve();
          if (worker.state==='redundant') reject(new Error('Update unavailable'));
        };
        worker.addEventListener('statechange',check);
        check();
      });
    }
    reg.active?.postMessage({type:'check-build',build});
    if (status) status.textContent='Update check complete.';
  } catch {
    if (status) status.textContent='Couldn’t check for updates. Try again online.';
  }
}
function checkCache() {
  navigator.serviceWorker?.ready.then(reg=>reg.active?.postMessage({type:'check-cache'}));
}
if ('serviceWorker' in navigator) {
  navigator.serviceWorker.addEventListener('message',event=>{
    if (event.data?.type==='cache-status') {
      const status=document.querySelector('#offline');
      if (status) status.textContent=event.data.ready?'Ready offline':'Offline files incomplete';
    }
    if (event.data?.type==='update-ready') offerUpdate();
  });
  navigator.serviceWorker.addEventListener('controllerchange',()=>{
    navigator.serviceWorker.controller?.postMessage({type:'check-build',build});
  });
  checkCache();
  window.addEventListener('online',checkCache);
  navigator.serviceWorker.register('./sw.js',{updateViaCache:'none'}).then(reg=>{
    reg.active?.postMessage({type:'check-build',build});
  }).catch(()=>{
    document.querySelector('#warning').textContent='Offline setup failed. Reconnect and reload.';
  });
  document.addEventListener('visibilitychange',()=>{
    if (!document.hidden && Date.now()-lastCheck>60000) checkUpdate();
  });
}
try {
  const response=await fetch('./questions.json?build=11');
  if (response.ok) deck=await response.json();
} catch { /* The guide and settings remain available. */ }
function openPreset() {
  // Legacy Settings shortcut links may still be opened manually. Consume
  // only bounded numbers, never executable URLs or saved quiz results.
  const apply=/^#apply=([1-9]|1[0-9]|20)-([1-9]|[1-5][0-9]|60)$/.exec(location.hash);
  if (apply) {
    history.replaceState(null,'',location.pathname+location.search);
    state.config={goal:Number(apply[1]),minutes:Number(apply[2])};
    home(save());
    return true;
  }
  const match=/^#settings=([1-9]\d?),([1-9]\d?)$/.exec(location.hash);
  if (!match || +match[1]>20 || +match[2]>60) return false;
  history.replaceState(null,'',location.pathname+location.search);
  preferences({goal:+match[1],minutes:+match[2]});
  return true;
}
window.addEventListener('hashchange',openPreset);
if (!page && !openPreset()) home();
