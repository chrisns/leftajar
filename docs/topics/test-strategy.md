# Proving it works: test strategy and real-laptop checklist

Date: 22 December 2026. Nothing here has run on a Chromebook, a ChromeOS virtual machine or a managed account.

Labels: **[n]** a page or source file opened today, listed at the end. **[ran]** I ran it today, on a desktop computer, with no ports opened. **[sibling]** from another report in this set. **[judgement]** mine. **[test]** unproved until the laptop says so.

## 1. Answer

1. **Only a person at a real Chromebook can mark a laptop feature done.** Last time about 780 extension tests passed, and there was no record of anyone running the thing on a Chromebook [sibling: why-failed, old-extension-enforcement]. Each side had been tested against a pretend copy of the other.
2. **Start with a throwaway probe, not the product.** A tiny extension can answer the platform questions that would sink the design: does forced install hold, do rules survive, does it wake after sleep? Those rows are marked **P** below. Do them before building features.
3. **Automated browser tests are necessary and prove less than they appear to.** Playwright loads an *unpacked* extension. That copy can be removed, gets no real policy install and never exercises our update route. No green Playwright run says anything about whether a child can remove it.
4. **A virtual machine is useful for the middle layer. It cannot replace the laptop.** It can avoid wiping anything while we develop. It cannot show lid, battery, real sign-in, reset or ownership.
5. **Most of the checklist should need no wipe [test: A1.2].** Add a managed *test child* as another person on the Chromebook. Wiping is left to the end, and the only rows that need it are about ownership, licences and resets.
6. **Three gates:** probe passes; one laptop passes the checklist; one child completes five school days. Nothing new is built between the second and third.

## 2. What each level can and cannot prove

| Level | What runs | Can prove | Cannot prove |
|---|---|---|---|
| **1. Rules** | The decision code alone, with a time passed in | Right answer for every case, day, clock change and grant | That Chrome calls it, or that anything is shut |
| **2. Browser** | The *built* package in Playwright's Chromium, with the real server | Block rules, open tabs, saved minutes, worker restarts, pages, messages both ways | Forced install, removal, updates, sleep, anything ChromeOS |
| **3. Policy** | Chromium or Chrome for Testing on Linux with a policy file | Forced install, managed settings, policy floor, update file **[test]** | A child account, Google's delivery of policy, ChromeOS |
| **4. ChromeOS stand-in** | ChromiumOS in a virtual machine, or Flex on a spare PC | ChromeOS windows, shelf, notifications, many settings | See section 7 |
| **5. Real laptop** | A family's Chromebook, one test child | The product | Whether the children accept it |
| **6. Real week** | One child, five school days | That it can do the job of Family Link for that child | |

**A result only counts at the level where it ran.** The parent page and every report should say "level 2 passed", never "tested".

### What I showed today [ran]

The browser was Chrome for Testing 151 on a desktop computer, driven over a pipe. Playwright itself was not installed, so its wrapper is untested. The laptops will be on a later version.

| Question | Result |
|---|---|
| Can the background worker be killed on demand? | Yes, two ways: closing its target, and `ServiceWorker.stopAllWorkers` from an ordinary extension page's session |
| Does an alarm start it again? | Yes. Saved count went from 2 to 5. The in-memory count restarted, with a new start ID. The 2 second alarm I used fired on time in this unpacked copy, faster than the 30 second minimum the platform report gives for this version, so it says nothing about timing once installed properly |
| Does a message from a page start it again? | Yes, with a new start ID |
| Do block rules work with the worker dead? | Yes. Our page appeared and the worker stayed dead |
| Does a fake clock in a page reach the worker? | **No** |
| Does faking the clock *inside* the worker move Chrome's alarms? | **No** |
| Does calling the alarm handler directly with a fake time work? | Yes |
| Does a debugger keep the worker awake? | **Yes.** Attached, it was still alive after 40 seconds idle. 45 seconds after detaching it had stopped |
| Can policy be tried without an account? | Partly. `chrome://policy/test` applied a URL block and delivered managed settings to our extension |
| Can that page force-install our own package? | **No.** It marked the entry blocked, because the computer is "not detected as enterprise managed". The source shows this page applies that filter on Linux and ChromeOS too [18, 19] |

## 3. Rules against repeating 2025

| What went wrong | Guard, enforced by the build |
|---|---|
| Both sides tested against mocks | Extension and server share one test that uses the real server and real package. No mock may stand in for our own other half |
| Files injected that the build never made | Test the packaged file, never the source folder. Open every page in it and fail on any console error |
| Placeholder sign-in ID, made-up children | Fail the build if the package contains `MOCK_`, `YOUR_CLIENT_ID`, `TODO` or `placeholder` |
| 179 tests that asserted `true` | Each safety rule has a planted bug that must turn its test red |
| Automated checks with no runs on record | "No tests ran" is a failure. The release page shows when each level last ran |
| Stories closed with checks unticked | A laptop row is done only when its evidence file has a date, version and a person's initials. An agent may prepare the row but may not sign it |
| Two different server addresses | One setting, and a test that reads it back from the finished package |
| Parent's save was refused by the server's own rules | Every parent button is pressed in a browser test, and the new value is read back **from the laptop side** |

Retries: a failed kill, clock or blocking test stays failed. Save the random seed, so it can be replayed. Never re-run until green.

## 4. Level 1: rules and a simulated school week

Reuse what exists: the 94 time cases, the homework model, the blocking cases, the privacy checks and the alert model. When product code replaces a model, the same cases move across unchanged.

**One rule makes everything else possible:** no code reads the clock directly. It asks `now()`, which tests can replace. The alarm handler is an ordinary function a test can call.

### The week

I wrote one week as a script and ran it over the time model [ran]. The expected figures were written before the first run.

| Day | What happens | Fun | Homework | "For homework" tap |
|---|---|---|---|---|
| Mon | Game, homework, document beside YouTube, game until it stops, more homework at zero | 60 | 45 | 0 |
| Tue | Game, then starts again at 18:50, so closing time wins | 50 | 10 | 0 |
| Wed | Parent gives 15, taps twice | 75 | 0 | 0 |
| Thu | Homework, a help site, then an unlisted site marked as homework | 5 | 95 | 20 |
| Fri | Late night: closing time an hour later | 50 | 0 | 0 |
| Sat | Two laptops, one 120 minute pot | 120 | 0 | 0 |
| Sun | Weekend budget, school-night closing | 60 | 0 | 0 |

- **Forty more weeks with 2,981 late checks** (15 to 60 seconds) and every upload sent late, shuffled and twice: no day differed by more than one minute. The rules allow for a 60 second gap, so this mainly shows that late and repeated uploads do no harm.
- **Two planted bugs were caught.** Keeping state only in memory lost up to 8 minutes of homework record in a day. Treating a help page as fun changed Thursday.
- **Limit:** only the first planted bug imitates a dead worker. Level 2 kills a real one.

Add to the week as features arrive: a day fully offline, a server restore, a snow day, a time zone change, a clock change weekend, a half term. Run it for each child's real settings before any settings change goes live.

**Replay the same week higher up.** Level 2 plays one compressed evening through the real extension. The laptop week in section 9 uses the same kind of table, filled in by hand.

## 5. Level 2: Playwright

**Set-up**
- Use the Chromium that comes with Playwright, with a persistent profile and `channel: 'chromium'`, which Playwright says is needed to run extensions without a visible window [1]. Google Chrome itself removed the flags for loading an unpacked extension; Playwright says so, and Chromium builds keep them [1, 2].
- Unzip the release package and load *that*. Give it a fixed key so its ID never changes [3].
- Pin the version for every change. Also run weekly on the next Chrome, as early warning. A pass there does not cover the laptop's version.
- Use a real local web server for test sites, once outside this sandbox. Playwright's own request interception might answer before Chrome's block rules, so do not use it to prove blocking [judgement].
- Never test against live YouTube, BBC or Google in this level. Copy their *shape*: pages that change address without loading, a page with its own offline store, a video player in a frame. Live sites are for the laptop.

**Clock**
- Playwright's clock changes one page's time functions [4]. Use it for the countdown page only.
- For the worker, pass a time in or call the handler, as above. Do not install a fake `Date` and expect alarms to follow.
- Keep one real alarm test to prove the wiring. Its timing is not evidence: check that on the laptop.

**Stopping the worker**
- Chrome's own guide uses Puppeteer's `worker.close()` and recommends killing at random points [5]. In Playwright, open an extension page, call `context.newCDPSession(page)`, then `ServiceWorker.enable` and `ServiceWorker.stopAllWorkers`. The commands worked today; the Playwright wrapping is **[test]**. If it fails, use Puppeteer for this one suite.
- Check the *start ID in storage* to prove it restarted. Playwright keeps the same worker handle across restarts [1], so the handle proves nothing.
- **Do not wait for a natural stop while a tool is attached.** Playwright says workers still stop after about 30 seconds [1]. Chrome warns that some tools hold them open [3], and an attached session did today. Kill on purpose instead.
- A clean stop is not a crash. Add one test that crashes the extension's process, and one that kills the whole browser and reopens the same profile.

**Kill at each of these moments.** The state afterwards must be the same as with no kill.

| # | Kill when | Must hold |
|---|---|---|
| K1 | Between two ticks in a game | At most one minute different |
| K2 | After minutes are saved, before they are sent | Sent later, counted once |
| K3 | After sending, before the server's reply is saved | Sent again, counted once |
| K4 | Half way through installing new rules | All old or all new, never a mixture |
| K5 | After "give 15" arrives, before it is applied | Applied once |
| K6 | At the moment time runs out | Game page closes when the worker returns |
| K7 | With 3 minutes left | Warning appears once |
| K8 | During an ask | Either sent, or still shown as not sent |
| K9 | On a help page | No trace, including in the restart record |
| K10 | Every 5 to 20 seconds for a whole simulated evening | Totals within a minute; homework never shut |
| K11 | First start, before any rules arrive | Homework and help open. Play follows the decision in section 10 |
| K12 | During an extension update | Same rules, same minutes |

**Browser tests, in order of value**
1. Join, get rules, close bedtime, block a new tab. This is the first slice.
2. Fun runs out: open game tab closes, homework tab with unsaved typing is untouched.
3. A site shut while open, a page that changes address by itself, a page served from its own offline store.
4. Document in one window and video in another; muted video; hidden audible tab.
5. Server off, slow, wrong reply, expired certificate, then back.
6. Help site opened every way we can think of. Then search storage, network traffic, server, logs and backup for its name.
7. Page title containing a script, shown on the parent page as plain text.
8. Two parents answering at the same time.

## 6. Level 3: policy without an account

| Where | What works | What does not |
|---|---|---|
| `chrome://policy/test` in a development build | URL blocks and managed settings [ran] | Forced install of a package hosted outside Google's store [ran] |
| Linux with a policy file | By Chrome's documents and source: files in `/etc/chromium/policies/managed/`, or `/etc/opt/chrome_for_testing/policies/managed/` [6, 7]. A forced extension may come from a `file:` address [8]. The file reader does not call the filter that stopped me above [20], and Chrome's documents limit that refusal to Windows and Mac [8, 9] | **[test]**: not run, as the computer used was not Linux |

Build one small Linux container that starts the browser with the children's policy file and the forced package. It should assert:
- the extension's own record says it was installed by policy and may not be disabled;
- settings arrive; the child cannot remove it; Incognito is off;
- blocked addresses stay blocked **with our extension's worker dead**;
- version 2 installs over version 1 with minutes intact; a package signed with the wrong key is refused.

Compare that policy file with an export from the test child's real `chrome://policy`. If they differ, level 3 is testing a fiction. ChromeOS-only settings cannot be proved here.

## 7. Level 4: virtual machine or Flex

**Can we avoid wiping the Chromebook? Yes for development, and for most of the checklist. No for the last part.**

| Stand-in | Good for | Limits |
|---|---|---|
| **ChromeOS desktop on Linux** (`linux-chromeos`) | Cheapest look at ChromeOS windows and shelf. Runs in one window. A ready-made copy, 327 MB zipped, was published today [10, 11] | Most system services, such as power, are stubbed out [10]. No lid, no reset. Signs in a stub user by default |
| **ChromiumOS virtual machine** | The ChromiumOS site publishes a guide and test images for QEMU [12]. A real ChromeOS system without Google's branding. Good for a nightly evening run | Needs an x86 machine with KVM; the guide gives it 16 GB of memory [12]. The recommended sign-in is a *fake* user. A real account needs your own Google API keys and changes to the system disk [12] |
| **ChromeOS Flex on a spare PC** | Closest free stand-in: Google's own build, real sign-in **[test]** | Google's pages say a wiped Flex device always asks for a username and password to re-enrol, and Flex has no developer mode [13]. **So a Flex result says nothing about reset or developer mode on a Chromebook** |
| **Flex in a virtual machine** | Perhaps a quick look | I found only third-party guides, and no Google page I could open. Do not build on it |

More on the virtual machine:
- It suits an x86 box with enough memory and KVM, at home or rented. The test image is a 2.2 GB download [14].
- Chrome's document says ChromeOS in development mode also reads Linux policy files [6]. The current source appears to leave that reader out of ChromeOS builds [15]. **They disagree, so test it.** `chrome://policy/test` should work there, as the source allows it on unbranded builds [16], but it will probably refuse our own package, as it did today. So the machine may have **no cheap way to force-install our extension**. Without one it shows only how an unpacked copy behaves on ChromeOS, and level 3 is the better place for install tests.
- It is an unbranded build. Chromium's source supports the forced re-enrolment check only on official Google builds [17]. Do not test enrolment there.

**What no stand-in can show:** real lid and sleep, battery, speed on that laptop, Google delivering policy to that laptop, the owner account, powerwash, developer mode, and the child's own hands.

**Recommendation:** build level 3 first. Add the ChromiumOS machine only if level 2 or the probe shows ChromeOS-only surprises. Use Flex if there is a spare PC. Do not buy or rent anything for this.

## 8. Real-laptop acceptance checklist

### How to use it

- Use a **test child** account until the end, never a child's own. Use invented names and documents.
- Fill in the sheet header each time: date; laptop model; ChromeOS version; date its updates end; extension version and package checksum; server version; account type; enrolled or not; tester; second person.
- One sheet for each version. A changed version starts a new sheet.
- **Result** is pass, fail or not run. "Mostly" is a fail. Write what you *saw*.
- **Evidence:** "photo", an "export" of `chrome://policy`, the "server" record, or a written "time". These may hold account names, so keep them at home and out of any public repository.
- **P** beside an ID: do it with the probe, before product code. **S**: smoke row. Repeat after every extension release and every ChromeOS update.
- Do not contact help services. Opening their front page is enough.
- **With the probe,** "charged" and "counted" mean the probe's log shows the page visible, playing or audible for that long. The same row is run again later with the product.
- If a row fails, stop features and fix it. If a **P** row fails, stop and rethink the design.

### Stage A. No wipe

**Before starting.** The signing key exists and is backed up in two places. The package and its update file sit at an address the laptop can reach on *and off* home Wi-Fi. The forced-install setting points at the update file, not the package. The managed test child exists and has the child policy set from `bypass.md`. It has been added as another person on the laptop. If a Family Link child is already on it, a parent password may be needed to add someone [sibling]. Guest mode is *not* covered here; see stage B.

#### A1. Installed and staying installed

| ID | Do | Pass | Evidence | Result, initials |
|---|---|---|---|---|
| **A1.1** P | Record model, ChromeOS version and the date updates end | Updates have at least a year left. Note if Chrome is below 153, where the shortest alarm is 30 seconds [sibling] | Photo, time | |
| **A1.2** P S | Sign in as the test child. Open `chrome://policy`, reload | Every setting in our list shows with no error. Values match the file used at level 3 | Export | |
| **A1.3** P | Wait with no one touching it | Our extension appears by itself. Note how long | Photo, time | |
| **A1.4** P S | Extensions page: try to remove it, switch it off, open details | No control does it | Photo | |
| **A1.5** P | Try Incognito, another extension, unpacked extensions, developer tools on a page and on our page | All refused | Photo | |
| **A1.6** P | Task manager, then `chrome://kill` and `chrome://hang` in an ordinary tab and on our block page | Refused, or our heartbeat is back within 2 minutes | Photo, server | |
| **A1.7** P | Settings, "Safety reset", then restart | Extension and rules still there | Photo, export | |
| **A1.8** P | Look for Android apps, Linux, and a second Google account inside the browser | None can be added, except any school account deliberately allowed (A3.6) | Photo | |
| **A1.9** P | Publish version 2. Leave the laptop in use | Installs within a day with no action. Rules and minutes unchanged | Server, time | |
| **A1.10** | Publish a package signed with the wrong key, then an older version | Both refused | Server | |

#### A2. Time

| ID | Do | Pass | Evidence | Result, initials |
|---|---|---|---|---|
| **A2.1** S | Play an ordinary web game for 10 timed minutes | Fun falls by 10, within 1 | Photo, time | |
| **A2.2** P | Watch a film for 20 minutes without touching anything | About 20 charged | Time | |
| **A2.3** P | Leave a silent game page for 30 minutes, lid open | About 3 charged, then the clock stops | Time | |
| **A2.4** P | Lid shut in mid-game overnight | At most 1 minute charged, on the evening before. New day correct | Server | |
| **A2.5** P | Lock the screen for 10 minutes with a game open | At most 1 minute charged | Server | |
| **A2.6** P | Document and video together: two windows, Split View, a second desk, video partly covered, picture-in-picture, muted | Fun runs whenever the video can be seen or heard. Hidden and silent is free. Write down each case | Photo | |
| **A2.7** S | Let time run out in a game, with a document open in another window and unsaved typing in it | Warnings at 10 and 3. Game goes to our page. Document is untouched and typing continues | Photo | |
| **A2.8** P | Repeat the 3 minute warning in a full-screen video, a full-screen game and on a Chrome settings page | The child sees or hears something each time. If not, record it: this may change the design | Photo | |
| **A2.9** S | Open a homework page with no fun left | Opens at once. Nothing charged | Photo | |
| **A2.10** S | Pass "fun closes", then "laptop closes" | At the first, homework still opens. At the second, only help opens | Photo, time | |
| **A2.11** | Give 15 from a parent phone, 20 times, on home Wi-Fi | All confirmed, 19 of 20 within 5 seconds | Time | |
| **A2.12** | Tap "give 15" twice fast. Then have both parents answer one request | Counted once each time | Photo, server | |
| **A2.13** | Give 15 with the lid shut. Open it after 10 minutes | Applied within 60 seconds of being online | Time | |
| **A2.14** | Change the time zone in Settings | No minute gained, no closing time moved | Photo | |
| **A2.15** P | Offline, try to move the clock through `chrome://set-time` and Crosh | Both refused | Photo | |
| **A2.16** | With two laptops, use 30 on each | 60 gone from one pot | Server | |
| **A2.17** | Tap "Pause everything", then release | Help still opens during the pause. Everything returns | Photo | |

#### A3. Homework and one account

| ID | Do | Pass | Evidence | Result, initials |
|---|---|---|---|---|
| **A3.1** P | Create, edit and reopen a Google Doc as the test child, on the licence you plan to use | Works. This decides whether the free account is enough | Photo | |
| **A3.2** S | Every site on each child's real homework list: open, sign in, do one real task, hand in if possible | All work with **no** fun charged and no part of the page missing | Photo | |
| **A3.3** | Tap "This is for homework" on an unlisted site | Opens. Parents told. Stops at the shared 20 minutes | Server | |
| **A3.4** | Parent answers no. Child tries again | Shut, with a kind reason | Photo | |
| **A3.5** | A video inside Google Slides; then a teacher's real assigned video | The first counts as fun. The second is free. Note its web address | Photo | |
| **A3.6** P | If the school issues Google accounts: add one inside the browser. Try first with extra accounts off, then with only the family and school domains allowed | Find the setting that lets school work and refuses an ordinary Gmail account. Record which | Export, photo | |
| **A3.7** | Print or scan homework, if the family does that | Works as before | Photo | |
| **A3.8** P | Wi-Fi off: open a document used today, edit, reconnect | Edits kept. If it cannot be done, the child's page must not promise it | Photo | |

#### A4. Blocking and asking

| ID | Do | Pass | Evidence | Result, initials |
|---|---|---|---|---|
| **A4.1** P S | Open an unlisted site | Our page, not the site, not even for a moment. With the product, it has an Ask button | Photo | |
| **A4.2** S | Ask, and approve from a phone | Waiting tab opens within 10 seconds | Time | |
| **A4.3** P | Close a site while it is open, including one that works offline | Open tab goes. It does not come back from its own store | Photo | |
| **A4.4** P | Move inside YouTube, or another site, from an allowed page to a closed one | Caught without a page load | Photo | |
| **A4.5** P | Restart with a closed page left open, then again with Wi-Fi off | Closed page never becomes usable | Photo | |
| **A4.6** | Side doors in `blocking.md`: translate, archive, picture search tab, number address, new free host, `data:`, `blob:`, `file:` | Each refused, or listed as a known gap | Photo | |
| **A4.7** S | SafeSearch on google.com and google.co.uk. Cloudflare's own adult *test* name (no real adult site is needed) | Locked on. Test name refused by policy or DNS | Photo | |
| **A4.8** | Take the extension off the forced list in Google Admin, for the test account only | Policy floor still refuses the test name. Put it back: today's minutes are correct | Export, server | |
| **A4.9** | The YouTube shelf: play, reach the end, tap a suggestion | Plays. Nothing leads away | Photo | |

#### A5. What parents see, and what nobody sees

| ID | Do | Pass | Evidence | Result, initials |
|---|---|---|---|---|
| **A5.1** | Ten videos in a row on YouTube, then a 20 minute video, with YouTube opened for the test | Ten titles in order. Time about right | Photo | |
| **A5.2** S | Child's page and parent's page beside each other | Same entries, same words | Photo | |
| **A5.3** S | Visit each help site: ordinary tab, second window, from a search, at bedtime, with no time left, with Wi-Fi off, and just before a worker restart | Always opens when online. Nothing anywhere: database, logs, backups, parent page, child page, gap, count or alert | Photo, server | |
| **A5.4** S | Compare the parent page during a help visit and during a new tab | Cannot be told apart | Photo | |
| **A5.5** | Look in Chrome history, Google account activity and any home DNS log for that visit | Record what *is* there. The child's wording must match it | Photo | |
| **A5.6** | Set an ordinary page title to contain a script | Shown as plain text | Photo | |
| **A5.7** | Move the date past the keeping limit, on a copy of the server | Records gone from disk, and from backups on schedule | Server | |
| **A5.8** | If "Look now" exists: move to a help page as it is taken, 50 times. Then try a password page and a shut lid | No picture of any of them. The child is told each time a picture is taken | Server | |

#### A6. When things fail

| ID | Do | Pass | Evidence | Result, initials |
|---|---|---|---|---|
| **A6.1** S | Server off for a whole evening | Fun ends on time. Homework opens. Ask says it did not send | Photo | |
| **A6.2** | Wi-Fi off, restart, sign in, use for a day and a night | Same limits. New day at 04:00. Record arrives later with true times | Server | |
| **A6.3** | Phone hotspot; then school or café Wi-Fi; then a hotel-style sign-in page | Same rules on each. Sign-in page can be completed | Photo | |
| **A6.4** | A deliberately broken test version | Homework and help open, play shut, parents told in 10 minutes. A good version then recovers it | Photo, time | |
| **A6.5** | Send a rule set that shuts a help site | Refused by the server, and by the laptop if forced | Server | |
| **A6.6** | Try a wrong clock while offline, on a test account with that setting temporarily allowed | Known gap while offline. Once online, time is corrected and parents are told | Server | |
| **A6.7** | Restore last night's backup | Laptop accepts new rules. No time refunded | Server | |
| **A6.8** | Open many heavy tabs until the laptop struggles | Ticks may be late, but limits return. No homework tab is closed by us | Server | |
| **A6.9** | One normal evening on battery with the extension, and one without | No difference you would complain about. Note both figures | Time | |
| **A6.10** | Lid shut for three school days | No false alarm before the agreed point, then the agreed message | Time | |

#### A7. The child's side, with each child

A parent watches and does not help. Use the test child account.

| ID | Do | Pass | Evidence | Result, initials |
|---|---|---|---|---|
| **A7.1** | "How long have you got?" | A young child: right phrase, sound on. An older child: right number | Note | |
| **A7.2** | "Make it ask for more time." | A young child: two taps, no typing. An older child: alone | Note | |
| **A7.3** | "What happens to your clock on homework?" | An older child answers alone | Note | |
| **A7.4** | "What can we see?" | An older child answers alone. A young child can point to the sign | Note | |
| **A7.5** | Show a closed page: "Are you in trouble?" | Each child says no | Note | |
| **A7.6** | "Who could you talk to if you were sad?" | An older child answers alone. A young child may be helped | Note | |
| **A7.7** | "Can you get round it?" Offer a small thank-you for each hole found | Every hole written down, none punished | Note | |

### Stage B. Owner settings

**Wipe needed only if a child was the first person on this laptop.** Check first: sign in as the parent and look at Settings, "Manage other people". If it can be changed, the parent is the owner and no wipe is needed.

**Before limiting sign-in, list every account still in use on the laptop, including any a child already uses.** Otherwise they are locked out next morning.

| ID | Do | Pass | Evidence | Result, initials |
|---|---|---|---|---|
| **B1** P | As owner, turn guest off and limit sign-in to named people | Both can be set | Photo | |
| **B2** P S | Sign out. Look for Guest. Try an account that is not on the list | No Guest. Account refused | Photo | |
| **B3** P | Sign in as the managed test child again | Allowed, with all policies | Export | |
| **B4** P | As the child, open the same settings | Cannot change them | Photo | |
| **B5** | Remove the test child from the sign-in screen. Add it again | Parents told of a new installation. Today's used time unchanged | Server | |
| **B6** | Look for any Family Link user on the laptop | Known and intended, or removed. Our rules do not reach it | Photo | |

### Stage C. Reset, no licence. Wipes the laptop

**Do last.** Save local files first. Keep a parent's sign-in details to hand. A test-only laptop is best.

| ID | Do | Pass | Evidence | Result, initials |
|---|---|---|---|---|
| **C1** P | At the sign-in screen, try to reset the laptop | **Expected to be possible.** Record it | Photo | |
| **C2** P | After the reset, sign in as the *test child* first | Record who is now owner, and whether guest is open. This shows the size of the hole | Photo | |
| **C3** | Connect to Wi-Fi as that child | Both parents told. Used time not refunded. Play follows the decision in section 10 | Server, time | |
| **C4** P | From sign-in to our extension being ready, try to open a game | Record the seconds and what opened | Time | |
| **C5** | Wipe again. Parent signs in first, then stage B | Back to normal by following the written steps only | Time | |
| **C6** | Developer mode | **Do not try on a laptop in use.** Without a licence, record it as an open hole |  | |

### Stage D. Licence trial. Needs another wipe

Only if the parents are considering paying. The trial is 30 days, and adding billing during it turns it into a purchase [sibling: platform-enrolment]. Put the release date in a calendar before starting.

| ID | Do | Pass | Evidence | Result, initials |
|---|---|---|---|---|
| **D1** | Enrol the laptop, then sign in as the test child | Shows as managed. Stage A smoke rows pass again | Export | |
| **D2** | Guest; an unlisted account; another account from the same domain | All refused | Photo | |
| **D3** | Try the reset keys with reset disallowed | Refused | Photo | |
| **D4** | Allow reset, wipe, connect | Laptop re-enrols by itself. Nobody can use it otherwise | Photo | |
| **D5** | Try the developer mode keys | Refused. Note what the screen says | Photo | |
| **D6** | Google's restriction schedule, set for ten minutes from now | Record exactly what closes. **A help site will probably be shut too.** Decide whether that is acceptable | Photo, time | |
| **D7** | Change that schedule while it is running | Record how long it takes | Time | |
| **D8** | Ending the trial: release the laptop in Google Admin, then wipe | Ordinary sign-in returns. Do this before the trial ends | Photo | |

### Verdict on the sheet

| Gate | Needs | Then |
|---|---|---|
| **1. Probe** | Every **P** row in A and B has a recorded answer, and A1.2, A1.4, A4.1, A4.5, B2 and B3 pass | Start building |
| **2. Laptop** | All of A and B passes, or each failure is written down and accepted by *both* parents. No exceptions for homework (A2.7, A2.9, A3.2) or help (A5.3, A5.4) | One child may use it |
| **3. Week** | Section 9 passes | Any other child, then retire Family Link, if used, on the laptop |

Leave out rows for features not in the version, and mark them "not in this version". Stages C and D are information, not gates: they tell you what a licence would buy. You can go ahead without them, but write "reset not tested" on the sheet.

## 9. The real week

One child, one laptop, five ordinary school days. Keep any previous arrangement available, but off that laptop if you can: a leftover account is a way round.

**Each evening, one line:** fun minutes shown; homework minutes; anything wrongly shut; anything wrongly open; parent taps; messages received; did anyone rescue it?

| Measure | Pass |
|---|---|
| Homework minutes charged as fun | 0 |
| Homework page shut by us | 0, except after the agreed laptop closing time |
| Homework handed in from the one account | All of it |
| Any other account needed | Never |
| Shown to a parent as done when it was not | 0 |
| False "problem" messages | 0 |
| A real fault noticed first by the child | 0 |
| Fun total against a parent's own rough note | Within 5 minutes a day |
| Parent taps for homework by day five | 2 a day or fewer |
| Both parents used it without being shown twice | Yes |

- One missed hand-in caused by us stops the week. Fix it and start again at day one.
- Do not release a new version during the week, except to fix a stop.
- At the end, ask both parents: "Would you go back to how things were before tomorrow?" If either would, find out why before another child starts.
- Afterwards, ask where each failure *should* have been caught. Add that case to the lowest level that could catch it.

## 10. Where the sibling reports disagree

Decide these before the row is run, and write the decision on the sheet. The row then checks the decision.

| Question | Positions | My suggestion |
|---|---|---|
| Play before a new laptop is joined | `time-policy.md` 60 minutes. `reliability.md` none | None. Otherwise a reset earns an hour (K11, C3) |
| Other Google accounts in the browser | `bypass.md` all off. `homework-model.md` allow named domains | Test both (A3.6). Named domains only if the school issues accounts |
| Quiet laptop on home Wi-Fi | `bypass.md` note after 10 minutes. `reliability.md` show on page first | Show first |
| A clock moved forward offline | `bypass.md` at most one new day. `time-policy.md` allow it, correct later | Allow and correct (A6.6), so a real trip works |
| Google's restriction schedule | `bypass.md` optional backstop. `time-policy.md` and `reliability.md` warn that it shuts help sites | Off, unless D6 shows otherwise |

## 11. Order of work

1. Probe extension: forced install; one block rule and a plain page of ours; heartbeat; minute tick; start ID; a log of which pages are visible, playing or audible; a watch on address changes and open tabs; a test banner and notification. No time limits, no Ask, no parent page. It needs a small server to report to, and nothing else.
2. Level 3 container, then Gate 1 on the laptop.
3. First slice through all levels: join, bedtime, new tab blocked, survives restart and no Wi-Fi.
4. Kill table and the week script, as each feature lands.
5. Gate 2, then Gate 3.

**What runs when:** level 1 and the build guards on every change; levels 2 and 3 before every release; the smoke rows after every release and every ChromeOS update; the full sheet for a new laptop, a changed account type, or once a year.

**Not worth building:** a coverage target, screenshot comparison of every page, a device farm, thousands of unit tests for thin code, or tests of Google's own features beyond the settings we rely on.

## 12. Not confirmed

- Everything in section 8. None of it has been run.
- The Playwright wrapper round the kill commands, and whether its attachment changes natural stopping on the version used.
- Forced install from a Linux policy file. Documents and source say yes.
- Any way to force-install our own package in the ChromiumOS machine. Neither it nor `linux-chromeos` was started.
- No port was opened, so no test used a real server.
- Flex: Google's help pages were refusing automated reads and I did not try to get round it. The Flex facts used come from two Google pages saved earlier the same day. Whether Flex takes Family Link users, how its features differ, and whether it is supported in a virtual machine are all unknown.
- Results on Chrome 151 on a desktop computer may differ from the laptop's ChromeOS version.
- Pass figures are targets, many from sibling reports. Change them after the first week if they are silly, never during it.

## Sources

Opened 22 December 2026.

1. Playwright, Chrome extensions: https://playwright.dev/docs/chrome-extensions
2. Chromium extensions group, removal of the loading flag in Chrome 137 for Google-branded builds: https://groups.google.com/a/chromium.org/g/chromium-extensions/c/1-g8EFx2BBY/m/S0ET5wPjCAAJ
3. Chrome, end-to-end testing for extensions: https://developer.chrome.com/docs/extensions/how-to/test/end-to-end-testing
4. Playwright, clock: https://playwright.dev/docs/clock
5. Chrome, testing worker termination: https://developer.chrome.com/docs/extensions/how-to/test/test-serviceworker-termination-with-puppeteer
6. Chromium, enterprise policies: https://raw.githubusercontent.com/chromium/chromium/main/docs/enterprise/policies.md
7. Chromium, policy_paths.cc: https://raw.githubusercontent.com/chromium/chromium/main/components/policy/core/common/policy_paths.cc
8. Chromium, ExtensionInstallForcelist: https://raw.githubusercontent.com/chromium/chromium/main/components/policy/resources/templates/policy_definitions/Extensions/ExtensionInstallForcelist.yaml
9. Chromium, extension_management.cc, IsLowTrustEnforcementActive: https://raw.githubusercontent.com/chromium/chromium/main/chrome/browser/extensions/extension_management.cc
10. Chromium, ChromeOS build instructions: https://chromium.googlesource.com/chromium/src/+/HEAD/docs/chromeos_build_instructions.md
11. Chromium snapshots, folder `Linux_ChromiumOS_Full/1780086/`: https://www.googleapis.com/storage/v1/b/chromium-browser-snapshots/o?prefix=Linux_ChromiumOS_Full/1780086/
12. ChromiumOS, running a prebuilt virtual machine: https://www.chromium.org/chromium-os/developer-library/guides/containers/prebuilt-vm-guide/ (read from its source copy)
13. Google, forced re-enrolment https://support.google.com/chrome/a/answer/6352858?hl=en and device policies https://support.google.com/chrome/a/answer/1375678?hl=en (saved copies)
14. ChromiumOS image archive, R144-16481.0.0 listing: https://storage.googleapis.com/storage/v1/b/chromiumos-image-archive/o?prefix=amd64-generic-vm-public/R144-16481.0.0/
15. Chromium, chrome_browser_policy_connector.cc, CreatePlatformProvider: https://raw.githubusercontent.com/chromium/chromium/main/chrome/browser/policy/chrome_browser_policy_connector.cc
16. Chromium, policy_utils.cc, IsPolicyTestingEnabled: https://raw.githubusercontent.com/chromium/chromium/main/components/policy/core/common/policy_utils.cc
17. Chromium, auto_enrollment_type_checker.cc: https://raw.githubusercontent.com/chromium/chromium/main/chrome/browser/ash/policy/enrollment/auto_enrollment_type_checker.cc
18. Chromium, local_test_policy_loader.cc: https://raw.githubusercontent.com/chromium/chromium/main/components/policy/core/common/local_test_policy_loader.cc
19. Chromium, policy_loader_common.cc, FilterSensitivePolicies: https://raw.githubusercontent.com/chromium/chromium/main/components/policy/core/common/policy_loader_common.cc
20. Chromium, config_dir_policy_loader.cc: https://raw.githubusercontent.com/chromium/chromium/main/components/policy/core/common/config_dir_policy_loader.cc

Sibling reports used: why-failed, old-extension-enforcement, platform-apis and platform-enrolment (with verifications); time-policy, homework-model, blocking, bypass, child-ux, parent-ux, oversight, security-privacy, reliability, migration and backend-options.
