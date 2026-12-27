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

def check(browser):
    context = browser.new_context(viewport={'width':390,'height':844}, has_touch=True, is_mobile=True)
    page = context.new_page()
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
        assert page.locator('.answer:enabled').count()==0
        assert page.locator('.feedback p').inner_text()
        fits()
        tap('[data-action=next]')
    response = page.goto(url)
    assert response.ok, response.status
    page.wait_for_selector('.hero')
    for w in [320,375,390,430,680,768,1024,1440,390]:
        page.set_viewport_size({'width':w,'height':844})
        fits()
    tap('#settings')
    page.wait_for_function("document.querySelector('#offline')?.textContent === 'Ready offline'")
    tap('[data-action=guide]')
    fits()
    tap('input[type=checkbox] >> nth=0')
    tap('#brand')
    tap('[data-action=challenge]')
    play(False)
    assert state()['correct']==0 and not state()['expiry']
    for i in range(3):
        assert page.locator('a[href^="shortcuts:"]').count()==0
        play(True)
    href=page.locator('a.primary').get_attribute('href')
    query=parse_qs(urlsplit(href).query)
    assert query['name']==['NyetScroll Unlock'] and query['input']==['text']
    assert page.evaluate('iso => Math.abs(Date.parse(iso)-Date.now()-300000)<10000',query['text'][0])
    assert state()['wins']==1 and state()['minutes']==5
    tap('#brand')
    tap('[data-action=retry]')
    assert href==page.locator('a.primary').get_attribute('href')
    tap('#settings')
    for field in ['goal','minutes']:
        page.locator('[name='+field+']').fill('1')
    tap('form button')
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
    tap('[data-action=practice]')
    play(True)
    page.wait_for_selector('[data-action=practice]')
    assert state()['wins']==1 and state()['correct']==4
    tap('#brand')
    tap('[data-action=challenge]')
    play(True)
    assert state()['wins']==2 and state()['minutes']==6
    assert page.locator('a.primary').is_visible()
    page.evaluate("Date.now = () => JSON.parse(localStorage.getItem('nyetscroll.v1')).expiry")
    tap('a.primary')
    assert page.locator('h1').inner_text()=='Time expired'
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
