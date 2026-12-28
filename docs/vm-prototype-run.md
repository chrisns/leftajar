# The prototype on real ChromeOS, 2026-12-22

The whole loop works in the ChromeOS VM: record, run out, block, homework open, ask, grant, unlock, server down, restart. **It is not ready for a child's laptop.** Five things must be fixed first: a clock set back switches the limit off, updates never apply while the child is signed in, only the first "time left" warning ever pops up, the clock stops while the extension's own popup is open, and a muted video is free after two minutes.

## What was run

- `prototypes/app` (engine C, parent page B, the extension, the server), copied to a scratch folder and built unmodified. The copied source still matched the originals at the end. Its own quick checks passed first: tests, 12 simulator scenarios, builds.
- Extension signed with the lab key and force-installed by user policy, with its server address sent as a managed setting.
- ChromiumOS test image R160 (Chrome 160). The child is a fake managed user. Child clicks and typing were kernel-level input, not script, unless noted.
- The server ran on a second computer. The VM reached it as `https://localhost:18443` through an SSH tunnel.
- The parent was the real parent page in Chromium on that computer, at phone size. The allowance was set to 3 minutes.

**Checked again later the same day** with the same 0.0.1 build, a fresh household and a different fake user. New facts are marked **[second run]**. The prototype's source has been edited since, so the line numbers below may be out and later fixes are not covered here.

**Not real:** Google accounts, Google Docs, Admin console, a branded Chromebook, sleep and lid. "Enrol" here means joining the laptop to our server with a code. ChromeOS enterprise enrolment was not done. The certificate was accepted with a Chrome test flag, so a real laptop needs a trusted certificate.

## Results

Screenshots are in `docs/vm-shots/`, by number.

| Step | Result | Evidence |
|---|---|---|
| Force-install | Works | 01 |
| Join with a code | Works. Code from the parent page, typed in the popup | 02, 03 |
| Activity recorded | Works. Site, title and time reach the parent | 33 |
| Homework is free | Works. 83 s on BBC Bitesize, 0 s of free time used | 04 |
| Time runs out | Works. Cover appeared within 1 s of zero, 3 of 3 with the clock left alone | 07 |
| New leisure tab | Blocked, with reason and ask button | 09 |
| Homework after time out | Works, including moving to another Bitesize page | 08 |
| Ask and grant | Works. Request at the server within 1 s, page opened by itself within 1 s of the yes, covered tab too | 10, 11, 12 |
| Ask for a site | Works. "Homework today" opened it | 26 |
| Say no | Works in the popup. The page itself never says so (defect 6) | 19, 21 |
| Pause | Works. Homework covered, Childline open, nothing about Childline in the day's record | 23, 24 |
| Picture on request | Works, and the child is told | 27 |
| Server killed 10 s before zero | Limit still applied on time. Homework stayed open | 15, 17 |
| Server killed nearly 3 minutes before zero **[second run]** | Limit still applied on time, on a still page with a key press every 40 s | 170 s left at the kill, cover after 171 s |
| Leisure video sounding behind a homework page **[second run]** | Charged as free time, as it should be | 50 s charged for 43 s of play plus opening the pages |
| Muted leisure video, nobody touching the laptop **[second run]** | **Fails:** free after 2 minutes | defect 17 |
| Server back | Works. Offline activity, used time and the queued request all arrived | 18 |
| Sign out and in, server down, no time left | Still blocked, used time kept (360 s) | 20, 21 |
| Full reboot while playing | Used time carried on: 392 s before, 403 s after | 25 |
| Extension processes killed | Back by itself, no time lost, cover on time | 32 |
| Clock set back, server down | **Fails**: limit never applied | 31 |
| Update while signed in | **Fails** | defect 2 |

## Defects

File names are in `prototypes/extension/` unless stated. "Seen" means observed in the VM. Causes were read from the code, and I have not tested any fix except where it says so.

### Fix before any child uses it

**1. Setting the clock back turns the limit off.**
Seen: server down, about 100 s left, clock put back two hours. The game was still open 4 minutes later, badge stuck on 2. Of 380 s of play, 35 s was charged. With the server back for 65 s the laptop still did not reconnect. Switching tabs woke it.
Cause: everything regular hangs on `chrome.alarms` (`src/worker.ts` 83 and 251), which stop when the clock goes back. The sync loop (`src/link.ts`) ends on failure and only the alarm restarts it.
Fix: a `setInterval` watchdog that calls `runtime.reload()` when alarms stop. **[second run]** Tried in a separate test extension, server down: it works with a 1 s alarm. With a 30 s alarm like this prototype's, a **watchdog alone failed**, because Chrome shut the worker down first. Adding a small Chrome API call every 20 s to keep the worker alive made it work. **The alarm must also be created again at every start.** This prototype creates `tick` only when it is missing, and in the test extension that alone made every reload useless: no ticks in the 60 s watched. Keep reloads more than 10 s apart, or Chrome stops the extension until the next sign-in. See tests 5 and 11 in `vm-platform-tests.md`.
Caveat: I moved the clock as root with time sync stopped. The platform tests showed a child can do it when the laptop has not synced its time.

**2. Updates do not arrive.** Two causes:
- `static/manifest.json` has no `update_url`. Seen: Chrome said "no_update" and never contacted the update server, even after signing out and in. Setting `override_update_url` in the `ExtensionSettings` policy fixed this half (tested).
- Nothing listens for `onUpdateAvailable`, and the held sync keeps the worker busy. Seen: 0.0.2 downloaded, but 0.0.1 was still running 2 minutes later. It changed over at the following sign-in, keeping its data.

Fix: call `runtime.reload()` on `onUpdateAvailable`, and ask for a check only when the server has a new version ready to download. **[second run]** A check that finds nothing blocks further checks for about 5 hours.

**3. Only the first time warning pops up.**
Seen: "About 2 minutes left" appeared the first time. In the next countdown neither warning popped up. A separate probe confirmed it: a second notice with the same id stays silent (28, 29).
Cause: every warning uses the id `'warning'` (`src/counting.ts` 116), and ChromeOS replaces it quietly.
Fix: clear the old notice first (tested in the probe) or use a new id.
**The same pattern is used for regular pictures** (`src/worker.ts` 114), so in interval mode the child would probably be told only about the first. That mode was not run, but it matters for the "no secret surveillance" promise.

**4. The clock stops while the extension's own popup is open.**
Seen: used time frozen at 205.5 s for over a minute with the game on screen behind it. Chrome reported no window in front. The popup also never shows its "This page uses your free time" line.
Cause: `src/tabs.ts` 20 treats "no focused window" as "not using the browser". Other ChromeOS panels may do the same (not tested).
Fix: use the last active browser window for a while after focus is lost.

**17. A muted video is free after two minutes.** **[second run]**
Seen, one run: a muted video on a leisure site, one key press, then 330 s untouched. It was confirmed playing for at least 232 s, and only 132 s was charged. The same test is still in the current source.
Cause: with no input for 120 s the laptop counts as idle unless the tab is making sound, and a muted video makes none. The comment in `src/counting.ts` says muted counts as playing. That did not hold for a video muted in the page. A tab muted from Chrome's own menu was not tried.
Fix: have the page script report whether a video is playing. Not tested.

### Fix soon

**5. One blocked page is logged two or three times.** Seen on every block page checked: three entries within 40 ms, so the parent reads "3 tries" (33). Cause: the page asks "why am I blocked?" several times before it has stored its address, and `why()` (`src/worker.ts` 192) clears the duplicate check each time.

**6. The block page misleads after asking.**
- Server down: it says "Asked. The answer will pop up when it comes", though nothing was sent (16). The popup tells the truth (17).
- Refused: the page still says "Asked" (19). Cause: `src/blocked.ts` 36 redraws only when the block reason changes.

**7. The child cannot see the extension's button.** It is hidden behind the puzzle icon (13), and so are the minutes left. The parent page tells people to press that button. Policy `toolbar_pin: force_pinned` fixed it (30).

**8. Popup times use the laptop's time zone.** It was 8 hours out from the household time (14). The cover uses the household's. Cause: `src/page.ts` 19 gives no time zone. A child can change the zone, though this does not affect limits.

**9. A queued request waits an extra 25 s after the server returns.** Seen: the request arrived 25 s after the first sync. Cause: `src/link.ts` 93 and 94 hold a sync before sending the queue. Send first.

### Small

10. A warning is lost if its moment falls while the child is idle: `src/worker.ts` 72 only warns while time is being charged. Seen once, at the 1 minute mark.
11. The managed laptop name is ignored when joining through the popup: the box always says "Laptop" (02). `src/popup.ts` 109. **[second run]** With a join code also sent by policy, the laptop joined by itself and used the managed name.
12. Stopping the server cleanly logs an internal error and gives the laptop a 500. The database closes while connections are still open (`prototypes/app/src/main.ts` 34 to 36). The laptop retries, so it is harmless.
13. Rounding disagrees: the child saw 15 min left and 4 min used out of 18. The parent's day list said 12 min when the 13 min allowance was gone.
14. The pause cover says the same sentence twice (23).
15. The parent's day list looks out of order: visits show their start time but are sorted by end time (33).
16. "Show what they see for today" opens below the bottom of the popup, so it looks as if little happened (14).

## Not repeated in the second run

The popup, warnings, parent page, asking and refusing, pause, pictures, restarts, clock set back, and updates of the prototype itself.

## Not tested

Google Docs and Classroom, real accounts, policy from the Admin console, sleep and lid, two laptops, Android apps, YouTube, regular pictures, midnight, a real certificate, and a laptop that has never reached the server.

Developer tools were left open so the test could watch, so this run says nothing about a child using them.

## If you repeat this

- `screenshot` in the VM can return an old frame. Take two, a second apart, and check the clock. One early shot showed no cover when there was one.
- Mouse movement from the test helper did not count as activity. Key presses did.
- Use `dm.py`, not the stock orchestrator: it cannot send the extension's settings.
