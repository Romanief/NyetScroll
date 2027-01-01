# NyetScroll

**Less scrolling. More Russian.** · [Open on iPhone](https://romanief.github.io/NyetScroll/)

Milestone 1 is a test of the iPhone unlock loop. The app includes 20 original A1 prompts, randomized multiple-choice answers, stress marks, explanations, practice, daily totals, settings and a setup checklist. There is no app account, build step, backend, analytics, external font, paid API or runtime dependency.

## Install on your iPhone

1. In Safari open [NyetScroll](https://romanief.github.io/NyetScroll/). If a chat opened its own browser, open the link in Safari.
2. Tap Share → Add to Home Screen. Enable **Open as Web App** if available, then tap **Add**.
3. Launch the new bear icon while online. Tap the gear. Look for **Home Screen app · Ready offline**. If the cache is pending, wait a few seconds. Set both numbers to 1 and save for the first test.
4. Open **Shortcuts setup** on the home screen. Check off the steps on your phone. Use the signed downloads below for the quickest setup.

This installs a standalone PWA. It opens without Safari controls and uses iOS web technology. It is not a native binary or App Store download.

## Recover a failed launch

If Safari shows “FetchEvent.respondWith received an error” or “Load failed”, keep the original Home Screen icon and website data. The message alone does not identify what failed. No Shortcut changes are needed for this repair.

- **Home Screen app** — reconnect, swipe NyetScroll away in the app switcher and open the bear icon again. Use **Settings → Check for updates** and reload if offered. On Build 11 or later, use **Settings → Repair offline files** if the status is incomplete. A failed start can also show a repair link. When the whole cache is missing, reconnect and tap **Try again**.
- **Safari** — open the [offline repair page](https://romanief.github.io/NyetScroll/repair.html) while online. Wait for **Ready offline**, then tap **Open NyetScroll**. Safari and the Home Screen app can have separate storage. A Safari repair cannot refresh the installed app’s private cache.

The worker handles only the listed app files. It can use the second copy of the home page when one is missing. It checks the offline files at launch and when connectivity returns, and downloads missing entries. Manual repair refreshes the whole offline copy in a single batch. Neither path writes to learning history or settings. A device with no cached files needs a connection to restore them.

## Switch an existing Gate to the installed app

1. Open Shortcuts → NyetScroll Gate → •••. In the last **Open URLs** action replace the entire address with `webapp://romanief.github.io/NyetScroll/`. Keep the capitalization and final slash. Tap Done. Editing in place preserves the folder and Instagram automation. Published shortcut updates do not update copies on your phone automatically.
2. With the pass expired, run Gate manually. Check that the bear opens and Settings says **Home Screen app**. Then test the Instagram automation. A valid pass should still leave Instagram open.
3. This uses an [unofficial iOS launch scheme](https://community.glideapps.com/t/ios-26-beta-opening-an-installed-web-app-with-an-open-url-action/82464). Device support varies and another installed web app can open. If the test fails, replace the final action with **Open App → NyetScroll** if the picker lists it. Otherwise use **Go to Home Screen** and tap the bear manually. No browser fallback runs.

## Change settings from the Home Screen

Open the bear icon → gear, set correct answers and minutes and tap **Save settings**. The app saves locally without calling the legacy NyetScroll Settings shortcut. If you see “Also save for Gate”, turn it off and reopen the app online to pick up the update. Keep the existing Home Screen installation to preserve its history. Existing passes and in-progress rounds keep their original values.

## My learning

On Home, tap **My learning** beside Today’s progress. Both practice and challenges record an attempt when you answer a question. History survives daily resets and app updates in the same browser or Home Screen installation. Versions before this feature never saved individual answers, so earlier totals can’t be broken down by phrase.

- **Phrases** shows attempts, right answers, misses and the last practice time. Expand an entry to review the explanation or practice just that phrase.
- **Words** counts answered prompts containing each Russian word form, once per attempt. A correct phrase contributes to the correct count of each word in it. These are contextual encounters, not individual vocabulary tests. Search in Russian or English, with or without stress marks. **Missed before** includes items you have missed at least once.
- Accuracy uses answered phrases as its denominator. The 20 prompts have 42 distinct word forms. History uses stable item IDs under `nyetscroll.answers.v1` in localStorage. The shortcut transfers no learning history. Browser-only answers remain in that browser. Using the bear for all new rounds keeps their history together.

## How your next phrase is chosen

Free practice and unlock challenges use the same local answer history. Each question shows why it was chosen. The number of correct answers required and the time earned are unchanged.

- The last three distinct phrases normally stay out of rotation, including across one-question rounds. A phrase you got right stays out for the rest of that round. A tiny deck, the last unsolved items in a long round, or deliberately choosing one phrase can shorten the gap.
- Misses return sooner. Repeated misses get extra breathing room during quick sessions. The quiz weighs past accuracy, the last result, time overdue and how recently you practiced.
- Every third selection favors a new phrase, or one you haven’t practiced recently when all phrases are familiar. Other turns can introduce new material too. New phrases are drawn from the next three untried items in lesson order.
- After an initial success, target reviews are 10 minutes, then 1, 3, 7, 14 and 30 days apart as you recall the phrase at or after its target. A miss resets that progression. Extra practice can appear sooner and does not advance the schedule or postpone a target on a correct answer.
- Expand a phrase in **My learning** for its review target. These are selection preferences, not alarms or guaranteed appointments. No notifications or background tasks are needed. Prior answers still count. Older records start from the last known outcome because they lack a complete recall sequence.

## Configure Shortcuts

Open [NyetScroll Unlock](https://romanief.github.io/NyetScroll/shortcuts/NyetScroll%20Unlock.shortcut?v=instagram) and [NyetScroll Gate](https://romanief.github.io/NyetScroll/shortcuts/NyetScroll%20Gate.shortcut?v=home) in Safari. Tap each downloaded file and choose **Add Shortcut**. Follow [the connection and testing guide](shortcuts/README.md#connect-the-shortcuts) to set the local folder and add the app automation. You can skip manual construction if you use these downloads.

Already using Gate? For automatic return to Instagram, replace only **NyetScroll Unlock** from the link above. Tap **••• → Save File** and select **On My iPhone → NyetScroll**, the same folder as Gate. Keep the subpath `until.txt` and Overwrite enabled. If the **Open App** field is blank, choose **Instagram**. Keep the existing automation. Updating the Home Screen app alone cannot update an installed shortcut.

The signed Unlock checks the saved file result and checks expiry again after saving. Only then does it open Instagram. This triggers Gate, which should see the active pass and stop quietly. Unlock receives only a timestamp, so it opens Instagram even for challenges started outside Instagram. Free practice never calls Unlock.

### If iOS says “Could not find the shortcut”

This lookup happens before Unlock runs. Leave Gate, the automation and the pass file in place. In the Home Screen app open **Settings → Check for updates**, reload when offered and look for Build 10 or later.

1. In Shortcuts, press and hold the green Unlock tile, choose **Rename**, and type **NyetPass** without spaces.
2. In NyetScroll → **Settings → Unlock shortcut**, select **NyetPass**. It saves immediately on this device. The result screen also offers this under **Shortcut not found?**.
3. Tap **Test name in Shortcuts**. [Apple’s editor link](https://support.apple.com/en-gb/guide/shortcuts/apda283236d7/ios) should open the green shortcut for editing without running it. Check the last Open App action targets Instagram. Close the editor and return to NyetScroll.
4. Retry a valid pass or earn another. The final correct answer and the retry button both use the selected name. Changing names never extends a pass. If you reinstall the original download, set the app and tile to the same name again.

## Manual setup

The English action names may vary with your iOS version and language. Start with one app. The two shortcuts are created on the phone and require no Mac, developer membership, or third-party utilities.

### A. Save the expiry

In Files → Browse → On My iPhone, create the folder **NyetScroll**. Use this same local folder in both shortcuts.

In Shortcuts, tap **+** and rename the new shortcut **NyetScroll Unlock**. Use this exact spelling, including the space. Add the following actions in order.

1. **Text** → insert the **Shortcut Input** variable. Use the variable picker in the keyboard toolbar or hold the text field and choose Select Variable. The word “Input” typed by hand will not work.
2. **Set Name** → rename that Text to `until.txt`. Include the extension.
3. **Save File** → save the renamed output. Expand options, turn off Ask Where to Save, choose On My iPhone → NyetScroll, and enable Overwrite If File Exists. Leave any optional subpath empty.
4. **If** → Saved File **has any value**. Inside it, use **Get Dates from Input** with the original Text, then **If** Dates **is after** Current Date. Inside this second If, add **Open App** → **Instagram**. Leave both Otherwise branches empty. Save the shortcut.

Run **Start challenge** from the bear icon. Your final correct answer tries to open Unlock automatically. Accept any iOS prompts. If Shortcuts does not open, tap **Open Unlock**. Open Files and check for one `until.txt` containing just an ISO timestamp like `2026-04-03T18:05:00Z`. The Z denotes UTC. This initializes the file. Do not run the saver by itself with empty input.

### B. Check the pass

Create a second shortcut named **NyetScroll Gate**. Build this action sequence. The indentation shows where to drag each action.

```text
Get File from Folder  [On My iPhone/NyetScroll]  at path until.txt
If [File] has any value
    Get Text from Input  [File]
    Get Dates from Input  [Text]
    Show Result  [Dates]                 ← temporary diagnostic
    Current Date
    If [Dates as Date] is after [Current Date]
        Stop This Shortcut
    End If
End If
Open URLs  [webapp://romanief.github.io/NyetScroll/]
```

- Turn off **Error If Not Found** if available. Leave both Otherwise sections empty. If a date field shows a calendar, hold it to select a variable. Select the output of **Get Dates from Input** explicitly, using its Date type. The right side must be **Current Date**, never a fixed time.
- Run Gate manually and grant Files access. Compare the displayed local date and time with the end time on the quiz screen. If missing or wrong, stop here and check troubleshooting. Remove the temporary Show Result after verifying.
- Place the final redirect **after both End If blocks**. Test it using the [installed app instructions](#switch-an-existing-gate-to-the-installed-app).

### C. Attach a trigger

In Shortcuts → Automation → + → App → Choose, select Instagram. Select **Is Opened** only, choose **Run Immediately**, then Next. On older versions disable Ask Before Running. Choose **NyetScroll Gate** or New Blank Automation → Run Shortcut → NyetScroll Gate. Save. Exclude the browser, Shortcuts, Files and NyetScroll from the trigger. Add TikTok or other apps to the same selection after testing, or repeat for each with the same Gate. All selected apps share one pass.

### D. Physical test checklist

- [ ] With an expired file, opening Instagram redirects. Record whether Open App, Go to Home Screen or Open URLs was used.
- [ ] A wrong answer leaves progress at zero. A correct answer reaches the one-answer test goal.
- [ ] The last correct answer opens Shortcuts once from the Home Screen app. If iOS blocks it, try the Open Unlock button. Files shows one updated timestamp. Gate parses the matching local time.
- [ ] Check that Instagram reopens automatically after the save. Switch away and back twice before expiry. Both launches should stay in Instagram. After the displayed time, leave Instagram and reopen it. The redirect should return.
- [ ] Repeat in Airplane Mode once cached and authorized. Report differences, iOS version and any error text.
- [ ] Restore 3 correct answers and 5 minutes. A wrong answer never erases earlier correct answers.

### Troubleshooting

| Symptom | Check |
| --- | --- |
| Redirect loop | Disable the automation first. Remove duplicate triggers. Check the folder, overwriting, date conversion and position of Stop This Shortcut. Never have Gate open Instagram itself. |
| No redirect | Confirm Is Opened and Run Immediately. Run Gate manually. Test the final action alone. A missing file may abort the shortcut on some iOS versions. Repeat A to create it. |
| Denied or expired permissions | Reselect both folder references. Run a challenge and Gate again. In shortcut Details → Privacy use Reset Privacy if available, then grant access again. |
| Link fails | Confirm the exact shortcut name and allow opening Shortcuts. Retry from Home while valid. Confirm Settings says Home Screen app. |
| Incorrect date | Check automatic device time and that the file contains only one UTC timestamp. Try using the Text variable converted to Date directly. Verify local time before enabling automation. |
| White Unlock button or old screen | With internet on, swipe NyetScroll away in the app switcher. Reopen it from the bear icon and give the update time to download. Reopen it once more if needed. Look for Build 8 or later under Settings. Keep the icon and the website data to retain progress. |
| Offline failure | Load from the bear icon online and wait for Ready offline there. The browser cache may be independent. Keep the folder under On My iPhone. |

## How the handoff works

[Apple documents text input via a Shortcuts URL](https://support.apple.com/guide/shortcuts/run-a-shortcut-from-a-url-apd624386f42/ios). On the last correct answer the app computes a UTC expiry rounded down to seconds. In the same tap handler the app invokes `shortcuts://run-shortcut?name=NyetScroll%20Unlock&input=text&text=<encoded-ISO-time>` by default. The short name substitutes only `NyetPass` for `NyetScroll%20Unlock`. The link carries no quiz history. A retry sends the same time and expires at the boundary. Device prompts and app switching consume part of the window. A new completed challenge replaces the previous pass when sent. Time does not stack.

Shortcuts is the authority for access. The app records earned minutes, not saved passes or observed screen time. It cannot confirm file writes, close another app, use Screen Time, or interrupt an already-open session. This is a self-imposed redirect and can be bypassed. The file and URL are editable. Device clock changes affect expiry.

[WebKit describes the limits of storage copying during installation](https://webkit.org/blog/15627/webkit-features-in-safari-17-2/). Never assume Safari and Home Screen share localStorage or caches. Settings, checklist, last earned expiry and today's totals use `nyetscroll.v1` in localStorage. Daily totals reset by local calendar day. A round in progress is in memory. Removal, storage eviction or clearing site data can lose progress. Keep the same URL. GitHub Pages serves static requests, which may be logged by GitHub. No answers or progress are posted to a server.

## Deployment and tests

GitHub Pages publishes `main` → `/docs` over HTTPS. All URLs are relative. For shell releases, increment the matching build constants in docs/sw.js and docs/app.js and the build query parameters on the stylesheet, scripts, module imports and questions. Use the same number in the browser regression checks. Builds 1–7 refresh once when the new worker activates. This can end an unfinished quiz, while recorded answers, settings and earned passes stay in localStorage. From Build 8, the app checks on resume and offers a reload when an update is ready. Settings also includes Check for updates.

For development in Codex Cloud, Node 22.7+ and Python 3 suffice. Playwright is a test-only dependency. The browser suite accepts optional `WEBKIT_PATH` and `CHROMIUM_PATH` environment variables for existing executables.

```sh
node --test
python tests/shortcuts.py
python -m pip install playwright
python -m playwright install --with-deps chromium webkit
python tests/browser.py
python tests/upgrade.py  # needs the Build 5 commit in Git history
python tests/recovery.py # needs the Build 10 commit in Git history
python tests/browser.py https://romanief.github.io/NyetScroll/
# Optional local preview
python -m http.server 3000 --directory docs
```

### Milestone 1 test results

| Check | Result |
| --- | --- |
| Node learning and pass tests | 16 passed. Includes shortcut name selection, spaced reviews, 3,600 simulated selections, shared word counts, history across days and gloss coverage. Data shape, wrong/repeated answers, fixed UTC expiry, retries, expiry boundary, custom settings, practice and day rollover |
| Cached Build 5 → Build 11 | WebKit and Chromium reproduced the transparent button and absent automatic handoff, upgraded in place, preserved a one-minute preference and answer history, and followed the actual answer tap to a local test destination. Apple Shortcuts requires an iPhone. |
| Offline recovery | WebKit and Chromium upgraded Build 10 using the repair link, recovered from a missing home page, cache eviction and a missing module, preserved settings and history, then opened a challenge offline. |
| Local WebKit and Chromium | Both passed. The test shuts down its HTTP server before navigating to the cached app and completing practice and challenge rounds |
| Live Pages on WebKit and Chromium | Both passed. Tested layout widths 320–1440 px, setup checklist, settings, quiz, both shortcut names, editor link, persistence and expired link. Live Chromium also used simulated offline mode |
| Shortcut simulation | 5 passed. Includes the Instagram return, failed saves, expiry during a permission delay, immediate Gate recheck, app-only redirect and legacy settings input bounds |
| Real iPhone | Original Gate and Unlock reported working. The Home Screen launch and automatic Instagram return require an iPhone test |

WebKit's simulated offline navigation returned an internal error. The local test therefore removes the HTTP origin entirely. The live WebKit test keeps network access. Neither engine runs iOS Shortcuts.

The 500-item curriculum, placement, additional exercise types, long-term statistics, themes and backups are deferred until the iPhone workflow is confirmed.
