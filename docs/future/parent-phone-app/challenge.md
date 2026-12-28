# Challenge: the parent page as a phone app

22 December 2026. This tests `research.md` in the same folder. I opened its main sources again and read the frozen 0.1 and 0.2 code. Nothing was built or run, and no phone was tested.

**PROVEN** = read in our frozen code or in browser source. **DOCUMENTED** = the maker says so. **REPORTED** = users say so. **GUESS** = my reasoning. [n] = links at the end. "R12" means link 12 in the research.

## 1. Verdict

**The main advice stands: build no phone notices now, and start 0.2 without them.** The platform facts are mostly right and well sourced. Eight things need changing:

| # | The research says | Finding |
|---|---|---|
| 1 | Expect to sign in once more inside the Home Screen app | **Out of date.** iPhone copies the sign-in cookie across since iOS 17.2 [1] |
| 2 | "Today already puts requests first", so the iPhone tap fault is easy | **Wrong in our code.** An open picture covers the request, and one failed day can hide it completely |
| 3 | "The main case against" notices is that the tap fails away from home | **Mostly beside the point.** Only a child at home can ask, and children this young are rarely alone there |
| 4 | Smallest version: a second program, a library, keys and a phone list | **Not the smallest.** `swarm/tune/15a.md` D is about 20 server lines and keeps "it never calls anybody" |
| 5 | A separate sender stops a break-in sending pictures out | **Only slows it.** Pictures fit through in 4 KB pieces |
| 6 | Decide by counting unanswered requests | **Leaves out the child's cry for help,** which `redteam/14.md` says must send a phone message |
| 7 | WireGuard is the fix for being out | **Overtaken.** It may need a public address. `tunnel-privacy/challenge.md` gives three ways in, to be tried in order |
| 8 | Test 1: 20 notices in each state, one of them "overnight" | **That is 20 nights a phone.** Test 11 cannot give a clear answer either |

## 2. What is wrong

### 2.1 The second sign-in. Out of date

Section 6 tells parents to expect a second sign-in, and section 1 says "probably". They rest on a page saying the app's data is kept apart from Safari's. That is true *after* it is added. But WebKit says that since iOS 17.2, cookies, including sign-in, are copied when the icon is made, from Safari or another browser. DOCUMENTED [1]. Our sign-in is a cookie with an end date (PROVEN, `sign-in.ts`), so it should be copied. GUESS until tried on a phone.

`docs/future/passkeys-and-access/research.md` already has this right. The two files disagree and this one should give way.

**New advice for the guide:** sign in first, *then* add the icon. The icon and Safari then hold the same sign-in, so signing out in one should sign out both: `end()` deletes that one session on the server. PROVEN for the server half. Adding the icon does not renew the 30 days.

### 2.2 "Today already puts requests first". Not when it matters

Section 3 of the research says it read the frozen 0.1, which has no requests. In the 0.2 trial copy (`parent/src/parent-page.ts`):

- The request is indeed drawn first in the page. PROVEN.
- "It must fetch again at once" when it comes to the front: **already built.** PROVEN, `visibilitychange`.
- **It appears late.** The page asks for the overview, then every day, and only then for requests. PROVEN.
- **If one day cannot be read, requests are not asked for at all.** PROVEN: `control.refresh()` comes after the days, in the same `try`.
- **An open picture covers it.** The viewer is a dialog drawn over the page. PROVEN. That is just the state the iPhone fault brings back: the old page, hours later.
- **If the parent had scrolled down,** the top of the page is off the screen. GUESS that iPhone keeps the scroll position.

Late and missing requests are both fixed by `tune/15a.md`, change B. It is worth having **with or without notices**. The bar over an open picture, which the research does ask for, is needed only if notices are built. It must also show when the parent has scrolled down.

### 2.3 Away from home is the wrong worry

The research calls this "the main case against". Follow one request through:

1. A laptop away from home cannot reach us, so it cannot ask until it is back.
2. So **every live request comes from a child at home.** At primary age an adult is nearly always there. GUESS, but a parent can say at once.
3. The parent who is out is therefore usually the *second* parent. The adult at home can answer in person.

So WireGuard is **not** needed before notices, and a failed tap costs little. Ringing the absent parent may even hurt: they answer without knowing what was just said in the kitchen. `co-parent-workflow/research.md` already suggests ringing only whoever is at home.

The real exception is another adult in charge, with no sign-in. Then the parent who is out matters. For that evening: ring home.

**The stronger case against notices is different:** they may teach a child to ask the laptop, not the parent. `tune/15b.md` says this. It is a GUESS, but it touches the aim of the project.

### 2.4 The smallest version is not the smallest

| | Research section 10 | `tune/15a.md` D |
|---|---|---|
| New program to run | One | None |
| New library and keys | Yes | One random key |
| Server may call out | Yes, through the sender | **No. `egress: []` stays** |
| List of phones to look after | Yes | No, the home automation system has it |
| Answered request leaves both phones | Android only | Meant to, by tag. The maker warns it may not always work |
| iPhone tap fault | Yes | Different app, so not this fault. Its own opening is untested |
| Wait before sending | About none | Up to 15 seconds |
| Google can read the words | No | Yes, but they are fixed words with no name |
| Needs | Nothing else | **A home automation system, with its app on both phones** |

The research calls a home automation system "optional" and weighs it only for buttons and widgets. It never compares it as plain delivery. **If a household has such a system with its app on both phones, D wins clearly. If not, web push is the better of the two:** do not install a whole home system for one ring.

So the first question for the parents is not only "which phones?" but also "**if the household has a home automation system, is its app on both, and does it ring?**"

### 2.5 The separate sender is weaker than claimed

The research prefers `post` because "a break-in could send pictures anywhere" without it. Two holes remain:

- **Through the sender.** Anyone can sign up their own browser at Google or Apple. A broken-into family server could give `post` that address and send pictures as locked pieces. A 40 KB picture is about ten or eleven. `post` cannot read them, so it cannot tell. GUESS, from how the parts fit together.
- **Through name look-ups.** The patch lets the family server use the cluster's name service and says it "still cannot reach the internet". Data can leak out in the names asked for, if that service passes unknown names on. GUESS for any one cluster, but it is the usual set-up.

**If it is ever built:**

1. `post` refuses a body over 1,200 bytes and more than 60 sends a day.
2. `post` keeps the phone list itself, six at most, and its log shows each phone added. The family server says "ring phone 2", never an address.
3. Give `post` a fixed cluster address and put that in the settings. Then **delete the whole second `- to:` block** (port 53) from the research's patch. The family server then needs no name service. `enableServiceLinks` is `false`, so Kubernetes will not supply the address by itself. PROVEN, `deploy/family.yaml`.

This leaves a trickle, not a tap. If that is not worth the work, choose the research's "simpler choice" openly and accept the risk. As written, the plan pays for a second program and gets less than it says.

### 2.6 The cry for help was left out of the decision

The table in section 4 has a row for "the child pressed tell a grown-up". But the test for building anything (test 11) counts requests only. So:

- If children simply ask aloud for more time, notices stay on the shelf, **and the help button loses its message too.**
- `redteam/14.md` says that button must not ship until it sends a phone message.
- `co-parent-workflow/research.md` says ring for a waiting child "and nothing else here".

These do not agree. **Suggestion:** make two decisions. Requests: decide by counting. The help button: if it ships, it needs a ring from the first day, by whichever route exists. If no route exists, do not ship the button. Keep Childline and "go and find a grown-up" beside it always. A ring can fail, so it is never the only step.

For the same reason, "Please open Leftajar" is a poor message: a busy parent will leave it. Until a parent chooses, I suggest "Please go and find Ben". It says nothing of why, and it works with no connection to home. Tell the children this wording before they ever press.

### 2.7 "Only a passkey registered to example.com survives"

**Too strong.** Chrome and Safari let an old address vouch for a new one, through a small file on the old address [2]. DOCUMENTED. It would mean keeping the old name alive for ever, so I would not use it.

But the choice itself is also doubtful. Registering to the whole family domain opens the passkey to requests from every service on it. All it saves is **each parent registering again once**, which the passphrase makes easy. **If passkeys are ever built, use the exact address and register again after a move.** The verdict "not yet" stands.

### 2.8 Smaller corrections

| Claim | Correction |
|---|---|
| "Add the page to both Home Screens now. It costs nothing" | 0.1 has only an SVG tab icon. PROVEN, `page.html`. Reports say iPhone needs a PNG, and differ on whether it falls back to a letter or **a picture of the page** [3]. That could put a child's screen on the Home Screen. Check before keeping it. Reports also say the icon and app details are fixed when added, so notices later may mean deleting it and adding it again |
| "Not settled": is the strict cookie sent when a notice opens the app? | **Largely settled.** The front page needs no cookie. PROVEN: `parent-page.ts` checks no sign-in. Its own script then makes same-site calls, which carry the cookie. That is how such cookies are defined. Keep it as a tick in test 1 |
| Android WireGuard cannot skip home Wi-Fi (R43) | Only about the official app. The open-source WG Tunnel app lists automatic tunnelling [4]. DOCUMENTED, not tried |
| The Sunday note "doubles as the weekly test" | It tests that Apple or Google *accepts* the message. With no background script, an iPhone never tells us it was shown. A silent note that fails to come will not be missed. Use "Try it" with a parent looking |
| `post` accepts two addresses only | Right for Chrome and Safari. A parent using another browser, such as Firefox, may be refused. Say so on the button |
| Phones only | A parent at a **computer** could get the same notice in Chrome. Not mentioned |
| Sound: "yes" | On iPhone sound is on unless told otherwise. On a Mac it is **off** unless told otherwise. PROVEN in WebKit [5]. Always send `"silent": false` when it should ring |
| Nothing tidies up repeats on iPhone | Once shown, true. For a phone that is **off**, Apple's `Topic` header is there to merge waiting messages [6]. DOCUMENTED. Use one per request |
| The newer method fails after "hours" in the background | One report says hours, and that minutes were fine. Another, on iOS 26.6.1, failed once the phone slept, with no hours mentioned [7]. Assume it can fail at any time |

## 3. What I tried to break and could not

| Claim | Result |
|---|---|
| Same tag does not replace a notice on iPhone | **Holds.** Every notice gets its own identity in WebKit's code [5]. Users still reported it in July 2026 |
| No buttons on iPhone | **Holds.** WebKit passes an empty list of buttons [5] |
| No "break through Focus" setting | **Holds.** None in that file [5] |
| Older tap method can fail completely | **Holds, but patchy.** One team found their failures were an old script kept by the phone, and the old method then worked [7]. That still argues for the script-free way |
| Chrome does not ask for unlock on web buttons | **Holds.** No such setting in the builder. Chrome also sends the press as a background signal, not by opening a screen [8]. That makes a press while locked more likely, not less. GUESS. **No buttons** is right |
| Chrome leaves installed web apps' permission alone | **Holds.** DOCUMENTED (R12). It also takes permission only from sites that send *many* and get little use. We would send few, so this is a weak reason to insist on installing |
| About 6 silent messages a day on Android | **Holds**, for a very heavily used site. Ours would get fewer |
| Tailscale free for six people; one automatic VPN at a time | **Holds** |
| Library versions and licences | **Hold** in the npm registry today |
| No widgets, offline app, native app or Telegram | **Agree with all four** |

I did not recheck the W3C widget meeting, the Apple Shortcuts limits, the Samsung and Apple forum reports of late notices, or how Android builds the installed app.

## 4. The tests need repair

| Test | Problem | Instead |
|---|---|---|
| 1 | "Overnight" gives one try a night, so 20 nights a phone. Even 20 out of 20 only shows that failures are probably under 14% | 10 each for closed, open and 5 minutes. **7 nights** for overnight. Do half with a picture open and half scrolled down. Pass: the request, or a bar about it, is on screen every time. Record how often the wrong page opened, but do not fail on it |
| 2 | 42 notices a phone. "95% within a minute" allows two late, yet "none lost" fails on one | Pass: at most 2 later than a minute, none later than 10. If any is lost, find out why and repeat once |
| 2 | Moves "go and ask" to 3 minutes only if notices are slow | **Say it at once, always.** `tune/15a.md` C does. No measuring needed |
| 11 | Two weeks before and after, with perhaps a dozen or two requests. Holidays, school tests and novelty will swamp it | Use the counting rule in `tune/15b.md` section 5 (fewer than 14 requests: do nothing), then **ask the parents and the children**. Do not call it proof |
| New | Does the sign-in cross to the icon? | Sign in with Safari, add the icon, open it. Pass: no passphrase box. Then sign out in Safari and see whether the icon is signed out too |
| New | What icon appears? | Practice household only. Add the page while a picture is showing. Pass: a letter or our icon, never a screenshot |
| New | Can `post` leak? | Ask it to send 1,201 bytes, then 61 messages, then to a phone not on its list. Pass: each one over the limit is refused and logged |

All use made-up names.

## 5. What to do, in order

1. **With 0.2, whatever else is decided:** `tune/15a.md` A, B and C, and `redteam/14.md` A. They make requests show first and stop one old request blocking the next.
2. **Ask a parent three things:** which phones; if there is a home automation system, is its app on both; is a child ever at home with neither of you?
3. **Count for two weeks** with no notices.
4. If a ring is wanted: the home automation route if both phones have such an app. Otherwise web push, with the limits in 2.5.
5. **Settle the help button apart from this.** No ring, no button.
6. Leave passkeys, widgets, offline, buttons and a native app alone.

### Exact changes to `research.md`

| Where | Change |
|---|---|
| Section 1, point 1 | Replace "and the parent will probably have to sign in again inside it" with "Sign in first, then add it: iPhone copies the sign-in across (iOS 17.2 and later). Check that the icon is not a picture of the page" |
| Section 1, point 4 | Replace "This is the main case against..." with "This matters little: only a child at home can ask, and an adult is nearly always there". Replace "The fix is WireGuard" with "The fix is private access, by the routes in `tunnel-privacy/challenge.md`" |
| Section 4, "Our answer is easy" | Replace with "Today draws requests first, but late, not at all if a day fails, and under an open picture. `tune/15a.md` B fixes the first two. The bar is still needed" |
| Section 4, "What to send", third row | Words: "Please go and find Ben". Add: "This row does not wait for test 11" |
| Section 6, "If built" point | "Register to the exact address. After a move, each parent registers again" |
| Section 6, "Expect to sign in once more" | Delete |
| Section 10, start | Add: "If both phones have the app of a home automation system, stop here and use `tune/15a.md` D" |
| Section 10, A | Add the three limits in 2.5. Remove port 53 from the patch |
| Section 11 | Change tests 1, 2 and 11 as in section 4 here |
| Section 12, "Not settled" | Remove the cookie line. Move the question of a home automation app on both phones to the front |

## 6. Still unknown

- Which phones, and whether a home automation app, if there is one, rings on both.
- Whether iPhone really carries *our* cookie across. The maker says so in general.
- Whether the cluster's name service passes on unknown names.
- How often children would ask, and whether they would rather just shout.

## Links

All opened 22 December 2026. "Search summary" means I did not open the page itself.

1. WebKit, Safari 17.2, "Login cookies" (released December 2023): https://webkit.org/blog/14787/webkit-features-in-safari-17-2/
2. web.dev, related origins (support noted as of January 2026): https://web.dev/articles/webauthn-related-origin-requests
3. iPhone icon with no PNG, two reports that disagree (search summary only): https://github.com/mistachatty-cmyk/Loksurvivor/pull/139 and https://github.com/philippstorl/philipp.fyi/issues/344 . Details fixed when added (search summary only, old): https://intercom.help/progressier/en/articles/8463795-what-fields-of-a-pwa-s-manifest-can-be-updated-after-installation
4. WG Tunnel for Android (no date noted): https://github.com/wgtunnel/android
5. WebKit's push program, the same copy the research used (22 December 2026), `showNotification` and `platformShouldPlaySound`: https://github.com/WebKit/WebKit/blob/72693199ccdaa9bdf71f650b02d894d5679dc918/Source/WebKit/webpushd/WebPushDaemon.mm
6. Apple, sending web push, `Topic` (no date shown): https://developer.apple.com/documentation/usernotifications/sending-web-push-notifications-in-web-apps-and-browsers
7. WebKit report on lost taps. Comments 37 (11 September 2026), 39 (30 September), 41 (13 November) and 42 (9 December): https://bugs.webkit.org/show_bug.cgi?id=268797
8. Chromium, how a press on a web notice is sent, `makePendingIntent`, the same copy the research used: https://github.com/chromium/chromium/blob/003d7b86cef7ecdc17d3d615df205fcc2d7d1a95/chrome/android/java/src/org/chromium/chrome/browser/notifications/NotificationPlatformBridge.java

Our own files used: `swarm/tune/15a.md`, `swarm/tune/15b.md`, `swarm/redteam/14.md`, `future/co-parent-workflow/research.md`, `future/passkeys-and-access/research.md`, `future/tunnel-privacy/challenge.md`.
