# NyetScroll shortcuts

Download in Safari, then tap each file in Files → Downloads, review the actions and choose **Add Shortcut**.

- [Download NyetScroll Unlock](https://romanief.github.io/NyetScroll/shortcuts/NyetScroll%20Unlock.shortcut)
- [Download NyetScroll Gate](https://romanief.github.io/NyetScroll/shortcuts/NyetScroll%20Gate.shortcut)

- [Download NyetScroll Settings](https://romanief.github.io/NyetScroll/shortcuts/NyetScroll%20Settings.shortcut)

The signed copies in docs/shortcuts were signed via Cherri Playground and HubSign. All 26 Unlock actions, 27 Gate actions and 11 Settings actions matched the compiled originals after unpacking. Gate and Unlock have been used on iPhone. The Settings handoff still needs physical testing. The files ending in _unsigned.shortcut here are for development only.

## Home Screen settings

Install **NyetScroll Settings** once. Leave the existing Gate and Unlock shortcuts installed. In the Home Screen app open the gear, keep **Also save for Gate** enabled and save your preferences. Allow the shortcut to open the default browser. It passes only the two numbers and requires no folder configuration or automation. Check the browser confirmation. See [settings and history](../README.md#change-settings-from-the-home-screen).

## Connect the shortcuts

1. Keep the exact names **NyetScroll Unlock** and **NyetScroll Gate**. If you built the manual versions, rename them first so iOS doesn't append a number to the new ones.
2. In Files → On My iPhone create a **NyetScroll** folder. On each shortcut tap ••• and select this folder in **Save File** (Unlock) and **Get File from Folder** (Gate). These folder choices are device-specific. Keep the subpath **until.txt** in both. The default Shortcuts folder can be in iCloud Drive, so change it before testing.
3. Open [NyetScroll](https://romanief.github.io/NyetScroll/) in Safari. Set one question and one minute. Complete the challenge and tap **Open Unlock**. Allow access. Check that the time on the confirmation matches the app. Do not run Unlock directly without input.
4. Run Gate manually before expiry. It should stop quietly. Run it again after expiry. It should open NyetScroll in the default browser. Allow permissions. If the time differs, check the Date action and the content of until.txt before connecting automations.
5. In Shortcuts → Automation → + → App → Choose, select Instagram and/or TikTok. Select **Is Opened** only → Run Immediately → Next → NyetScroll Gate. If needed use New Blank Automation → Run Shortcut → NyetScroll Gate. Save. Exclude browsers, Files, Shortcuts and NyetScroll to avoid loops.
6. Repeat the test from Instagram. After claiming a pass, switch back yourself. The check runs on opening, so remaining in Instagram past expiry does not trigger a redirect. Restore 3 and 5 when satisfied.

The last action in Gate opens the public Pages URL, which can use separate storage from the Home Screen app. To stay in standalone mode, replace that final Open URLs action with Open App → NyetScroll if available, or Go to Home Screen and tap the bear yourself. Nothing else requires a network connection once the app is cached and the local folder is chosen.

## Local development

Compile with Cherri v3.0.0 from this directory. Use the default random UUIDs for nested If actions.

~~~sh
cherri Unlock.cherri --skip-sign
cherri Gate.cherri --skip-sign
cherri Settings.cherri --skip-sign
python ../tests/shortcuts.py
~~~

The test interpreter exercises the compiled branches with the actual JavaScript handoff. It models ISO date parsing, file storage and URL opening. Only iOS can verify these actions, folder authorization and personal automations. The workflows reject missing or incorrectly formatted passes, compare UTC expiry against the device clock and reject dates 61 minutes or more ahead. An ISO-shaped but impossible calendar date may cause a Shortcuts error. Delete a corrupt until.txt and earn a new pass.
