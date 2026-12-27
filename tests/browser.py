"""Run against localhost or provide a deployed URL as the first argument."""
import json
import os
import sys
import threading
from functools import partial
from http.server import ThreadingHTTPServer, SimpleHTTPRequestHandler
from pathlib import Path
from urllib.parse import parse_qs, urlsplit
from playwright.sync_api import sync_playwright

def local_server():
    root = Path(__file__).parents[1]/'docs'
    server = ThreadingHTTPServer(('127.0.0.1',0),partial(SimpleHTTPRequestHandler,directory=str(root)))
    threading.Thread(target=server.serve_forever,daemon=True).start()
    return server
questions = json.loads((Path(__file__).parents[1]/'docs/questions.json').read_text())
answers = {q['ru']:q['options'][0] for q in questions}

def intercept_shortcuts(page):
    # Capture navigation after application handlers, just before the OS handoff.
    page.add_init_script("""window.unlocks=[];
        document.addEventListener('click', event=>{
          const link=event.target.closest('a[href^="shortcuts://"]');
          if (!link || event.defaultPrevented) return;
          event.preventDefault();
          window.unlocks.push({url:link.href, active:navigator.userActivation?.isActive ?? true, trusted:event.isTrusted});
        });""")

def check(browser):
    context = browser.new_context(viewport={'width':390,'height':844}, has_touch=True, is_mobile=True)
    page = context.new_page()
    intercept_shortcuts(page)
    page.set_default_timeout(8000)
    errors = []
    page.on('pageerror', lambda e: errors.append(str(e)))
    def tap(selector):
        page.locator(selector).tap()
    def state():
        return page.evaluate("JSON.parse(localStorage.getItem('nyetscroll.v1'))")
    def fits():
        assert page.evaluate('document.documentElement.scrollWidth <= innerWidth')
    def play(right):
        prompt = page.locator('.prompt h1').inner_text()
        buttons = page.locator('.answer')
        for i in range(4):
            if (answers[prompt] in buttons.nth(i).inner_text()) == right:
                buttons.nth(i).tap()
                break
        page.wait_for_selector('.feedback')
        assert page.locator('.answer:enabled, .answer[href]').count()==0
        assert page.locator('.feedback p').last.inner_text()
        fits()
        if page.locator('[data-action=next]').count():
            assert not page.locator('a[href^="shortcuts:"]').count()
            tap('[data-action=next]')
        else:
            link=page.get_by_role('link', name='Open Unlock')
            assert link.is_visible()
            assert link.evaluate('el => el.getBoundingClientRect().bottom <= innerHeight')
    response = page.goto(url)
    assert response.ok, response.status
    page.wait_for_selector('.hero')
    for w in [320,375,390,430,680,768,1024,1440,390]:
        page.set_viewport_size({'width':w,'height':844})
        fits()
    tap('[data-action=learning]')
    assert 'Your first phrase' in page.locator('main').inner_text()
    tap('#brand')
    tap('#settings')
    page.wait_for_function("document.querySelector('#offline')?.textContent === 'Ready offline'")
    assert 'Build 10' in page.locator('main').inner_text()
    tap('#check-update')
    page.wait_for_function("document.querySelector('#update-status').textContent === 'Update check complete.'")
    assert not page.locator('#update').is_visible()
    tap('[data-action=guide]')
    fits()
    tap('input[type=checkbox] >> nth=0')
    tap('#brand')
    tap('[data-action=challenge]')
    play(False)
    assert page.evaluate('unlocks.length')==0
    assert state()['correct']==0 and not state()['expiry']
    for i in range(3):
        assert page.locator('a[href^="shortcuts:"]').count()==0
        play(True)
        assert page.evaluate('unlocks.length')==int(i==2)
    href=page.locator('a.primary').get_attribute('href')
    assert page.evaluate('unlocks')==[dict(url=href,active=True,trusted=True)]
    page.evaluate("document.dispatchEvent(new Event('visibilitychange'))")
    assert page.evaluate('unlocks.length')==1
    assert page.locator('.feedback').is_visible()
    query=parse_qs(urlsplit(href).query)
    assert query['name']==['NyetScroll Unlock'] and query['input']==['text']
    assert page.evaluate('iso => Math.abs(Date.parse(iso)-Date.now()-300000)<10000',query['text'][0])
    assert state()['wins']==1 and state()['minutes']==5
    tap('#brand')
    tap('[data-action=retry]')
    assert href==page.locator('a.primary').get_attribute('href')
    assert page.evaluate('unlocks.length')==1
    tap('a.primary')
    assert page.evaluate('unlocks')==[dict(url=href,active=True,trusted=True)]*2
    tap('#settings')
    for field in ['goal','minutes']:
        page.locator('[name='+field+']').fill('1')
    page.evaluate("Object.defineProperty(navigator,'clipboard',{value:{writeText:async text=>{window.copied=text}}})")
    page.get_by_text('Copy settings to another device').tap()
    tap('#copy')
    preset=page.evaluate('window.copied')
    assert preset==url+'settings.html#settings=1,1'
    tap('form button')
    assert '1 correct answer for 1 minute' in page.locator('.hero p').inner_text()
    # Gate can have isolated browser storage on iOS. Test a new browser profile.
    second=browser.new_context(viewport={'width':320,'height':568},has_touch=True,is_mobile=True)
    gate=second.new_page()
    intercept_shortcuts(gate)
    gate.set_default_timeout(12000)
    gate.goto(preset,wait_until='commit')
    gate.wait_for_selector('form')
    assert gate.locator('[name=goal]').input_value()=='1'
    assert gate.locator('[name=minutes]').input_value()=='1'
    assert gate.evaluate("localStorage.getItem('nyetscroll.v1')") is None
    gate.locator('form button').tap()
    gate.goto(url)
    gate.locator('[data-action=challenge]').tap()
    assert gate.locator('#score').inner_text()=='0 / 1 correct'
    final_answer=answers[gate.locator('.prompt h1').inner_text()]
    gate.locator('.answer').filter(has_not_text=final_answer).first.tap()
    assert gate.evaluate('unlocks.length')==0
    assert gate.locator('.answer[href]').count()==0
    gate.locator('[data-action=next]').tap()
    gate.locator('.answer').filter(has_text=answers[gate.locator('.prompt h1').inner_text()]).tap()
    unlock=gate.get_by_role('link',name='Open Unlock')
    unlock.wait_for()
    assert 'opens Instagram' in gate.locator('main').inner_text()
    assert gate.evaluate('unlocks')==[dict(url=unlock.get_attribute('href'),active=True,trusted=True)]
    assert unlock.evaluate('el => getComputedStyle(el).backgroundColor') in ('rgb(195, 70, 47)','rgb(185, 61, 38)')
    assert unlock.evaluate('el => getComputedStyle(el).color')=='rgb(255, 255, 255)'
    assert unlock.evaluate('el => el.getBoundingClientRect().bottom <= innerHeight')
    if os.getenv('NYET_CAPTURE'):
        gate.set_viewport_size({'width':390,'height':844})
        gate.screenshot(path=os.path.join(os.environ['NYET_CAPTURE'],engine+'-unlock.png'),full_page=True)
    stamp=parse_qs(urlsplit(unlock.get_attribute('href')).query)['text'][0]
    assert gate.evaluate('iso=>Math.abs(Date.parse(iso)-Date.now()-60000)<5000',stamp)
    # A renamed shortcut must work from both the existing pass and the next answer.
    gate.locator('.shortcut-picker summary').tap()
    assert gate.locator('#check-name').get_attribute('href')=='shortcuts://open-shortcut?name=NyetScroll%20Unlock'
    gate.locator('[data-name=short]').tap()
    assert gate.evaluate('document.documentElement.scrollWidth <= innerWidth')
    assert gate.evaluate('unlocks.length')==1
    short_href=unlock.get_attribute('href')
    assert short_href==gate.evaluate('unlocks[0].url').replace('NyetScroll%20Unlock','NyetPass')
    gate.locator('#check-name').tap()
    assert gate.evaluate('unlocks[1]')==dict(url='shortcuts://open-shortcut?name=NyetPass',active=True,trusted=True)
    unlock.tap()
    assert gate.evaluate('unlocks[2].url')==short_href
    gate.reload()
    gate.locator('#settings').tap()
    gate.locator('.shortcut-picker summary').tap()
    assert gate.locator('[data-name=short]').get_attribute('aria-pressed')=='true'
    gate.locator('[data-name=full]').tap()
    assert gate.locator('#check-name').get_attribute('href').endswith('=NyetScroll%20Unlock')
    gate.locator('[data-name=short]').tap()
    gate.locator('form button').tap()
    assert gate.evaluate("JSON.parse(localStorage.getItem('nyetscroll.v1')).wins")==1
    # Old installations enabled a Safari relay. Saving now stays in the app.
    installed=browser.new_context(viewport={'width':390,'height':844},is_mobile=True,has_touch=True)
    installed.add_init_script("Object.defineProperty(navigator,'standalone',{value:true})")
    app=installed.new_page()
    app.goto(url)
    app.evaluate('''localStorage.setItem('nyetscroll.v1', JSON.stringify({
        config:{goal:1,minutes:1},sendToGate:true
    }))''')
    app.reload()
    app.locator('#settings').tap()
    assert app.locator('[name=relay]').count()==0
    assert app.locator('[name=goal]').input_value()=='1'
    app.locator('[name=goal]').fill('2')
    app.locator('[name=minutes]').fill('7')
    app.locator('form button').tap()
    assert 'Home Screen app' in app.locator('.saved').inner_text()
    assert app.url==url and len(installed.pages)==1
    assert app.evaluate("JSON.parse(localStorage.getItem('nyetscroll.v1')).sendToGate===undefined")
    app.reload()
    assert '2 correct answers for 7 minutes' in app.locator('.hero p').inner_text()
    # Four old-style entries. The first phrase was missed and three different
    # phrases have since been answered, so a one-question round should retry it.
    app.evaluate('''items=>{
        const history={};
        items.forEach((q,i)=>history[q.id]={attempts:1,right:+(i>0),last:Date.now()-4000+i,lastRight:i>0});
        localStorage.setItem('nyetscroll.answers.v1',JSON.stringify(history));
    }''',questions[:4])
    app.locator('#settings').tap()
    app.locator('[name=goal]').fill('1')
    app.locator('form button').tap()
    app.reload()
    app.locator('[data-action=practice]').tap()
    assert app.locator('.reason').inner_text()=='Try again'
    assert app.locator('.prompt h1').inner_text()==questions[0]['ru']
    app.locator('.answer').filter(has_text=questions[0]['options'][0]).tap()
    app.wait_for_selector('.feedback')
    item=app.evaluate("JSON.parse(localStorage.getItem('nyetscroll.answers.v1')).hello")
    assert item['attempts']==2 and item['stage']==1 and item['due']-item['last']==600000
    app.reload()
    app.locator('[data-action=challenge]').tap()
    assert app.locator('.reason').inner_text()=='New phrase'
    assert app.locator('.prompt h1').inner_text() not in [q['ru'] for q in questions[:4]]
    installed.close()
    # Previously issued manual settings links still work.
    gate.goto(url+'settings.html#apply=2-7',wait_until='commit')
    gate.wait_for_selector('.saved')
    assert '#' not in gate.url
    gate.goto(url)
    assert '2 correct answers for 7 minutes' in gate.locator('.hero p').inner_text()
    gate.goto(url+'#apply=0-61')
    assert '2 correct answers for 7 minutes' in gate.locator('.hero p').inner_text()
    assert gate.evaluate("JSON.parse(localStorage.getItem('nyetscroll.v1')).correct")==1
    gate.locator('[data-action=learning]').tap()
    assert gate.locator('#entries summary').count()==2
    gate.locator('#brand').tap()
    gate.locator('[data-action=challenge]').tap()
    for _ in range(2):
        gate.locator('.answer').filter(has_text=answers[gate.locator('.prompt h1').inner_text()]).tap()
        if gate.locator('[data-action=next]').count(): gate.locator('[data-action=next]').tap()
    gate.locator('#open-unlock').wait_for()
    assert gate.evaluate('unlocks[0].url').startswith('shortcuts://run-shortcut?name=NyetPass&input=text&text=')
    second.close()
    assert page.evaluate('!!navigator.serviceWorker.controller')
    # Physically stop the origin. Playwright's WebKit offline emulation
    # can abort navigation before even consulting the service worker.
    if server:
        server.shutdown()
        server.server_close()
    elif engine=='chromium':
        context.set_offline(True)
    page.goto(url+"?offline=1")
    page.wait_for_selector('.hero')
    assert state()['config']==dict(goal=1,minutes=1)
    assert state()['steps'][0] and state()['correct']==3
    tap('[data-action=learning]')
    assert page.locator('#entries summary').count()==4
    tap('#misses')
    assert page.locator('#entries summary').count()==1
    assert '1 missed' in page.locator('.record').inner_text()
    tap('#entries summary')
    missed_id=page.locator('[data-review]').get_attribute('data-review')
    missed_prompt=page.locator('#entries summary b').inner_text()
    tap('[data-review]')
    assert page.locator('.prompt h1').inner_text()==missed_prompt
    play(True)
    tap('[data-action=learning]')
    assert '2 attempts · 1 correct · 1 missed' in page.locator('.record').first.inner_text()
    tap('[data-view=words]')
    assert page.locator('#entries summary').count()>0
    term=page.locator('#entries summary b').first.inner_text()
    page.locator('#find').fill(term.upper().replace('́',''))
    assert page.locator('#entries summary').count()>0
    tap('#entries summary >> nth=0')
    fits()
    page.reload()
    page.wait_for_selector('.hero')
    entry=page.evaluate("id=>JSON.parse(localStorage.getItem('nyetscroll.answers.v1'))[id]",missed_id)
    assert entry['attempts']==2 and entry['right']==1
    tap('[data-action=practice]')
    play(True)
    page.wait_for_selector('[data-action=practice]')
    assert state()['wins']==1 and state()['correct']==5
    assert page.evaluate('unlocks.length')==0
    assert not page.locator('a[href^="shortcuts:"]').count()
    tap('#brand')
    tap('[data-action=challenge]')
    play(True)
    assert state()['wins']==2 and state()['minutes']==6
    assert page.locator('a.primary').is_visible()
    page.evaluate("Date.now = () => JSON.parse(localStorage.getItem('nyetscroll.v1')).expiry")
    tap('a.primary')
    assert page.locator('h1').inner_text()=='Time expired'
    assert page.evaluate('unlocks.length')==1
    assert not errors, errors
    context.close()

with sync_playwright() as pw:
    for engine, executable in [('webkit',os.getenv('WEBKIT_PATH')),('chromium',os.getenv('CHROMIUM_PATH'))]:
        server = local_server() if len(sys.argv)==1 else None
        url = f'http://127.0.0.1:{server.server_port}/' if server else sys.argv[1]
        browser = getattr(pw, engine).launch(executable_path=executable)
        check(browser)
        print(engine, 'passed', url, flush=True)
        browser.close()
