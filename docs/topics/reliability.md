# When things fail: what still works, what shuts, who is told

Date: 2026-12-22. Design only. Nothing here has run on a Chromebook.

Tags: **[S#]** a page or source file I opened, listed at the end. **[model]** shown by a small alert model written for this report. **[judgement]** my call. **[test]** needs a real laptop. "Play" means leisure or fun time in the sibling reports.

## Answer

1. **Not reaching home is not a fault.** With the server down, the certificate expired or no Wi-Fi, the laptop still knows its rules and what has been used. Play carries on until it runs out. Nothing locks and nothing expires.
2. **Play shuts only when the laptop cannot trust itself:** its record of used time is unreadable, or its rules did not install properly.
3. **Homework on the family's list stays open in every failure we control.** A page the child has only *marked* as homework is not on the list and may shut. Help sites stay open always, bedtime included.
4. **A recording fault never blocks a child.** Losing a day of history is annoying. Losing the homework site is not acceptable.
5. **Build this into the shape of the rules, not into error handling.** The package installed on the laptop shuts everything except help and listed homework. Every later layer only *opens* things. When a layer breaks, it opens less, and homework is untouched.
6. **The biggest hole is the extension being gone altogether.** Its block rules vanish with it. The Google policy floor remains, but play is unlimited until somebody notices. Forced install makes this rare. It does not make it impossible.
7. **Silence is shown, never announced by itself.** Tell parents about contradictions, not absences. In the model, two ordinary weeks produce no messages at all.
8. **A dead server cannot report itself.** One tiny watcher must live outside the house.

## 1. The rule for every failure

| Question | If yes |
|---|---|
| Is it a help site? | Open. Never recorded, never mentioned in any error or alert |
| Is it on the homework list packed in the extension? | Open, until the laptop's closing time |
| Do we know the rules and the minutes used, even if they are old? | Carry on as normal |
| Do we *not* know the minutes, or did the rules fail to install? | Play shut, homework open, child told "this is not your fault" |
| Is only the recording broken? | Carry on. Note the gap |

### Rules that only open

Chrome's rule engine applies rules without our code running. Rules packed in the extension arrive with it; "dynamic" rules survive restarts and updates; "session" rules are wiped when the browser shuts or the extension updates. [S1] So:

| Layer | Holds | If it is lost |
|---|---|---|
| Packed in the extension | Shut all pages. Open help, the family's homework list as it stood at the last release, and the sign-in pages homework passes through. Help has the highest priority | **Everything opens.** See below |
| Dynamic rules | Homework and neutral sites added since, and permanent blocks | The packed homework list still opens |
| Session rules | Play sites, **only while time remains** | Play shuts. Correct |
| Google user policy | Adult sites, known side doors. Needs nothing from us | Nothing we do can break it |

**The packed layer is the keystone, so check it twice.** Chrome silently ignores a packed rule that is badly formed [S1], and skips the whole packed set if its checksum is missing [S13]. The release script must therefore prove that each packed rule is valid. At every start our code confirms the packed set is switched on. If it is not, the self-test fails and the same "shut all" rules go in as dynamic ones.

This suits `blocking.md`, where the younger band is list-only anyway. An older child on the open web gets one session rule, "open the rest". The price: after a restart, a play page may show our page for a moment before it opens [test].

Do not put help sites only in policy. Policy cannot reopen a page that our own extension has shut [judgement, test].

**One gap remains.** If our code dies in the middle of play, the "open" rule stays until the browser restarts, past bedtime too. So each play page also carries its own end time. When that passes, the page asks our code for more. The question itself should wake the code. With no answer in a minute, the page covers itself. [test]

## 2. Failure table

Help is open in every row. "Told" means a phone message; everything else is only visible on the parent page. The base case is a managed account with **no** device licence.

The verdict is about **play**. Homework on the list fails open every time.
- **Carry on:** old rules and the saved balance still apply. Neither open nor closed.
- **Fails closed:** play shuts.
- **Fails open:** play is unlimited. Only one row, and it is the one to fear. (Losing the packed rules would do the same, which is why they are checked twice.)

If our code is dead at bedtime, listed homework stays open past the laptop's closing time. I accept that: it needs our code to shut it, and a late worksheet is the lesser harm [judgement].

### The home end

| Failure | Verdict | Homework | Play | Record | Child sees | Parents |
|---|---|---|---|---|---|---|
| Server down | **Carry on** | Normal | Normal, to the end of today's time and every day after | Waits on the laptop | Nothing, unless they ask: `ask.failed` | Watcher emails the person who runs it after 1 hour |
| Certificate expired, or address broken | **Carry on** | Same | Same | Same | Same | Same, and warned well before |
| Server restored from an old backup | **Carry on** | Normal | Normal | Laptops send their minutes again | Nothing | Page says "restored" |
| Server disk full | **Carry on** | Normal | Normal | Refused first; rules, minutes and requests keep a reserve | Nothing | One message at 85% |
| Bad rules sent from our server | **Carry on** | Old rules kept | Old rules kept | Normal | Nothing | One message if stuck for 15 minutes |
| Phone messages not arriving | **Carry on** | Normal | Normal, requests wait | Normal | "No answer yet. Go and ask" | Other parent is told |

### The laptop

| Failure | Verdict | Homework | Play | Record | Child sees | Parents |
|---|---|---|---|---|---|---|
| Offline for a day, or a week | **Carry on** | Listed sites open as far as they work offline | Normal. New day at 04:00 | Kept 14 days, oldest dropped first | `sys.offline` once | "Last heard 16:52" |
| Our code stops, then restarts | **Carry on** | Normal | Normal, at most a minute uncounted | Tiny gap | Nothing | Nothing |
| New version faulty | **Fails closed** | Open | Shut | Stops | `clock.unsure` | One message in 10 minutes |
| Rules will not install | **Carry on**, else closed | Open | Previous rules kept; shut if none are sound | Normal | Nothing, or `clock.unsure` | One message |
| Extension removed or switched off | **Fails open** | Open | **Open and uncounted** | None | Nothing | See section 4 |
| Laptop reset | **Fails closed** | Open once signed in | Shut until a parent reconnects it. Then today's use returns from the server | Starts again | "Ask a grown-up to reconnect me" | Both told once |
| Laptop storage full | **Carry on** | Normal | Normal | Dropped first | Nothing | On page |
| Record of minutes unreadable | **Fails closed** | Open | Shut until the server supplies it, usually seconds | Restarts | `clock.unsure` | One message if it lasts 10 minutes |
| Clock wrong | **Carry on** | Normal | See section 5 | Dates corrected later | `sys.clock` if far out | On page. Message only if it gave a new day |
| Chrome update breaks us | **Fails closed** | Open | Shut if the self-test fails | Depends | `clock.unsure` | One message |

### Google

| Failure | What happens | Do |
|---|---|---|
| Google sign-in down, or laptop offline at sign-in | ChromeOS can use the cached password by default [S2] | Leave that setting alone |
| Google policy unreachable | Policy is loaded from the laptop's cache. If a managed session finds neither cache nor server, ChromeOS **closes the session** [S3] | First sign-in after a reset needs Wi-Fi |
| Extension taken off the forced list by mistake | Chrome uninstalls it. [S4] Its saved data goes too [S5] | Section 3 |
| The domain name lapses | Server address, and any accounts on that domain, at risk together | Auto-renew, two contact addresses, dated check |
| Admin account locked out | No policy changes. Laptops carry on | Two admin accounts, neither used daily |

## 3. Bad changes: three different things

They need different brakes.

### A. Rules from our own server

1. **The server refuses nonsense.** Every help site opens, every listed homework site opens, the sign-in pages open, and the result differs from the last version by less than a set amount. Otherwise the parent is asked again.
2. **The laptop checks again before installing.** Run the shared decision code over about 30 known addresses. Chrome's own rule tester works only for unpacked extensions [S1], so we cannot rely on it in real use.
3. **Install in one step.** Chrome applies a batch of dynamic rules completely or not at all. [S1]
4. **Read them back and compare.** Do it again at each start. If they differ, put back the last good set.
5. **Then say so.** The parent page shows "on the laptop" only after step 4.

Keep the last good set. Versions only go up, except that a server restored from backup announces a new "era", which laptops accept. Without that, a restored server at version 12 would be ignored for ever by laptops at version 14.

### B. A new version of the extension

- **Releases go to a parent test account first, for two days, then to one child, then to any others.** Never on a school evening.
- **Self-test at every start:** storage reads and writes, rules match, alarms exist, all packed files present. Missing files were how the old build failed unnoticed.
- **A tiny starter file that almost never changes.** Code that crashes as it loads cannot report that it crashed; the server would see only silence, which we have promised not to act on. So the starter loads everything else inside a catch. If loading fails, it clears the play rules and sends the "self-test failed" heartbeat itself. [judgement, test]
- **Three failed starts in a row means safe mode:** clear the play rules, keep homework, keep asking for an update.
- **Alarms and session rules are wiped by an update.** [S1, S6] Put both back at every start, not only at install.
- **A busy extension may never update.** Chrome waits until our code is idle or the browser restarts [S7], and a live connection may keep it busy. When an update is ready, reload while the screen is locked, or within 24 hours.
- **Going back means a higher number with old code.** Chrome compares version numbers. Never change saved data in a way the previous version cannot read.
- The Web Store offers a rollback that goes live within a minute without review. [S8] But an ordinary fix may wait days, sometimes weeks. [S9] That supports the self-hosting choice in `security-privacy.md`.

**One change to that choice.** If the update file lives only on the home server, a laptop reset while the server is down cannot get the extension at all. Put a copy on a dull static web host as well. The file is signed, so the host need not be trusted.

### C. A mistake in Google Admin

Usually lands in minutes, may take a day. [S10] So a mistake can be slow to appear *and* slow to undo.

- Change a parent test account first, look at `chrome://policy`, then the children.
- Keep a dated note of every value. Few settings, rarely touched.
- **Never use `*` in the block list while learning.** One slip there shuts homework, and our extension cannot fix it.
- The bad case is losing the forced install. Everything needed to recover must be elsewhere: minutes and rules on the server, server address in policy. When it returns, a parent approves it again.

## 4. Knowing it is alive

### The heartbeat

Every minute while awake and online. One small message, from a laptop a parent has approved. (A laptop nobody has approved cannot send one. See "After a reset".)

| Field | Why |
|---|---|
| Installation ID, running number | A new ID means a reset. A lower number means a copy or a restore |
| Rules version in force, and whether read-back matched | "Set at 17:02, on the laptop 17:03" |
| Extension and Chrome versions | Stale or newly changed |
| Self-test: ok or which part failed | The useful alarm |
| Laptop time | Clock fault |
| Items waiting, space used | Storage fault |

No site, title or kind of page. It is the same size and shape during a help visit. The reply carries the server time, the wanted rules version and any extra time. The laptop's own key proves who sent it (`security-privacy.md`).

The server judges. The laptop never reports its own death. The old build tried that and it could not work (`findings/old-extension-enforcement.md`).

### What the server can conclude

| Seen | Means | Action |
|---|---|---|
| Nothing | Lid shut, no Wi-Fi, or gone | Show the time. No message |
| Nothing for three **school days**, with the server up | Unusual | One message, once |
| New installation ID | Reset, or account removed and added | Both told at once |
| Old rules for 15 minutes while online | Fault | One message |
| Self-test failing for 10 minutes | Fault | One message. If all laptops, only to the person who runs the server |
| Laptop back, and Chrome's own history has visits from the silent time | Used without our rules | Both told, from 10 minutes up |

That last row is the best cheap evidence of a dead extension, and needs no licence. Chrome's history can say whether a visit happened on this laptop. [S11] The laptop works out **only a number of minutes** and sends nothing else. Help visits are removed first and never mentioned. It cannot see guest mode or another account. It needs the history permission, and history deletion switched off by policy. Build it second. [test]

Two extras, both optional: the home router seeing the laptop busy while we hear nothing (home only, as `bypass.md` says), and Google's active-time report (enrolled laptops only).

**Say it kindly.** "Ben's laptop was used for 40 minutes without our rules. This is often a fault. Check together." No automatic penalty, ever.

### After a reset

`security-privacy.md` gives each laptop its own key, approved by a parent, and keeps the joining door shut. So a wiped laptop cannot send a heartbeat, and nobody would hear about the reset. One small opening fixes that:

- The new installation may **knock**: "installation X, household tag Y, not joined". The server answers "not joined" and nothing else.
- The first knock from each new ID tells both parents: "A laptop is asking to rejoin. It may have been reset." The tag is not a secret, so treat a knock as a hint, not proof, and cap it at one message a day.
- Until a parent approves it, only the packed rules apply: help and homework open, play shut.
- After approval, today's minutes come back from the server. A reset never refunds time.
- With the server down, no knock arrives. It is reported when the server returns.

### Crashes

- If our code's process dies, Chromium resets its worker state and leaves the extension loaded, as I read it. [S12] So block rules should remain, and the next alarm should start it. [test]
- If the *extension* is unloaded for any reason, Chromium drops its block rules. [S13]
- Chromium reloads forced extensions about three seconds after a crash, but the code I read is tied to extension pages, not clearly to modern background workers. [S14] Do not count on it. [test]

## 5. Clock

`time-policy.md` owns the clock rules, and I would not change them: UK time whatever the laptop says, never run backwards, server time wins. What matters here:

- ChromeOS corrects its own clock from Google when online, even if it is so wrong that certificates look invalid. A flat battery can reset it. [S15] So a wrong clock is usually innocent and usually short.
- Our code cannot carry a steady timer across restarts: it starts again with each worker [S16], and may stop in sleep [S17]. Save the last trusted time every minute.
- **Backwards:** no extra time. Carry on.
- **Forwards while offline:** looks exactly like a laptop that was asleep. It can buy a new day. Accept it, correct it on return, and tell parents only if a new day was gained. Turn off the two manual ways to set the clock by policy (`bypass.md`).
- The time zone lock is a *device* setting [S18], so without a licence the fixed UK zone does that job.
- **In-person code, when built: use a counter, not a clock.** Such codes work when the laptop's time is wrong. The standard covers a counter that has drifted, and recommends slowing down wrong guesses. [S19]

## 6. Storage

**Laptop.** Minutes and history must never share a queue or a limit. In the old build, successful upload emptied the same list the daily limit was worked out from, which would have refunded the time.

| Store | Keep | When space runs out |
|---|---|---|
| Rules, last good rules, last trusted time | Always | Never dropped |
| Minutes | Until the server has them, then 14 days. Plus a second copy of today's total | Not dropped. They are tiny: about 1 MB a week at the very worst [estimate] |
| History waiting to go | 14 days | Oldest first |

Chrome's extension storage stops at 10 MB unless we ask for the unlimited permission, and a write over the limit fails. [S5] Ask for it, set our own cap near 50 MB, and treat every failed write as real, not "non-critical".

**Server.** Clear old history nightly. At 85% send one message. At 95% refuse history only. If SQLite is chosen: a full disk raises an error that may undo the whole transaction [S20], so handle it and carry on answering rule requests. Its fast mode (WAL) does not work on a network drive [S21], which is an easy mistake when the server runs in a container. Copy it with the online backup method, not by copying the live file [S22].

**Rebuilding a dead server** must be possible from the last nightly backup plus the laptops, which still hold current rules and recent minutes. Prove it once before relying on it, then once a term.

## 7. Watching without nagging

Google's own reliability guide says every alert should need action, and that people start ignoring alerts that come too often. [S23] That applies double to parents.

**The outside watcher.** Every five minutes the server tests itself: save and read a value, fetch its own public address, check that phone messages are leaving. Only if all pass does it ping a watcher elsewhere. An hour of silence sends an email. A half-broken server therefore goes quiet and is noticed. Anything on the same machine, such as a home automation system if a household has one, would die with it, so it cannot be the watcher.

[Healthchecks.io](https://healthchecks.io/pricing/) lists a free plan with 20 checks [S24] and works by expected time plus grace period [S25]. It is one option; a script on any machine outside the house would do. The ping carries nothing about the family. A parent must open the account. `security-privacy.md` allows outgoing traffic only to phone message services, so add this one address.

**The full list of messages**

| Message | To | Wait | At night |
|---|---|---|---|
| Laptop was reset | Both | None | 07:00 |
| Laptop used without our rules | Both | None | 07:00 |
| Clock gave a new day | Both | None | 07:00 |
| Rules stuck / self-test failing | Both; keeper only if every laptop | 15 / 10 minutes | 07:00 |
| Silent three school days | Both | n/a | 07:00 |
| Certificate renewal late, then again under 3 days | Keeper | None | 07:00 |
| Disk 85%, no backup for 3 days | Keeper | 1 hour / none | 07:00 |
| One phone not receiving | Other parent | 1 hour | 07:00 |
| Home server silent | Keeper, by email | 1 hour | Email any time |

"Keeper" is whichever parent runs the server. The keeper rows are **new**: `parent-ux.md` allows six kinds of notification and has no place for household plumbing. I suggest a seventh kind, silent, to the keeper alone.

**Manners**
- One message per problem, however long it lasts. Only the certificate gets a second.
- A problem ends after 30 clear minutes, and only a laptop we can hear can end its own.
- Anything found and mended overnight is never sent.
- The parent page has one line per laptop and one for home: "All well, checked 2 minutes ago".

**Dated jobs, in a calendar rather than the software:** domain renewal, laptop update end date, any licence or trial end, signing key copies (both still readable), restore test each term, and the calendar running out.

**Certificates now need care.** Let's Encrypt stopped sending expiry emails in June 2025. [S26] Its ordinary certificates drop from 90 days to 64 on 10 February 2027, and to 45 in February 2028. It warns that a fixed 60-day renewal will not be enough. [S27] Renew when a third of the life is left [S28], and warn at about a fifth.

### What the alert model found

A small program plays out 22 situations minute by minute, covering every row in the message list. All pass. Some of the counts:

| Situation | Messages |
|---|---|
| Two ordinary weeks; lids shut all weekend; holiday week offline; patchy Wi-Fi | 0 |
| Server down six hours by day | 1 email |
| One laptop never takes new rules, all week | 1 |
| Bad release on every laptop, four days | 1, or 2 if used at different times |
| 45-day certificate never renewed | 2 |
| Eight-minute hole while an update loads | 0 |
| 40 minutes used without our rules, found at 22:00 | 1, at 07:00 |

It caught four faults in my drafts, all fixed:
1. **A shut lid counted as "problem solved"**, so the same fault was announced every evening: five messages in a week.
2. **A server that had been dead for a week blamed the laptops** for being silent. Days when the server was down no longer count.
3. **A one-off event seen late at night was forgotten by morning.**
4. **A slightly fast clock raised an alarm overnight**, because the last reading from a shut laptop was still being judged.

It tests the logic only, with invented timelines.

## 8. What to do when it happens

| You see | Do |
|---|---|
| "Home server silent" | Nothing urgent. Laptops keep their rules. Restart it tonight |
| "Play is shut because our add-on has a fault" | Homework works. Restart the laptop. If still broken, send the previous version with a higher number |
| "Laptop was reset", and it was not you | Wipe it, sign in as the parent **first**, guest off, limit sign-in, then add the child (`bypass.md`) |
| Homework site shut by mistake | Parent page, "this is homework", "always". If the server is also down, use another device tonight |
| Everything is broken and it is bedtime | Take the laptop. This is allowed |

## 9. Tests on one real laptop

Do these before any second feature.

1. Unplug the server for a full evening. Play ends on time, homework opens, "ask" says it did not send.
2. Wi-Fi off, restart the laptop, sign in. Same result. Leave it a day and a night.
3. Restart with a play tab open and no time left. It never shows.
4. End our process mid-play (parent account). Rules hold. Time from kill to next heartbeat?
5. Break the main code so it crashes as it loads. Play shut, homework open, message in 10 minutes.
6. Send a rule set that shuts a help site. Refused by the server. Force it past; refused by the laptop.
7. Hold the live connection open all day and publish an update. When does it arrive?
8. Take the extension off the forced list in a **test account**. What still blocks? Put it back. Are today's minutes right?
9. Fill extension storage. Minutes still save.
10. Expired certificate on a test address. Same as test 1.
11. Move the clock a day each way while offline, then reconnect.
12. Restore last night's backup. Laptops accept new rules, no time refunded.
13. Hotel-style sign-in page: can the laptop get online with our rules on?
14. Visit a help site during tests 1, 4 and 9. No trace in heartbeats, gaps, logs or messages.

**Pass mark for a month at home:** no homework site shut by a fault, no false "problem" message, and every real fault noticed by the system before a child reports it.

## 10. Build order

**First version:** rules that only open; saved minutes and rules; install, read back, last good; heartbeat with self-test and the starter file; new-installation message; outside watcher; "last heard" on the parent page; nightly backup.
**Second:** page end times if test 4 shows they are needed; history evidence; safe mode after three failures; counter-based in-person code.
**Not building:** a second server, failover, live metrics charts, automatic lock when silent, any alert on silence alone.

Without a licence, a removed extension or a reset is noticed, not prevented. **If enrolled:** resets and developer mode are closed, Google's own active-time report gives independent evidence, and the restriction schedule can be a hard backstop. That schedule closes the session and blocks sign-in [S29], which shuts help sites too. It breaks the "help always open" promise, so use it late at night or not at all. On enrolled laptops ChromeOS can restart itself after an update, but only from the sign-in screen [S30], so ask for one weekly restart either way.

## 11. Points to settle with the sibling reports

| Where | Issue | Suggestion |
|---|---|---|
| `time-policy.md` O6 | With no rules yet, it gives 60 minutes of play. A reset would then earn 60 minutes each time | No play until a parent has joined the laptop. Homework and help open |
| `security-privacy.md` | A wiped laptop has no key, and the joining door is shut, so a reset could go unheard | Allow the "knock" in section 4, and nothing more |
| `security-privacy.md` | Leaves out the history permission | The "used without our rules" evidence needs it. Decide together with `oversight.md`, which wants it too |
| `blocking.md` | An older child on the open web gets the filtered web if our code dies | Here a dead *worker* gives list-only until it recovers. Only a removed *extension* gives the filtered web |
| `bypass.md` | Sends a note after 10 quiet minutes with a busy laptop on home Wi-Fi | Show it on the page first. Promote to a message only if a month of data has no false ones |
| `security-privacy.md` | Update file on the home server only | Add a signed copy elsewhere |
| `parent-ux.md` | Six kinds of message | Add the seventh, to the keeper |

## 12. Not confirmed

- Everything marked [test], above all how a crashed worker behaves on ChromeOS, and whether a page's question wakes it.
- What works offline in Google Docs, and whether it needs an extra Google extension that our "block all extensions" setting would refuse. Google's help pages were refusing automated reads, and I did not try to get round that. **Check this before relying on the laptop away from home.**
- What ChromeOS deletes when the laptop's own disk is nearly full.
- Whether a policy change that fails to parse is ignored or partly applied.
- Domain expiry rules differ between endings. The ICANN page I read covers generic names, where a lapsed name may have a 30-day redemption period. [S31]
- Thresholds (10 minutes, 15 minutes, one hour, 85%, three school days) are judgement. Review after a month.
- Storage caps are estimates.

## Sources

Opened 22 December 2026 unless noted. Chromium links are fixed to one commit of the main branch, which is newer than what a laptop may run.

- S1 Chrome, declarativeNetRequest: https://developer.chrome.com/docs/extensions/reference/api/declarativeNetRequest
- S2 Offline sign-in policy: https://github.com/chromium/chromium/blob/e3ffca135ed9a1a80b821b8ecc1d8195938df09d/components/policy/resources/templates/policy_definitions/Gaia/GaiaOfflineSigninTimeLimitDays.yaml
- S3 ChromeOS user policy loading: https://github.com/chromium/chromium/blob/e3ffca135ed9a1a80b821b8ecc1d8195938df09d/chrome/browser/ash/policy/core/user_cloud_policy_manager_ash.h#L79-L103
- S4 Forced install list: https://github.com/chromium/chromium/blob/e3ffca135ed9a1a80b821b8ecc1d8195938df09d/components/policy/resources/templates/policy_definitions/Extensions/ExtensionInstallForcelist.yaml
- S5 Chrome, storage: https://developer.chrome.com/docs/extensions/reference/api/storage
- S6 Chrome, alarms: https://developer.chrome.com/docs/extensions/reference/api/alarms
- S7 Chrome, extension update lifecycle (2025-09-08): https://developer.chrome.com/docs/extensions/develop/concepts/extensions-update-lifecycle
- S8 Chrome Web Store rollback: https://developer.chrome.com/docs/webstore/rollback
- S9 Chrome Web Store review times: https://developer.chrome.com/docs/webstore/review-process
- S10 Google Admin user settings: https://support.google.com/chrome/a/answer/2657289?hl=en (read from a copy saved the same day; my own request was refused)
- S11 Chrome history API, isLocal: https://github.com/chromium/chromium/blob/e3ffca135ed9a1a80b821b8ecc1d8195938df09d/chrome/common/extensions/api/history.json#L75
- S12 Worker process exit: https://github.com/chromium/chromium/blob/e3ffca135ed9a1a80b821b8ecc1d8195938df09d/extensions/browser/service_worker/service_worker_task_queue.cc#L276-L295
- S13 Block rules removed on unload: https://github.com/chromium/chromium/blob/e3ffca135ed9a1a80b821b8ecc1d8195938df09d/extensions/browser/api/declarative_net_request/rules_monitor_service.cc#L651-L689
- S14 Forced extension restart: https://github.com/chromium/chromium/blob/e3ffca135ed9a1a80b821b8ecc1d8195938df09d/chrome/browser/background/background_contents_service.cc#L771-L787
- S15 ChromiumOS timekeeping (says current to release 120; read from a saved copy, address checked): https://www.chromium.org/chromium-os/chromiumos-design-docs/timekeeping/
- S16 MDN, timeOrigin in workers: https://developer.mozilla.org/en-US/docs/Web/API/Performance/timeOrigin
- S17 MDN, performance.now and sleep: https://developer.mozilla.org/en-US/docs/Web/API/Performance/now
- S18 Time zone policy, device only: https://github.com/chromium/chromium/blob/e3ffca135ed9a1a80b821b8ecc1d8195938df09d/components/policy/resources/templates/policy_definitions/DateAndTime/SystemTimezone.yaml
- S19 RFC 4226, counter-based codes, sections 7.3 and 7.4: https://datatracker.ietf.org/doc/html/rfc4226
- S20 SQLite, transactions: https://www.sqlite.org/lang_transaction.html
- S21 SQLite, WAL: https://www.sqlite.org/wal.html
- S22 SQLite, online backup: https://www.sqlite.org/backup.html
- S23 Google SRE book, monitoring: https://sre.google/sre-book/monitoring-distributed-systems/
- S24 Healthchecks.io pricing: https://healthchecks.io/pricing/
- S25 Healthchecks.io, period and grace: https://healthchecks.io/docs/configuring_checks/
- S26 Let's Encrypt, expiry emails ended: https://letsencrypt.org/2025/06/26/expiration-notification-service-has-ended
- S27 Let's Encrypt, 90 to 45 days: https://letsencrypt.org/2025/12/02/from-90-to-45.html
- S28 Let's Encrypt, when to renew: https://letsencrypt.org/docs/integration-guide/
- S29 Device restriction schedule: https://github.com/chromium/chromium/blob/e3ffca135ed9a1a80b821b8ecc1d8195938df09d/components/policy/resources/templates/policy_definitions/Miscellaneous/DeviceRestrictionSchedule.yaml
- S30 Restart after update: https://github.com/chromium/chromium/blob/e3ffca135ed9a1a80b821b8ecc1d8195938df09d/components/policy/resources/templates/policy_definitions/DeviceUpdate/RebootAfterUpdate.yaml
- S31 ICANN, domain renewal: https://www.icann.org/resources/pages/domain-name-renewal-expiration-faqs-2018-12-07-en

Sibling reports used: homework-model, time-policy, blocking, bypass, child-ux, parent-ux, security-privacy and oversight; and, from `findings/`, platform-apis, platform-enrolment (with their verifications), old-extension-enforcement and osm.
