# Plan: hearing early when a Chrome change breaks Leftajar

## Verdict: BUILD, but only the small version

Two short facts in the laptop's report, one Google setting, a look after each Chrome update, and ten minutes of reading a month. £0. Nothing dated 2026 to 2028 was found that breaks Leftajar on a Chromebook, so nothing bigger is justified.

- **Never:** the weekly script of ten source checks. It would have missed most of the changes we already know of.
- **Wait:** the settings self-check with `chrome.enterprise.policy`. Its documentation page is missing and we could not find it in the code.
- **Not here:** the ChromeOS VM check. It belongs to `../test-lab/`.

Written 22 December 2026. Nothing was run. **PROVEN** = read in source code, ours or Chromium's. **DOCUMENTED** = a vendor page says so. **GUESS** = reasoning. Links were opened that day; "live" pages carry no date.

## What you need to know first

- Leftajar is a self-hosted replacement for Google Family Link: a Chrome extension put on Chromebooks by policy from our own address, a home server and a parent web page. It takes one picture a minute. The laptops are not enrolled, so we **cannot** hold back a Chrome version.
- **Which file wins:** For the VM, `../test-lab/PLAN.md` beats this plan. For Googlebooks (Google's new Android-based laptops), use `../aluminium-os/PLAN.md`.
- Big removals come with years of notice. Small tightenings come with weeks, or none. So finding out the same day matters more than predicting.
- Playing out the evening Chrome changes turns up two patches. These, one that raises an alarm when we cannot look inside pages and one that catches a failure in the toolbar sign, matter more than anything here. Neither was in `leftajar/` when this was written.

**Corrected since the research.** Do not repeat these:

| Do not say | Say |
|---|---|
| ChromeOS 160 follows computers by about two weeks | It may reach laptops from **about 5 to 22 January 2027**. GUESS, from the last three releases (`../test-lab/PLAN.md`) |
| The VM sees features Google turns on from afar | Not by default. `--variations-server-url` may allow it: untried |
| The free account is the second largest risk | Low. Google's table includes user policies in Cloud Identity Free. DOCUMENTED ([editions](https://docs.cloud.google.com/identity/docs/editions), live). The [2027 change page](https://support.google.com/chrome/a/answer/18978602?hl=en) (live) still does not name that edition |
| Have the account set up before the first quarter of 2027 | No deadline. New customers get the free Starter edition. DOCUMENTED (same page) |

## The smallest useful version

1. **Safe Browsing locked at standard,** before a real child.
2. **The laptop says its main Chrome version and its kind of system.**
3. **One laptop first** after each Chrome update, and look at its pictures.
4. **A monthly read** of three pages.

**Why number 1.** With *enhanced* Safe Browsing on, Chrome gathers file details from every extension that is not from its store. Policy installs are not left out of that gathering. If Google answers "malware", Chrome blocks the extension, and we saw no exemption in the files read. PROVEN, not seen happening ([gathering](https://github.com/chromium/chromium/blob/main/chrome/browser/safe_browsing/extension_telemetry/extension_telemetry_service.cc), [verdict](https://github.com/chromium/chromium/blob/main/chrome/browser/extensions/extension_telemetry_service_verdict_handler.cc), [blocking](https://github.com/chromium/chromium/blob/main/extensions/browser/extension_registrar.cc), live). A child can turn enhanced on unless a policy stops them. PROVEN ([policy file](https://github.com/chromium/chromium/blob/main/components/policy/resources/templates/policy_definitions/SafeBrowsing/SafeBrowsingProtectionLevel.yaml), live). A wrong verdict is unlikely. GUESS.

## What must be proven first, and how

None of this holds up writing the code. **P1 to P4 must pass before a real child depends on Leftajar.** Pretend child only.

| # | Question | How | Pass |
|---|---|---|---|
| P1 | Does Leftajar survive 158 to 160? | In the VM, with these images: R158-16868.42.0, then R160-16905.17.0. If a joined profile cannot be moved, say so and do P4 with 20 pictures waiting | Still joined, all 20 waiting pictures arrive, a new one within 2 minutes |
| P2 | Does the Safe Browsing lock hold? | Real Chromebook: `chrome://policy`, then `chrome://settings/security` | Policy shows `1` and OK. Standard is chosen and cannot be changed |
| P3 | Are both facts right? | Real Chromebook, beside `chrome://version` | The main number matches. The database has `cros` |
| P4 | Does it work on a real laptop's Chrome? | Real Chromebook, on the version it has now, and again when 160 arrives: "After Chrome updates" below | Both windows pictured and readable. No new prompt or warning |
| P5 | Do real settings still arrive? | Now, and again in April 2027: change one harmless setting for the pretend child, press **Reload policies**, note the minutes | Within 24 hours, Google's own limit |

The VM uses Google's **test** policy server and a made-up user. A pass there says nothing about the real account, so P2 to P5 need a real Chromebook and a parent.

## Steps, in order

**1. Parent, five minutes a laptop.** Record model, Chrome version and update end date, exactly as `../aluminium-os/PLAN.md` describes. Look only: do not accept "extended updates", which cannot be undone.

**2. Agent: INSTALL.md.** In `leftajar/INSTALL.md` and the trial copy's guide, add to the table under "The settings around it". If the row is already there, only add the reason.

```diff
+| Safe Browsing protection (search the settings page for it) | Standard, and the user may not change it | `SafeBrowsingProtectionLevel` | `1` | A child cannot turn warnings off. **Never `2`:** it tells Google more about browsing, and lets it switch off an extension from outside its store |
```

The console's exact words are a GUESS. Trust `chrome://policy`. It must be mandatory, not "recommended". In "Before a real child", also add: "Do not turn on Google's reporting of extension events. It starts the same gathering." PROVEN (first source above).

**3. Parent:** set it on `Trial` in Google Admin, then P2. Then set it on the shared `Leftajar` unit and see **Inherited** on each child's unit before moving an account there. 

**4. Agent: INSTALL.md again.** Add "After Chrome updates". In short: restart **one** laptop. Open a Google document for three minutes, then a school site beside it for three more. Both must show on the phone. Then restart any other. If the first fails, leave the others alone and do **not** undo Leftajar: the old one meets the same new Chrome.

**5. Agent: check those two patches are in.** `grep -rn "blindMinutes" leftajar --include='*.ts' --exclude-dir=node_modules` shows the first. For the second, see whether `showState` in `sign.ts` catches a failure. If not, do them first: without the first, a Chrome that stops us looking inside pages raises no alarm. Its privacy paragraph must be shown to the parents first.

**6. Agent: the two facts, in one release.** Code moves, so find the places first:
`grep -rnE "Heartbeat = |heardFrom|laptopLine|const notice|LaptopView = |const migrations" leftajar --include='*.ts' --exclude-dir=node_modules`

| File | `chrome` | `os`: `../aluminium-os/PLAN.md`, step 4 |
|---|---|---|
| `contract/src/laptop.ts`, `Heartbeat` | `z.string().max(10).optional().catch(undefined)` | `z.string().max(20).optional().catch(undefined)` |
| `extension/src/send.ts` | The number after `Chrome/` in `navigator.userAgent` | `getPlatformInfo()`, given one second, left out if it fails |
| `server/src/db.ts` | One **new** migration: `chrome TEXT`, `chrome_since INTEGER`, all may be null | `os TEXT` in the same migration |
| `server/src/laptops.ts` | Written only when present and changed, with the time | Written every time, null if absent |
| `contract/src/views.ts`, `LaptopView` | `chrome` and `chromeSince`, may be null | `os`, may be null |
| `parent/src/parent-page.ts` | "Chrome: 162, first seen Tuesday 5 January at 07:41" | Only for `android`: "This laptop has changed system. Pictures and time may be wrong." |
| `contract/test/wire/` | A new sample for the new version. Never edit an old one | The same file |

- **The child is told in the same release,** out loud and in small print on their own pictures page, not in `notice`, which is full: "It tells your grown-ups which version of Chrome it has, and what kind of system."
- "First seen", not "since": a laptop may update while away. Never say that one thing caused the other.
- The browser name is identical on a Googlebook, so only `os` can show a move. DOCUMENTED ([Google, 5 October 2026](https://developer.chrome.com/docs/extensions/how-to/googlebook)). It is a label, not an alarm: a move may simply go silent.

**7. Monthly, ten minutes, a parent or an agent they ask.** [ChromeOS release notes](https://support.google.com/chrome/a/answer/10314655?hl=en), which run late; [ChromeStatus, search "extension"](https://chromestatus.com/api/v0/features?q=extension&num=100), comparing entry numbers with last time; and the 2027 change page above, until April 2027. Look for: screenshots, extensions from outside the store, extension workers, managed accounts, home network. Write down one dated line, even if it is "nothing new".

**Dates.** ChromeOS betas: 162 on 19 January, 164 on 16 February, 166 on 16 March 2027. DOCUMENTED ([calendar](https://chromiumdash.appspot.com/fetch_milestone_schedule?mstone=160&n=8), live). They give about two weeks' warning (test-lab). Test on them only as that folder says: by hand, no timer yet.

### Rules for anyone changing Leftajar

- Never serve the update file or the extension through a redirect or a sign-in page. Chrome refused redirects for a week in April 2026. PROVEN ([7 April](https://github.com/chromium/chromium/commit/04fad698246e), [undone 14 April](https://github.com/chromium/chromium/commit/cd7e0b71e0f3)).
- Only the extension's own code may talk to home, never a script inside a page.
- Do not raise `minimum_chrome_version` without checking every laptop.

### If a Chrome update does break it

Tell the parents the same day. Mend, try on `trial`, release. Homework stays usable meanwhile. If it cannot be mended within about a week, go back to the old accounts and Family Link. Do not rush to a store listing: it might mean a new extension identity, so every laptop joins again and waiting pictures are lost. GUESS.

## Tests that would fail today

From reading `leftajar/`, not from running it. They belong to step 6. Run `npm run check` afterwards. The `os` tests are listed in `../aluminium-os/PLAN.md`.

- `contract/test/wire.test.ts`: the new sample keeps `chrome` and `os`. Today both are dropped, so the comparison fails.
- `extension/test/worker.test.ts`: with a browser name holding `Chrome/160.0.0.0`, the report carries `160`. With no such part it still goes, without `chrome`.
- `server/test/access.test.ts`: report 158, then 160 a day later, then 160 again. The view says `160`, first seen at the second report. A report with no `chrome` changes nothing.
- `parent/test/pages.test.ts`: the Chrome row shows when known and is absent when null. The child's pictures page names both facts; `notice` is unchanged.

**Must be changed:** `access.test.ts` compares a whole laptop view with `toEqual`, so it breaks until the new fields are added there.
**Guards that pass before and after:** the 0.1.0 sample is accepted; `chrome: 7` and an `os` 500 letters long never refuse a report. A refused report would also stop updates.

## Parent decisions

1. Lock Safe Browsing at standard? Our advice: yes.
2. Is it all right to send the Chrome version and kind of system home, and tell the child?
3. Who restarts the first laptop after an update, about every four weeks?
4. Ask Google whether Cloud Identity Free keeps user policies after the 2027 change?

## Cost, privacy and undo

- **Money:** £0 to run: two short words in each report. If Google ever ended free user policies, the known alternative is £5.90 a child each month before tax. Whether that plan promises Chrome policies is not clear. Buy nothing now.
- **Effort:** hours for the code and text. For a parent, minutes for the setting and minutes every four weeks. GUESS.
- **Privacy:** two more facts go home, about the laptop and not the child. Nothing about any page. The lock *reduces* what Google gets: with enhanced on, each picture we take is noted for Google's report, with the page's address. PROVEN ([code](https://github.com/chromium/chromium/blob/main/chrome/browser/safe_browsing/extension_telemetry/tabs_api_signal_processor.cc), live).
- **Undo the setting:** clear it in Google Admin.
- **Undo the facts:** `npm run undo` in `release/` sends the older extension. Keep the database columns and hide the rows in a new server version: an older server refuses a newer database. PROVEN, `openDatabase`.

## When to stop

- **Finished** when P1 to P4 pass and the facts are on the parent page. After that only the update look, P5 in April and the monthly read remain.
- Drop the monthly read if it has changed nothing we do by the end of 2027. Keep the look after each update: it catches every cause.
- Stop if someone proposes a feed, a dashboard, an AI that reads commits, a second way of taking pictures kept ready, or an alarm for long "Not pictured". The last would point at a child seeking help.
- Leave `os` out if it needs more than the table above. Silence already covers the worst case.
- **Look again at the self-check** only when Google publishes a page for `chrome.enterprise.policy` ([announced 9 December 2026](https://chromestatus.com/feature/5203082219749376)).
- **Write a new plan** if Google announces an end to policy installs from outside its store on ChromeOS, ties screenshots to a paid product, or ends user policies in the free edition.
