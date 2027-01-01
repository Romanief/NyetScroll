"""Exercise the installed worker at the Pages subpath while the server drops connections."""
from functools import partial
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
import os
from pathlib import Path
import shutil
import subprocess
import tempfile
import threading
from playwright.sync_api import sync_playwright

root = Path(__file__).resolve().parents[1]

class Site(SimpleHTTPRequestHandler):
    def log_message(self, *args):
        pass

    def end_headers(self):
        # Only the service worker should supply cached files during the outage.
        self.send_header('Cache-Control','no-store')
        super().end_headers()

    def do_GET(self):
        if self.server.offline:
            self.close_connection=True
            return
        super().do_GET()

def check(browser, folder):
    docs=folder/'NyetScroll'
    docs.mkdir()
    for path in ('index.html','sw.js','app.js','engine.js','learning.js','style.css','questions.json',
                 'app.webmanifest','bear.svg','landscape.svg','icon-180.png','icon-192.png','icon-512.png','settings.html'):
        (docs/path).write_bytes(subprocess.check_output(['git','show','cacc6b0:docs/'+path],cwd=root))
        # The simulated update must be newer than the cached HTTP Last-Modified.
        os.utime(docs/path,(1609459200,)*2)
    server=ThreadingHTTPServer(('127.0.0.1',0),partial(Site,directory=str(folder)))
    server.offline=False
    threading.Thread(target=server.serve_forever,daemon=True).start()
    url=f'http://127.0.0.1:{server.server_port}/NyetScroll/'
    context=browser.new_context(viewport={'width':375,'height':812},is_mobile=True,has_touch=True)
    context.set_default_timeout(15000)
    page=context.new_page()
    def offline_ready():
        page.locator('#settings').tap()
        page.wait_for_function("document.getElementById('offline')?.textContent==='Ready offline'")
    def remove(file):
        assert page.evaluate("""async path=>{
            const cache=await caches.open((await caches.keys()).find(k=>k.startsWith('nyetscroll-shell-')));
            return cache.delete(new URL(path,location.href),{ignoreSearch:true});
        }""",file)
    def stored():
        return page.evaluate("JSON.stringify([localStorage.getItem('nyetscroll.v1'),localStorage.getItem('nyetscroll.answers.v1')])")
    try:
        page.goto(url)
        offline_ready()
        page.locator('[name=goal]').fill('1')
        page.locator('form button').tap()
        page.locator('[data-action=practice]').tap()
        page.locator('.answer').first.tap()
        page.locator('.feedback').wait_for()
        before=stored()
        assert 'attempts' in before
        # A direct repair link must work even under Build 10 with a missing start page.
        remove('./')
        shutil.copytree(root/'docs',docs,dirs_exist_ok=True)
        page.goto(url+'repair.html')
        page.get_by_role('heading',name='Ready offline').wait_for()
        assert stored()==before
        page.locator('#open').tap()
        offline_ready()
        assert 'Build 11' in page.locator('main').inner_text()
        # No network and one HTML entry missing. The mirror must boot the app.
        server.offline=True
        remove('./')
        page.goto(url+'?test=missing-root')
        page.locator('.hero').wait_for()
        page.locator('#settings').tap()
        page.wait_for_function("document.querySelector('#offline').textContent==='Offline files incomplete'")
        # With the entire cache evicted, a dependency-free page replaces Safari's network error.
        page.evaluate("async()=>{for(const key of await caches.keys()) await caches.delete(key)}")
        response=page.goto(url+'?test=cold')
        assert response.status==503
        page.get_by_role('link',name='Try again').wait_for()
        server.offline=False
        page.get_by_role('link',name='Try again').tap()
        offline_ready()
        assert stored()==before
        # A missing module should never strand the user on the loading screen.
        # Use a fresh document to avoid an in-memory module map.
        page.close()
        page=context.new_page()
        page.goto(url+'repair.html')
        page.get_by_role('heading',name='Ready offline').wait_for()
        server.offline=True
        remove('engine.js')
        page.goto(url+'?test=module')
        page.locator('#startup-help a').wait_for()
        server.offline=False
        page.locator('#startup-help a').tap()
        page.get_by_role('heading',name='Ready offline').wait_for()
        server.offline=True
        page.locator('#open').tap()
        offline_ready()
        assert stored()==before
        page.locator('#brand').tap()
        page.locator('[data-action=challenge]').tap()
        page.locator('.answer').first.wait_for()
    finally:
        server.shutdown()
        server.server_close()

with sync_playwright() as pw:
    for engine in ['webkit','chromium']:
        with tempfile.TemporaryDirectory() as d:
            browser=getattr(pw,engine).launch(executable_path=os.getenv(engine.upper()+'_PATH'))
            check(browser,Path(d))
            browser.close()
            print(engine,'repaired Build 10, survived cache loss, reloaded offline and kept progress',flush=True)
