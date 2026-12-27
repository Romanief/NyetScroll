# NyetScroll

**Less scrolling. More Russian.** · [Open on iPhone](https://romanief.github.io/NyetScroll/)

Milestone 1 is a test of the iPhone unlock loop. The app includes 20 original A1 prompts, randomized multiple-choice answers, stress marks, explanations, practice, daily totals, settings and a setup checklist. There is no app account, build step, backend, analytics, external font, paid API or runtime dependency.

## Install on your iPhone

1. In Safari open [NyetScroll](https://romanief.github.io/NyetScroll/). If a chat opened its own browser, open the link in Safari.
2. Tap Share → Add to Home Screen. Enable **Open as Web App** if available, then tap **Add**.
3. Launch the new bear icon while online. Tap the gear. Look for **Home Screen app · Ready offline**. If the cache is pending, wait a few seconds. Set both numbers to 1 and save for the first test.
4. Open **Shortcuts setup** on the home screen. Check off the steps on your phone. Use the signed downloads below for the quickest setup.

This installs a standalone PWA. It opens without Safari controls and uses iOS web technology. It is not a native binary or App Store download.

## Change settings from the Home Screen

Install [NyetScroll Settings](https://romanief.github.io/NyetScroll/shortcuts/NyetScroll%20Settings.shortcut) once. In Files → Downloads, open the file, check the actions and tap Add Shortcut. Keep its exact name. No file permissions, automation edits or replacements of Unlock and Gate are needed for this shortcut.

Open the bear icon → gear, set correct answers and minutes, leave **Also save for Gate** checked and tap **Save settings**. The Home Screen app saves locally first. Allow Shortcuts to open the default browser that Gate uses. Verify that the browser shows **Settings saved · Browser** and your numbers. No copying is needed. A cancelled handoff leaves browser settings unchanged. If you only use the Home Screen app, uncheck the option. Saving in a browser changes only that browser.

Only the two numbers travel in the URL fragment. Existing passes and in-progress rounds keep their original values. The settings shortcut accepts 1–20 answers and 1–60 minutes. The dedicated apply link can change these preferences directly, so only open settings links you trust. For manual transfer, expand **Other ways to use these settings**. The [one-minute test preset](https://romanief.github.io/NyetScroll/settings.html#settings=1,1) still lets you review the values before saving.

## My learning

On Home, tap **My learning** beside Today’s progress. Both practice and challenges record an attempt when you answer a question. History survives daily resets and app updates in the same browser or Home Screen installation. Versions before this feature never saved individual answers, so earlier totals can’t be broken down by phrase.

- **Phrases** shows attempts, right answers, misses and the last practice time. Expand an entry to review the explanation or practice just that phrase.
- **Words** counts answered prompts containing each Russian word form, once per attempt. A correct phrase contributes to the correct count of each word in it. These are contextual encounters, not individual vocabulary tests. Search in Russian or English, with or without stress marks. **Missed before** includes items you have missed at least once.
- Accuracy uses answered phrases as its denominator. The 20 prompts have 42 distinct word forms. History uses stable item IDs under `nyetscroll.answers.v1` in localStorage. The shortcut transfers no learning history. To see Gate's results, open My learning in the browser where you answer Gate's challenges.

## Configure Shortcuts

Open [NyetScroll Unlock](https://romanief.github.io/NyetScroll/shortcuts/NyetScroll%20Unlock.shortcut) and [NyetScroll Gate](https://romanief.github.io/NyetScroll/shortcuts/NyetScroll%20Gate.shortcut) in Safari. Tap each downloaded file and choose **Add Shortcut**. Follow [the connection and testing guide](shortcuts/README.md#connect-the-shortcuts) to set the local folder and add the app automation. You can skip manual construction if you use these downloads.

## Manual setup

The English action names may vary with your iOS version and language. Start with one app. The two shortcuts are created on the phone and require no Mac, developer membership, or third-party utilities.

### A. Save the expiry

In Files → Browse → On My iPhone, create the folder **NyetScroll**. Use this same local folder in both shortcuts.

In Shortcuts, tap **+** and rename the new shortcut **NyetScroll Unlock**. Use this exact spelling, including the space. Add the following actions in order.

1. **Text** → insert the **Shortcut Input** variable. Use the variable picker in the keyboard toolbar or hold the text field and choose Select Variable. The word “Input” typed by hand will not work.
2. **Set Name** → rename that Text to `until.txt`. Include the extension.
3. **Save File** → save the renamed output. Expand options, turn off Ask Where to Save, choose On My iPhone → NyetScroll, and enable Overwrite If File Exists. Leave any optional subpath empty.
4. **Show Result** → select the original Text variable. Alternatively, show a notification with the Text variable to avoid an extra confirmation tap. Save the shortcut.

Run **Start challenge** from the bear icon. When you reach the goal, tap **Open Unlock** and accept the iOS prompts. Open Files and check for one `until.txt` containing just an ISO timestamp like `2026-04-03T18:05:00Z`. The Z denotes UTC. This initializes the file. Do not run the saver by itself with empty input.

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
Open App  [NyetScroll]                    ← see alternatives below
```

- Turn off **Error If Not Found** if available. Leave both Otherwise sections empty. If a date field shows a calendar, hold it to select a variable. Select the output of **Get Dates from Input** explicitly, using its Date type. The right side must be **Current Date**, never a fixed time.
- Run Gate manually and grant Files access. Compare the displayed local date and time with the end time on the quiz screen. If missing or wrong, stop here and check troubleshooting. Remove the temporary Show Result after verifying.
- The final redirect belongs **after both End If blocks**. If NyetScroll is absent from the Open App picker, use **Go to Home Screen** and tap the bear manually. This keeps practice in the standalone app.
- For automatic navigation when Open App is unavailable, use **URL** with `https://romanief.github.io/NyetScroll/` followed by **Open URLs**. This may open the default browser. Choose one context consistently to keep one learning history.

### C. Attach a trigger

In Shortcuts → Automation → + → App → Choose, select Instagram. Select **Is Opened** only, choose **Run Immediately**, then Next. On older versions disable Ask Before Running. Choose **NyetScroll Gate** or New Blank Automation → Run Shortcut → NyetScroll Gate. Save. Exclude the browser, Shortcuts, Files and NyetScroll from the trigger. Add TikTok or other apps to the same selection after testing, or repeat for each with the same Gate. All selected apps share one pass.

### D. Physical test checklist

- [ ] With an expired file, opening Instagram redirects. Record whether Open App, Go to Home Screen or Open URLs was used.
- [ ] A wrong answer leaves progress at zero. A correct answer reaches the one-answer test goal.
- [ ] The user-tapped link opens Shortcuts from the Home Screen app. Files shows one updated timestamp. Gate parses the matching local time.
- [ ] Reopen Instagram manually twice before expiry. Both launches should stay in Instagram. After the displayed time, leave Instagram and reopen it. The redirect should return.
- [ ] Repeat in Airplane Mode once cached and authorized. If possible, try the URL handoff from Safari too. Report differences, iOS version and any error text.
- [ ] Restore 3 correct answers and 5 minutes. A wrong answer never erases earlier correct answers.

### Troubleshooting

| Symptom | Check |
| --- | --- |
| Redirect loop | Disable the automation first. Remove duplicate triggers. Check the folder, overwriting, date conversion and position of Stop This Shortcut. Never have Gate open Instagram itself. |
| No redirect | Confirm Is Opened and Run Immediately. Run Gate manually. Test the final action alone. A missing file may abort the shortcut on some iOS versions. Repeat A to create it. |
| Denied or expired permissions | Reselect both folder references. Run a challenge and Gate again. In shortcut Details → Privacy use Reset Privacy if available, then grant access again. |
| Link fails | Confirm the exact shortcut name and allow opening Shortcuts. Retry from Home while valid. Test a new challenge from Safari to isolate standalone handling. |
| Incorrect date | Check automatic device time and that the file contains only one UTC timestamp. Try using the Text variable converted to Date directly. Verify local time before enabling automation. |
| Offline failure | Load from the bear icon online and wait for Ready offline there. The browser cache may be independent. Keep the folder under On My iPhone. |

## How the handoff works

[Apple documents text input via a Shortcuts URL](https://support.apple.com/guide/shortcuts/run-a-shortcut-from-a-url-apd624386f42/ios). On the last correct answer the app computes a UTC expiry rounded down to seconds. A deliberate tap invokes `shortcuts://run-shortcut?name=NyetScroll%20Unlock&input=text&text=<encoded-ISO-time>`. The link carries no quiz history. A retry sends the same time and expires at the boundary. Device prompts and app switching consume part of the window. A new completed challenge replaces the previous pass when sent. Time does not stack.

Shortcuts is the authority for access. The app records earned minutes, not saved passes or observed screen time. It cannot confirm file writes, close another app, use Screen Time, or interrupt an already-open session. This is a self-imposed redirect and can be bypassed. The file and URL are editable. Device clock changes affect expiry.

[WebKit describes the limits of storage copying during installation](https://webkit.org/blog/15627/webkit-features-in-safari-17-2/). Never assume Safari and Home Screen share localStorage or caches. Settings, checklist, last earned expiry and today's totals use `nyetscroll.v1` in localStorage. Daily totals reset by local calendar day. A round in progress is in memory. Removal, storage eviction or clearing site data can lose progress. Keep the same URL. GitHub Pages serves static requests, which may be logged by GitHub. No answers or progress are posted to a server.

## Deployment and tests

GitHub Pages publishes `main` → `/docs` over HTTPS. All URLs are relative. Increment the cache version in `docs/sw.js` whenever cached files change. New workers activate when the updated shell is cached. Reload to see changes. Activation deletes only older NyetScroll shell caches and leaves localStorage alone.

For development in Codex Cloud, Node 22.7+ and Python 3 suffice. Playwright is a test-only dependency. The browser suite accepts optional `WEBKIT_PATH` and `CHROMIUM_PATH` environment variables for existing executables.

```sh
node tests/engine.test.js
node tests/learning.test.js
python tests/shortcuts.py
python -m pip install playwright
python -m playwright install --with-deps chromium webkit
python tests/browser.py
python tests/browser.py https://romanief.github.io/NyetScroll/
# Optional local preview
python -m http.server 3000 --directory docs
```

### Milestone 1 test results

| Check | Result |
| --- | --- |
| Node learning and pass tests | 8 passed. Includes shared word counts, history across days and gloss coverage. Data shape, wrong/repeated answers, fixed UTC expiry, retries, expiry boundary, custom settings, practice and day rollover |
| Local WebKit and Chromium | Both passed. The test shuts down its HTTP server before navigating to the cached app and completing practice and challenge rounds |
| Live Pages on WebKit and Chromium | Both passed. Tested layout widths 320–1440 px, setup checklist, settings, quiz, link payload, persistence and expired link. Live Chromium also used simulated offline mode |
| Shortcut simulation | 3 passed. Includes settings input bounds, the browser URL, pass writes and redirects |
| Real iPhone | Gate and Unlock reported working. Settings handoff and permission prompts need device verification |

WebKit's simulated offline navigation returned an internal error. The local test therefore removes the HTTP origin entirely. The live WebKit test keeps network access. Neither engine runs iOS Shortcuts.

The 500-item curriculum, adaptive reviews, placement, additional exercise types, long-term statistics, themes and backups are deferred until the iPhone workflow is confirmed.
