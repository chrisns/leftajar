# ChromeOS platform tests in the VM, 2026-12-22

Twelve questions about what a force-installed extension and user policy can and cannot do, answered by experiment.

**Rig.** ChromiumOS test image R160-16905.9.0 (Chrome 160.0.8195.16) in a container. Fake managed user, Google's `fake_dmserver`, one lab extension posting to a logging server inside the VM. Not enrolled. The child's keys and clicks were real kernel input (uinput) in tests 6, 8, 11 and 12 unless noted. Log times come from the VM's monotonic clock, so moving the wall clock cannot distort them.

**Checked again later the same day** with a separate extension, a different fake user and fresh profiles. Tests 1 to 10 held up, with corrections to 3, 5, 9 and 10 and to the advice drawn from 3 and 11. New or changed facts are marked **[second run]**. Where Chromium's source is quoted, it is tag 160.0.8195.16, the version in the VM. Test 12, the time zone, and a child changing the clock by hand were not repeated. Other parts not repeated are listed at the end.

**What this rig cannot say.** It is not a branded Chromebook. No real Google account, Admin console, Family Link, push channel, enrolment, sleep, lid, powerwash or Android. The image is permanently in OS developer mode.

## The short version

| # | Question | Status | Answer |
|---|---|---|---|
| 1 | Does the extension disable itself? | Reproduced | `management.setEnabled(self,false)` does. `uninstallSelf` does not |
| 2 | Managed settings | Works | Arrive in `chrome.storage.managed` |
| 3 | Live update | Works, with care | Under 0.4 s if the extension asks for the update and reloads itself. Otherwise can hang indefinitely. **One wasted check blocks asking for about 5 hours** |
| 4 | Live policy change | Works, slow without push | 0.15 s after a fetch. Fetch is every 3 hours (30 minutes at best) without push. Push untested |
| 5 | Worker lifetime | Works | A 1 s alarm keeps it alive and revives it within about 1 s. **Six quick reloads in a row stop the extension until the next sign-in** |
| 6 | Can the child kill it? | Works | Everything tried was undone within 1.6 s. The listed escapes close by policy. OS developer mode untested |
| 7 | SessionLengthLimit live | Works | Signed out within about 0.6 s of the policy landing, no warning. The next sign-in gets a full new allowance |
| 8 | Adding a second account | Works | `SecondaryGoogleAccountSigninAllowed=false` blocks it. `AllowedDomainsForApps` does not stop the dialog |
| 9 | Blocking | Mixed | No single mechanism is enough. URLBlocklist plus a tab check covers every case tried. A tab check alone is not enough |
| 10 | Capture and idle | Works, with limits | 2 per second, not on chrome:// pages. Video with no input reads as idle, and a muted one is not "audible" either |
| 11 | Clock and time zone | **Fails** | A child can change both. Setting the clock back **stops `chrome.alarms`** |
| 12 | Guest mode | Works | Offered by default. A parent who owns the laptop can turn it off, and the child cannot turn it back on |

## Design consequences

1. **Never call `management.setEnabled` on self.** It is the one thing found that switches the extension off until the next sign-in or update.
2. **Do not count time with alarms or `Date`.** Use `performance.now()` and server time, and save the running total often: `performance.now()` starts again from zero every time the worker restarts. Run a `setInterval` watchdog: if alarms stop ticking, call `runtime.reload()`. **[second run]** This works offline, but only with three rules. The worker must be kept alive until the watchdog acts, by an alarm much shorter than 30 s or a small Chrome API call every 20 s. **Every start must create the alarm again, even if it already exists**: with the saved alarm left in place, neither a reload nor a new sign-in helped. And reloads must be **more than 10 s apart**, or Chrome stops the extension (test 5).
3. **Every build needs `onUpdateAvailable` that calls `runtime.reload()`,** and should call `requestUpdateCheck()` **only** when the server says there is a newer version and the update server is already serving it. A check that finds nothing uses up the one allowed in about 5 hours (test 3).
4. **Send instant decisions over the WebSocket, not by policy.** Policy is the slow backstop.
5. **Block with URLBlocklist, plus a tab check** that sends the tab to an extension page (not a `data:` address: see test 9). A check on `tabs.onUpdated` is not enough on its own.
6. **SessionLengthLimit is a hard stop, not a daily quota.**
7. **"Idle" is not "away".** Checking `tab.audible` helps, but a muted video is idle and silent. Ask the page itself whether a video is playing (not tried here).
8. **The parent must be the first account on the laptop,** then turn off guest and restrict sign-in.

Policies tested and useful for the child: `DeveloperToolsAvailability=2`, `IncognitoModeAvailability=1`, `TaskManagerEndProcessEnabled=false`, `SecondaryGoogleAccountSigninAllowed=false`, `SystemFeaturesDisableList=["crosh"]` (add `os_settings` to protect the time zone, at the cost of all Settings), and `URLBlocklist` including `chrome://set-time`, `chrome://kill`, `chrome://inspect`, `chrome://chrome-urls`, `chrome://serviceworker-internals`, `chrome://flags`.

---

## 1. The 0.0.1 self-disable: reproduced

Same version number (0.0.5), fresh profile each time, runs interleaved, state read from outside the extension.

| Build | Runs | Result |
|---|---|---|
| No call | 2 | Enabled, 2 of 2 |
| `uninstallSelf` only | 3 | Enabled, 3 of 3. "cannot be modified by user" |
| `setEnabled(self,false)` only | 3, plus 1 in the recovery test | **Disabled, 4 of 4**, `blockedByPolicy: true`, `disable_reasons: [65536]` |
| Both | 2 | Disabled, 2 of 2 |

This is the same reason string 0.0.1 ended with, so that mystery is explained.

Recovery: a policy reload did not help, and the user could not re-enable it. Signing out and in with the same version did. So did a newer version. The call has to come from the extension's own code; the earlier test showed a user page making it is refused.

## 2. Managed settings: works

`external_policies` in the fake_dmserver blob (type `google/chrome/extension`) reached the extension with string, integer and list values intact:

    {"blocked":["x.test","y.test"],"child":"A","limitMinutes":60,"server":"http://home.example"}

## 3. Updating while the child stays signed in

| Situation | Result |
|---|---|
| New version published, nobody asks | No update request in 3 minutes, nor in about 7 more in a second session. The interval was not reached; Chromium's default is believed to be about 5 hours (not measured) |
| `requestUpdateCheck()`, listener calls `reload()` | New version running **0.37 to 0.40 s** after the request, twice |
| `requestUpdateCheck()`, listener does not reload | Downloaded in 0.02 s, never installed while watched. An explicit `reload()` then applied it in 0.33 s |
| No listener, worker busy (1 s alarm) | Downloaded, still on the old version **90 s** later |
| No listener, worker allowed to sleep | Installed at 35 s, once the worker stopped |
| Sign out and in | Chrome checked and downloaded within 0.5 s of the extension starting, but the old version kept running: its worker was busy and had no listener |
| Developer mode "Update" action (called by API) | Installed in about 0.4 s with the worker asleep or awake (60 s alarm). Not tried on a constantly busy worker |

Repeated `requestUpdateCheck()` calls return `throttled`: 1 of 6 got through at half-second spacing.

**[second run] The throttle is about 5 hours, not seconds.** One check returned `no_update`. A new version was then published, and every check for the next 3.5 minutes was still `throttled`. Chromium's source sets the wait at 5 hours, give or take 10%, per browser session. Installing an update clears it: two updates 5 s apart both went through. So an early check, or one while the update server is down, can delay an update until the next sign-in or Chrome's own check.

**Never reuse a version number.** ChromeOS keeps policy-installed packages in `/var/cache/external_cache` by id and version, shared by all users. A new build given an old number was ignored, and the old build ran on a fresh profile.

## 4. Policy change mid-session

- chrome://policy showed **"Fetch interval: 3 hours"** and **"Policies push: Off"**. Nothing arrived in the 3.5 minutes watched.
- After "Reload policies", `storage.onChanged` fired in the running worker **0.15 s** later. No restart.
- A URLBlocklist change hit the next navigation. **A page already open stayed open.**
- `PolicyRefreshRate=1800000` was accepted and showed "30 mins".

fake_dmserver has no push on ChromeOS, so real push speed is untested. Measure it with a real tenant.

## 5. Service worker lifetime

Observed by heartbeats at the server, not by DevTools, which can keep a worker alive.

| Setup | Result |
|---|---|
| 1 s alarm plus WebSocket | One worker for 462 s, largest gap 1.03 s |
| 1 s alarm only | One worker for the 75 s watched, largest gap 1.01 s |
| 30 s alarm only | Stayed up for 150 s, but right on the 30 s limit: do not rely on it |
| 60 s alarm only | Stops after about 30 s idle, new worker each alarm |
| WebSocket, message every 20 s, no alarm | Alive for the 95 s watched |
| WebSocket, silent | **Dead at 30 s**, socket closed, and nothing could wake it from the server |

Killed with `kill -9`: back in 0.32, 0.34 and 0.36 s with alarm and socket, 0.41 s with alarm only. **[second run]** 0.67 to 0.71 s in three more kills with a 1 s alarm only. With a 30 s alarm only, 13 s and 0.6 s. It waits for the next alarm, so allow up to the alarm's whole period. Memory state is lost each time.

**[second run] Is a 1 s alarm real, or a quirk of the VM?** Real for this version. A 30 s minimum is often quoted (I did not check where it applies), but this version's source sets it to 1 s for packed Manifest V3 extensions, and Chrome reported our install as a normal policy install. Recheck on the actual Chrome version of the laptop. If it is 30 s there, anything here that relies on a 1 s alarm changes, but the 30 s watchdog with a keep-alive call in test 11 should still work.

**[second run] Reloading too often kills the extension.** `runtime.reload()` called about every 0.6 s: the sixth call left it `TERMINATED`, twice out of twice. The 1 s alarm did not bring it back in the 32 s watched. Signing out and in did. Eight reloads 10.9 s apart were fine. The source agrees: a reload within 10 s of the last counts as fast, and the fifth fast one in a row terminates it. Any crash-and-reload loop would switch the extension off for the session.

## 6. What can the child do to stop it?

Two sign-ins, one with only the force-install and one with restrictions, both without the `--force-devtools-available` flag the earlier rig used.

| Attempt | No restrictions | Restrictive policy |
|---|---|---|
| Ctrl+Shift+N | Incognito opens | Not opened: the next typed address landed in the normal window |
| Task manager, End task on the worker | Killed, **back in 1.15 s** | Button greyed out |
| chrome://kill | Kills only that tab, extension keeps ticking | No effect |
| Ctrl+Shift+I | DevTools opens on web pages | "DevTools not allowed on this page" **[second run]** |
| Developer mode switch | Can be turned on. No inspect option was offered for our extension | Locked, managed icon. This came with `DeveloperToolsAvailability=2`; the tool could not set the separate `ExtensionDeveloperModeSettings` policy |
| chrome://serviceworker-internals, Stop | Worker back in 0.79 s | "This page is blocked" |
| Same page, Unregister (then Stop) | Worker back in 1.56 s | Blocked |
| Same page, Inspect | No DevTools opened on our worker | Blocked |
| crosh (Ctrl+Alt+T) | Opens | "crosh is blocked" **[second run]** |

That internals page needs one click on chrome://chrome-urls first. Its buttons and the developer mode switch were clicked by script. **OS developer mode was not tested**: it needs a real laptop, and it wipes it.

## 7. SessionLengthLimit

- Set to 30 s mid-session, when the extension had been running 26 s and the session itself slightly longer, so about at the limit: the extension socket closed **0.2 s** after the policy reload and the session was over by 0.6 s. **No warning.** **[second run]** Same with a session 75 s old, far past the limit: ended within about 0.6 s.
- Signed in again with the limit still set: allowed, and the new session ran about 30 s before ending (27 s of heartbeats). The clock restarts at every sign-in.
- With 90 s set from the start, a timer icon showed in the shelf and the session ended at about 90 s (85 s of heartbeats).

So the child can sign straight back in, for another full allowance. The second sign-in used the test login helper. The real screen showed "Sign in" rather than a password box, probably because the fake account has no valid Google token.

## 8. Second Google account

No account was signed in; only whether the dialog opens.

| Policy | Settings, "Add Google Account" | accounts.google.com/AddSession in a tab |
|---|---|---|
| Neither | Google sign-in dialog opens | Same dialog opens |
| `SecondaryGoogleAccountSigninAllowed=false` | Button greyed out | "Addition of more Google Accounts is disabled" |
| `AllowedDomainsForApps=managedchrome.com` | **Dialog still opens** | **Same dialog opens** |

`AllowedDomainsForApps` works by adding `x-googapps-allowed-domains: managedchrome.com` to requests, seen on google.com and accounts.google.com. Google's servers do the refusing, which was not tested. Whether blocking second accounts breaks a separate school login, if a child has one, needs a real test.

## 9. Blocking, one mechanism at a time

| Mechanism | New page | Page served by the site's own service worker | In-page address change |
|---|---|---|---|
| None | Loads | Loads | Changes |
| Blocking webRequest | Blocked | **Loads** | **Not seen** |
| declarativeNetRequest | Blocked | **Loads** | **Not seen** |
| URLBlocklist | Blocked | Blocked | **Not seen** |
| Tab check (`tabs.onUpdated`) | Caught after loading | Caught | Caught |

**[second run]** The tab check did not catch every case that the network rules did. A blocked site opened in a pop-up window was caught by the tab check. The rest of the table was repeated and matched, except the tab check on service-worker pages and in-page changes, which was not repeated.

- The tab check acts after the page has begun to load, so the site still sees the request (about 0.1 s).
- **Trap:** sending the tab to a `data:` page reports success but leaves the blocked page on screen. `about:blank`, an extension page and `tabs.remove` all worked.
- Neither the tab check nor URLBlocklist closes pages already open when a rule changes. Sweep open tabs on every change.

## 10. Capture and idle

- Burst of 6: 2 succeed, 4 fail with `MAX_CAPTURE_VISIBLE_TAB_CALLS_PER_SECOND`. 12 of 12 succeed at one per second and at one per 550 ms.
- Capture works on web pages, error pages and video files. It fails on chrome://settings, extensions, newtab and policy, and on about:blank, `data:` and `file:` pages.
- With 15 s detection, a still page went idle 14.97 s after the last key. **A playing video went idle at 15.18 s**, while the tab reported `audible: true` and playback continued. A key press returned it to active within 1 s.
- **[second run] A muted video is worse:** idle after 15 s and `audible: false`, while still playing. Neither the idle state nor `audible` tells it apart from an abandoned page. A video sounding in a background tab does report `audible: true`.

## 11. Time zone and clock: a real hole

**Time zone.** A child who is not the owner can change it. The running worker sees it at the next tick (`Asia/Tokyo`, then `Europe/London`, then `America/New_York`). UTC time is unaffected. Set through the Settings page's own API, not by clicking.

**Clock.** Typed into chrome://set-time as the child:

- While the laptop had synced time from the network, the change was silently ignored.
- With time sync unavailable (HTTPS blocked and the time service restarted, standing in for a laptop started offline), **the change was accepted**, also as a non-owner.

**After the clock went back, `chrome.alarms` stopped completely**: 0 ticks in 40 s, repeated for the non-owner child. The WebSocket and its `setInterval` carried on, and `performance.now()` kept counting correctly (41.0 s against 41.0 s real).

| Repair tried while stalled | Result |
|---|---|
| Create the alarm again | No ticks |
| `clearAll` then create | No ticks while the clock was behind |
| Clock moved forward again | No ticks in 10 s |
| `runtime.reload()` | **Ticks at once** |

**[second run]** Signing out and in while the clock was still two hours behind also fixed it, **if the extension creates its alarm again at every start**. An extension that kept its saved alarm got no ticks in 20 s.

**[second run] The watchdog, tried with the clock put back two hours** (moved as root, one run each). The logging server was dead during the watchdog runs, except where stated:

| Build | Result |
|---|---|
| 1 s alarm, no watchdog | No ticks for 90 s. The worker had been shut down when checked at 45 s |
| 1 s alarm, watchdog reloads after 12 s of silence, alarm created again at every start | **Recovered by itself** with one reload, still ticking 45 s after the change |
| The same, but the alarm is created only if missing (server up) | **Never recovered.** Four reloads in 60 s, no ticks. The saved alarm was still due two hours ahead |
| 30 s alarm, watchdog reloads after 45 s of silence | **Never recovered** in 94 s. The worker was gone before the watchdog could act |
| The same, plus `chrome.runtime.getPlatformInfo()` every 20 s to stay alive | **Recovered by itself** 46 s after the last tick |

Why it stalls: Chrome remembers when it last ran the alarms by the wall clock, and will not run them again until the clock passes that point. A reload clears that memory, but not the saved alarm, which is still due at the old time. That is why it must be created again. This explanation is read from the source. How long a stall lasts if nothing is done was not measured beyond 90 s.

The watchdog lives in the worker, so it cannot help if the worker is killed before it acts. Events such as opening a page should still wake it.

If the worker was also killed while stalled, nothing revived it for 75 s until a page was opened. Correcting a fast clock backwards caused the same stall, so this can happen without any mischief.

**Closing it:** URLBlocklist blocked chrome://set-time opened in a tab. `SystemFeaturesDisableList: ["os_settings"]` blocked Settings. The pop-up version of the set-time page was not tested.

## 12. Guest mode

| State | Result |
|---|---|
| Unowned, very first welcome screen | No guest button |
| Unowned, set-up chooser (reached by marking set-up as complete, not by walking through it) | "Browse as Guest" offered. It leads to a terms page, where I stopped |
| Owned, defaults | "Browse as Guest" offered |
| Owned by an unmanaged parent, guest off, sign-in restricted | **Guest button gone** |
| Child signed in on that laptop | Settings show `controlledBy: OWNER, ENFORCED`. Turning guest or open sign-in back on returned `false` |

The child's policies, extension and managed settings all worked on that parent-owned, unenrolled laptop. After sign-out, "Add Person" was greyed out. The child's failed attempts to undo the settings came in a session where the child's own policy had not loaded; ownership, not policy, is what blocks them. A guest session itself was never entered. The parent changed the settings through the Settings page's API. A powerwash would clear all of this and was not tested.

## Not repeated in the second run

Test 1 with both calls together, test 3 with a sleeping worker or no listener, the fetch interval in test 4, the WebSocket and 60 s alarm rows in test 5, the first table of repairs in test 11, the unrestricted column and the chrome://inspect and developer mode rows in test 6, `AllowedDomainsForApps` in test 8, the time zone and hand-set clock in test 11, and all of test 12.

## Not tested

Real Google accounts, Admin console push, Google refusing other domains, a school account alongside (if a child has one), homework sites, OS developer mode, powerwash, sleep and lid, Android and Linux apps, enrolment, branded ChromeOS.

## Can a countdown sit in the bar at the bottom? (29 December 2026, ChromeOS 160 image)

No. What was tried:

| Way | What shows |
|---|---|
| Web app pinned by policy, `setAppBadge(23)` | A small plain dot on its icon. No number |
| Extension popup window with an icon that changes | The shelf keeps the packaged icon |
| Notification | Adds to a count in the tray, then fades |
| Document picture-in-picture | Works: a small window at the bottom right over everything, a full-screen window too. Needs a click each time, and has a title bar and a close button |

So the countdown is drawn by each page, just above the bar.

## Rig notes for next time

- With `DeveloperToolsAvailability=2` the remote-debugging view of pages goes blank or hangs. Watch from the extension instead.
- The login helper needs `expect_policy_fetch=True` the first time an account signs in, even when keeping other profiles. Without it the account comes up **unmanaged with no extension**. This is a test flag effect, but check on a real laptop what happens if the first sign-in cannot reach policy.
- Managed extension settings need `external_policies` in the blob, which the stock orchestrator does not write. I ran `fake_dmserver` directly with a small generator built on the orchestrator's own `blob_generator`.
- Start the orchestrator before using `login.py`, which reads the server address from `/etc/chrome_dev.conf`.
- The `--extensions-update-frequency` flag had no visible effect.
- After moving the clock, delete `/var/cache/tlsdated/timestamp` before restarting `tlsdated`, or the wrong time comes back.
