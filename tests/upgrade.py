"""Reproduce the stale Build 5 screen and upgrade an installed app in place."""
from functools import partial
from http.server import SimpleHTTPRequestHandler,ThreadingHTTPServer
import json
import os
from pathlib import Path
import shutil
import subprocess
import tempfile
import threading
import time
from playwright.sync_api import sync_playwright

root = Path(__file__).resolve().parents[1]
legacy = '0eb0666'
questions = json.loads((root/'docs/questions.json').read_text())
answers = {q['ru']:q['options'][0] for q in questions}

def solve(page):
    page.locator('[data-action=challenge]').tap()
    prompt=page.locator('.prompt h1').inner_text()
    page.locator('.answer').filter(has_text=answers[prompt]).tap()
    page.locator('.feedback').wait_for()

def check(engine, browser, target):
    files=subprocess.check_output(['git','ls-tree','-r','--name-only',legacy,'docs'],cwd=root)
    for name in files.decode().splitlines():
        p=target/name
        p.parent.mkdir(parents=True,exist_ok=True)
        p.write_bytes(subprocess.check_output(['git','show',legacy+':'+name],cwd=root))
        os.utime(p,(time.time()-3600,)*2)
    folder=target/'docs'
    server=ThreadingHTTPServer(('127.0.0.1',0),partial(SimpleHTTPRequestHandler,directory=str(folder)))
    threading.Thread(target=server.serve_forever,daemon=True).start()
    url=f'http://127.0.0.1:{server.server_port}/'
    page=browser.new_page(viewport={'width':390,'height':844},is_mobile=True,has_touch=True)
    page.set_default_timeout(12000)
    page.add_init_script("""Object.defineProperty(navigator,'standalone',{value:true});
        // Let the browser perform default link navigation to a safe test
        // destination. Linux has no Apple Shortcuts protocol handler.
        document.addEventListener('click',event=>{
          const link=event.target.closest('a[href^="shortcuts://"]');
          if (link && event.isTrusted && !event.defaultPrevented) {
            window.destination=link.href;
            link.href='#native-navigation';
          }
        });""")
    page.goto(url)
    page.wait_for_selector('.hero')
    page.evaluate('navigator.serviceWorker.ready.then(()=>true)')
    page.locator('#settings').tap()
    for name in ['goal','minutes']:
        page.locator('[name='+name+']').fill('1')
    page.locator('form button').tap()
    solve(page)
    assert 'Allow NyetScroll Unlock' in page.locator('main').inner_text()
    assert page.locator('a.primary').evaluate('el=>getComputedStyle(el).backgroundColor')=='rgba(0, 0, 0, 0)'
    assert page.url==url
    progress=page.evaluate("localStorage.getItem('nyetscroll.answers.v1')")
    assert progress
    print(engine,'reproduced old screen')
    shutil.copytree(root/'docs',folder,dirs_exist_ok=True)
    # A cold launch first loads Build 5 from the old cache. Its new worker
    # should activate and navigate that client without another user action.
    page.reload(wait_until='commit')
    page.wait_for_selector('#update',state='attached',timeout=20000)
    page.wait_for_selector('.hero')
    assert progress==page.evaluate("localStorage.getItem('nyetscroll.answers.v1')")
    assert '1 correct answer for 1 minute' in page.locator('.hero p').inner_text()
    page.locator('#settings').tap()
    page.locator('#check-update').wait_for(timeout=4000)
    assert 'Build 10' in page.locator('main').inner_text(),page.locator('main').inner_text()
    page.locator('#brand').tap()
    solve(page)
    page.wait_for_url('**/#native-navigation')
    assert page.evaluate('window.destination')==page.locator('a.primary').get_attribute('href')
    background=page.locator('a.primary').evaluate('el=>getComputedStyle(el).backgroundColor')
    assert background in ('rgb(195, 70, 47)','rgb(185, 61, 38)'),background
    print(engine,'upgraded, kept progress and followed trusted link')
    server.shutdown()
    server.server_close()

with sync_playwright() as pw:
    for engine in ['webkit','chromium']:
        with tempfile.TemporaryDirectory() as d:
            browser=getattr(pw,engine).launch(executable_path=os.getenv(engine.upper()+'_PATH'))
            check(engine,browser,Path(d))
            browser.close()
