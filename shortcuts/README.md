# NyetScroll shortcuts

Download in Safari, then tap each file in Files → Downloads, review the actions and choose **Add Shortcut**.

- [Download NyetScroll Unlock](https://romanief.github.io/NyetScroll/shortcuts/NyetScroll%20Unlock.shortcut?v=instagram)
- [Download NyetScroll Gate](https://romanief.github.io/NyetScroll/shortcuts/NyetScroll%20Gate.shortcut?v=home)

The signed copies in docs/shortcuts were signed via Cherri Playground and HubSign. All 33 Unlock actions and 27 Gate actions matched the compiled originals after unpacking. The files ending in _unsigned.shortcut are for development only.

## Existing installations

**Could not find the shortcut.** The app defaults to **NyetScroll Unlock**. If the green tile is present but iOS cannot find it, rename it to **NyetPass** and select **NyetPass** under **Settings → Unlock shortcut** in Build 10 or later. Tap **Test name in Shortcuts** to open its editor without running the workflow. Gate and the saved folder do not change.

**Return to Instagram.** Download the updated Unlock above and choose **Replace** when prompted. Keep the exact name **NyetScroll Unlock**. Reselect the same folder as Gate in **Save File**. Keep the existing automation. The installed shortcut cannot update itself. Unlock now checks that Save File returned a file and that the pass is still active, then opens Instagram without a success dialog. The destination is fixed even when a different app triggered Gate. To change it, edit **Open App** in Unlock.

**If Gate still opens Safari**, edit NyetScroll Gate. Set the last **Open URLs** action to `webapp://romanief.github.io/NyetScroll/`. Keep your current automation, folder and Unlock. This unofficial launch scheme needs testing on your iPhone. See [the launch test and fallback](../README.md#switch-an-existing-gate-to-the-installed-app). The legacy Settings shortcut was for forwarding preferences to a browser. The app now saves settings locally and never calls it.

## Connect the shortcuts

1. Keep the exact names **NyetScroll Unlock** and **NyetScroll Gate**. If you built the manual versions, rename them first so iOS doesn't append a number to the new ones.
2. In Files → On My iPhone create a **NyetScroll** folder. On each shortcut tap ••• and select this folder in **Save File** (Unlock) and **Get File from Folder** (Gate). These folder choices are device-specific. Keep the subpath **until.txt** in both. The default Shortcuts folder can be in iCloud Drive, so change it before testing.
3. Open the installed bear icon. Set one question and one minute. Complete the challenge. The final correct answer requests Unlock automatically. If Shortcuts does not open, tap **Open Unlock**. Allow access. Check that Instagram opens and that Files contains one until.txt. Do not run Unlock directly without input.
4. Run Gate manually before expiry. It should stop quietly. Run it again after expiry. Check that it opens the installed NyetScroll icon and Settings says **Home Screen app**. Allow permissions. If the time differs, check the Date action and the content of until.txt before connecting automations.
5. In Shortcuts → Automation → + → App → Choose, select Instagram and/or TikTok. Select **Is Opened** only → Run Immediately → Next → NyetScroll Gate. If needed use New Blank Automation → Run Shortcut → NyetScroll Gate. Save. Exclude browsers, Files, Shortcuts and NyetScroll to avoid loops.
6. Repeat the test from Instagram. After a successful save, Instagram should reopen automatically without another quiz. The check runs on opening, so remaining in Instagram past expiry does not trigger a redirect. Restore 3 and 5 when satisfied.

If another app opens or the system rejects the URL, replace the final Open URLs action with Open App → NyetScroll if available, or Go to Home Screen and tap the bear yourself.

## Local development

Compile with Cherri v3.0.0 from this directory. Use the default random UUIDs for nested If actions.

~~~sh
cherri Unlock.cherri --skip-sign
cherri Gate.cherri --skip-sign
cherri Settings.cherri --skip-sign
python ../tests/shortcuts.py
~~~

The test interpreter exercises the compiled branches with the actual JavaScript handoff. It models ISO date parsing, file storage, permission delays, failed saves, app launches and URL opening. Only iOS can verify these actions, folder authorization and personal automations. The workflows reject missing or incorrectly formatted passes, compare UTC expiry against the device clock and reject dates 61 minutes or more ahead. An ISO-shaped but impossible calendar date may cause a Shortcuts error. Delete a corrupt until.txt and earn a new pass.
