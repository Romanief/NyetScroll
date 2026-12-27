# NyetScroll shortcuts

The two .cherri files are source code. The *_unsigned.shortcut files are compiled Apple workflows for inspection and automated tests. iOS requires signed copies to install.

## Build on an iPhone

Open a prefilled Cherri Playground link below in Safari. The link sends only the action definitions to the external compiler. Use the compile button (play triangle), tap Export, then Sign Shortcut and Download Shortcut. In Files → Downloads, open the downloaded file and tap Add Shortcut. Repeat for the second link. Signatures are supplied through HubSign and depend on service availability. Inspect actions before adding.

- [Build NyetScroll Unlock](https://playground.cherrilang.org/?code=%23include%20%27actions%2Fdocuments%27%0A%23include%20%27actions%2Fcalendar%27%0A%23include%20%27actions%2Ftext%27%0A%23include%20%27actions%2Fweb%27%0A%23define%20name%20NyetScroll%20Unlock%0A%23define%20color%20green%0A%23define%20glyph%20unlockButton%0A%23define%20inputs%20text%0A%23define%20version%2017%0A%0A%40input%20%3D%20getText%28ShortcutInput%29%0A%40stamp%20%3D%20matchText%28%27%5E%5B0-9%5D%7B4%7D-%5B0-9%5D%7B2%7D-%5B0-9%5D%7B2%7DT%5B0-9%5D%7B2%7D%3A%5B0-9%5D%7B2%7D%3A%5B0-9%5D%7B2%7DZ%24%27%2C%20%40input%29%0Aif%20%40stamp%20%7B%0A%20%20%20%20%40expiry%20%3D%20date%28%22%7B%40stamp%7D%22%29%0A%20%20%20%20%40now%20%3D%20currentDate%28%29%0A%20%20%20%20%40limit%20%3D%20adjustDate%28%40now%2C%20%22Add%22%2C%20qty%2861%2C%20%22min%22%29%29%0A%20%20%20%20if%20%40expiry%20%3E%20%40now%20%7B%0A%20%20%20%20%20%20%20%20if%20%40expiry%20%3C%20%40limit%20%7B%0A%20%20%20%20%20%20%20%20%20%20%20%20saveFile%28%22until.txt%22%2C%20%40input%2C%20true%29%0A%20%20%20%20%20%20%20%20%20%20%20%20%40local%20%3D%20formatTime%28%40expiry%2C%20%22Medium%22%29%0A%20%20%20%20%20%20%20%20%20%20%20%20show%28%22Pass%20saved%20until%20%7B%40local%7D.%20Reopen%20your%20app.%22%29%0A%20%20%20%20%20%20%20%20%20%20%20%20stop%28%29%0A%20%20%20%20%20%20%20%20%7D%0A%20%20%20%20%7D%0A%7D%0Ashow%28%22No%20valid%20pass.%20Finish%20a%20NyetScroll%20challenge%20and%20tap%20Run%20NyetScroll%20Unlock.%22%29%0A)
- [Build NyetScroll Gate](https://playground.cherrilang.org/?code=%23include%20%27actions%2Fdocuments%27%0A%23include%20%27actions%2Fcalendar%27%0A%23include%20%27actions%2Ftext%27%0A%23include%20%27actions%2Fweb%27%0A%23define%20name%20NyetScroll%20Gate%0A%23define%20color%20red%0A%23define%20glyph%20lock%0A%23define%20version%2017%0A%0A%40passFile%20%3D%20getFile%28%22until.txt%22%2C%20nil%2C%20false%29%0Aif%20%40passFile%20%7B%0A%20%20%20%20%40input%20%3D%20getText%28%40passFile%29%0A%20%20%20%20%40stamp%20%3D%20matchText%28%27%5E%5B0-9%5D%7B4%7D-%5B0-9%5D%7B2%7D-%5B0-9%5D%7B2%7DT%5B0-9%5D%7B2%7D%3A%5B0-9%5D%7B2%7D%3A%5B0-9%5D%7B2%7DZ%24%27%2C%20%40input%29%0A%20%20%20%20if%20%40stamp%20%7B%0A%20%20%20%20%20%20%20%20%40expiry%20%3D%20date%28%22%7B%40stamp%7D%22%29%0A%20%20%20%20%20%20%20%20%40now%20%3D%20currentDate%28%29%0A%20%20%20%20%20%20%20%20%40limit%20%3D%20adjustDate%28%40now%2C%20%22Add%22%2C%20qty%2861%2C%20%22min%22%29%29%0A%20%20%20%20%20%20%20%20if%20%40expiry%20%3E%20%40now%20%7B%0A%20%20%20%20%20%20%20%20%20%20%20%20if%20%40expiry%20%3C%20%40limit%20%7B%0A%20%20%20%20%20%20%20%20%20%20%20%20%20%20%20%20stop%28%29%0A%20%20%20%20%20%20%20%20%20%20%20%20%7D%0A%20%20%20%20%20%20%20%20%7D%0A%20%20%20%20%7D%0A%7D%0AopenURL%28%22https%3A%2F%2Fromanief.github.io%2FNyetScroll%2F%22%29%0A)

## Connect the shortcuts

1. Keep the exact names **NyetScroll Unlock** and **NyetScroll Gate**. If you built the manual versions, rename them first so iOS doesn't append a number to the new ones.
2. In Files → On My iPhone create a **NyetScroll** folder. On each shortcut tap ••• and select this folder in **Save File** (Unlock) and **Get File from Folder** (Gate). These folder choices are device-specific. Keep the subpath **until.txt** in both. The default Shortcuts folder can be in iCloud Drive, so change it before testing.
3. Open [NyetScroll](https://romanief.github.io/NyetScroll/) in Safari. Set one question and one minute. Complete the challenge and tap **Claim scrolling time → Run NyetScroll Unlock**. Allow access. Check that the time on the confirmation matches the app. Do not run Unlock directly without input.
4. Run Gate manually before expiry. It should stop quietly. Run it again after expiry. It should open NyetScroll in the default browser. Allow permissions. If the time differs, check the Date action and the content of until.txt before connecting automations.
5. In Shortcuts → Automation → + → App → Choose, select Instagram and/or TikTok. Select **Is Opened** only → Run Immediately → Next → NyetScroll Gate. If needed use New Blank Automation → Run Shortcut → NyetScroll Gate. Save. Exclude browsers, Files, Shortcuts and NyetScroll to avoid loops.
6. Repeat the test from Instagram. After claiming a pass, switch back yourself. The check runs on opening, so remaining in Instagram past expiry does not trigger a redirect. Restore 3 and 5 when satisfied.

The last action in Gate opens the public Pages URL, which can use separate storage from the Home Screen app. To stay in standalone mode, replace that final Open URLs action with Open App → NyetScroll if available, or Go to Home Screen and tap the bear yourself. Nothing else requires a network connection once the app is cached and the local folder is chosen.

## Local development

Compile with Cherri v3.0.0 from this directory. Use the default random UUIDs for nested If actions.

~~~sh
cherri Unlock.cherri --skip-sign
cherri Gate.cherri --skip-sign
python ../tests/shortcuts.py
~~~

The test interpreter exercises the compiled branches with the actual JavaScript handoff. It models ISO date parsing, file storage and URL opening. Only iOS can verify these actions, folder authorization and personal automations. The workflows reject missing or incorrectly formatted passes, compare UTC expiry against the device clock and reject dates 61 minutes or more ahead. An ISO-shaped but impossible calendar date may cause a Shortcuts error. Delete a corrupt until.txt and earn a new pass.
