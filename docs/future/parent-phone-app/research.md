# The parent page as a phone app: notices, passkeys, offline, widgets, quick replies

Research, 22 December 2026. No phone was touched and nothing was built. Read `docs/topics/parent-ux.md` sections 5 to 7 first: this file adds to it and corrects it (section 2).

**PROVEN** = read in our own frozen code. **DOCUMENTED** = the maker's page, a standard or the browser's source says so. **REPORTED** = users' fault reports or press. **GUESS** = my reasoning, needs a test. Numbers like [3] are links in section 12, opened on 22 December 2026 unless marked. A link number with no mark beside it means DOCUMENTED. REPORTED is an extra mark of mine. Advice carries no mark.

## 1. Short answer

1. **Add the page to each parent's Home Screen now.** It costs nothing. From iOS 26 any page added there opens like an app by default [40]. It gives an icon, not notices, and the parent will probably have to sign in again inside it.
2. **Build phone notices with 0.2, not before.** 0.1 has nothing urgent to say. In 0.2 a child waits for an answer, and a parent who is not looking will not see the request. That is the one strong reason.
3. **A notice should do one thing: get a parent to open Today, where the request is already at the top.** Do not rely on the tap opening an exact page. That is broken on iPhone today, up to iOS 27.2.1 [1].
4. **Away from home, a notice arrives but the tap fails.** Our address works only at home. This is the main case against "just add push". The fix is WireGuard on each parent's phone (`docs/future/tunnel-privacy/research.md`, step B), not a public address.
5. **No buttons on notices.** iPhone does not support them. Android does, but I found nothing in Chrome that asks for the phone to be unlocked first.
6. **Passkeys: not yet.** They are free and work, but a private address with a generated passphrase is enough. They become a must if the page is ever public.
7. **Offline, widgets and a native app: do not build.** Paper codes, two phone shortcuts and, if a household has one, a home automation system cover the real cases.

**First question for a parent: which phones do you each use?** It changes the answer:

| | Two iPhones | Two Androids | One of each |
|---|---|---|---|
| Notices | Yes, no background code needed | Yes, one small background script | Both |
| Buttons on the notice | Impossible | Possible, not advised | Not advised |
| Clearing an answered request from the other phone | No, assume it stays | Yes | Android only |
| One-tap "give 15" | Apple Shortcuts, or a home automation system if there is one | A home automation system, if there is one | A home automation system, if there is one |

## 2. What this changes in the earlier notes

| Earlier note | Now |
|---|---|
| "That a web app notice with the same tag replaces the old one on iPhone" was unverified | **It does not.** Reports run from 2023 to July 2026 [2][3]. WebKit's current code gives every notice its own fresh identity and does not use the tag for it [4]. DOCUMENTED |
| Can Android web buttons require unlock? Not established | Android has had such a switch since Android 12 [5]. Chrome's notice builder does not set it, and web pages have no way to ask for it [6]. DOCUMENTED for the code I read, **GUESS** for what a locked phone really does |
| Silent push on Android: "not checked" | Chrome allows a few, at most about 6 a day for a heavily used site, then shows a notice of its own [7]. DOCUMENTED. Do not depend on it |
| "Changing address means registering [passkeys] again" (`security-privacy.md`) | **Avoidable.** A passkey may belong to the parent domain, so it can survive a change of the first part of the name [8]. See section 6 |
| Notices sent by a home automation system can be read by Google on the way | True of that route. **Web push must be encrypted** from our server to the phone [9]. Apple and Google still see when, how big, and which server. DOCUMENTED |

## 3. What the code needs first

Read in the frozen 0.1. All PROVEN by reading, not by running.

- **The family server may call nobody.** `deploy/network-policy.yaml` has `egress: []`. Notices must go out to Apple and Google.
- **The page may not have a background script or an app description file.** Its security header is `default-src 'none'` and the script rule is one exact hash. Both files fall back to those rules and would be refused [10].
- **The server will not serve such files.** `server/src/parent-page.ts` accepts only names ending in `.html`.
- **Sign-in ends after a fixed 30 days,** however often the page is used (`server/src/sign-in.ts`). A request at tea time could meet a passphrase box.

## 4. Notices

### What is true today

| | iPhone | Android with Chrome |
|---|---|---|
| Needs the Home Screen icon | Yes, and a tap to allow [11] | No, but advised: Chrome takes notices away from neglected sites, and says it **never does so to installed web apps** [12] |
| Works with no background script | Yes, since iOS 18.4 ("Declarative Web Push") [13] | No [14] |
| Paid developer account | Not needed [11] | Not needed |
| Shows on lock screen and Apple Watch | Yes, and follows Focus [11] | Lock screen yes. Watch not checked |
| Can break through Focus | No such setting in WebKit's code [4]. The parent can allow the app in Focus by hand | Not checked |
| Long-press icon shortcuts | No | Yes [14] |
| Number on the icon | Listed as supported [14]. One user reports it did not work from the notice itself [1] | Not listed for Chrome on Android [14] |

Apple's Safari notes from 26.0 to the 27.4 test version (15 December 2026) list **no new notice feature**, only two small fixes, in 26.2 and 27.0 [15]. Do not wait for a better iPhone.

### The iPhone tap fault

The most important evidence against the obvious design is one long WebKit report [1]:

- The older method (a script handles the tap) can fail completely. Still seen on iOS 27.2.1 on 13 November 2026.
- The newer method (the notice carries an address) works if the app was closed. If it sat in the background for hours, the app opens **on its old page**. Seen on iOS 27.2.1, reported 9 December 2026.
- The people reporting it work round it inside the app.

**Our answer is easy, because Today already puts requests first.** When the page comes to the front it must fetch again at once and show waiting requests on top, whatever was open before. If a picture or a half-written note was open, show a bar: "Ben is waiting for an answer". Never throw away typed words.

### Lost notices

- A phone's subscription can vanish. WebKit's makers fixed one cause in iOS 17.5, and a user had to sign up again after 17.6. The report is still open [16].
- WebKit does not tell us when it happens [17]. The server learns only when a send is refused.
- A fix that stops old website data being cleared while notices are on was added to WebKit on 18 May 2026 [18]. I could not tell which iOS has it. Home Screen apps were already exempt from the seven-day clear-out [19].
- A separate fault froze part of the browser's own storage after a person allowed notices. Fixed in the code on 22 June 2026 [20]. Our page does not use that part (IndexedDB) in either frozen copy. PROVEN by search. Keep it that way.
- People report late notices on idle iPhones [41] and on Samsung phones [42]. REPORTED, seen only in search summaries. It still means: **never tell the child "they have seen it"**.

So:
1. Every time the page opens, check the subscription and send it again if it changed.
2. If Apple or Google answers 404 or 410, mark the phone "not getting notices" on Today, for both parents.
3. Let the planned Sunday note double as the weekly test. No extra noise.
4. The child's words stay "Sent to Sam and Alex", then after ten minutes "No answer yet. You could go and ask them" (`parent-ux.md`).

### What to send

| Notice | Sound | Words on a locked phone | Give up after |
|---|---|---|---|
| More time | Yes | "Ben asked for more time" | 30 minutes |
| A site | No | "Ben asked for a website" | End of day |
| The child pressed "tell a grown-up" | Yes | "Please open Leftajar" | 1 day |
| Other parent answered | Android only, silently replaces the first | "Sam answered Ben" | 30 minutes |
| Sunday note | No | "This week in Leftajar" | 2 days |

No site, reason, title or picture. **Nothing about help sites, ever, including "something was not pictured".** On iPhone do not send the fourth: it would sit beside the first as a second notice.

The third row must not promise an answer. It is not a help line, and the child's page should keep Childline and "go and find a grown-up" beside it.

## 5. Away from home

| | At home | Away, no WireGuard | Away, with WireGuard |
|---|---|---|---|
| Notice arrives | Yes | Yes | Yes |
| Tap shows the request | Yes | **No** | Yes |
| Answer reaches the laptop | Yes | **No.** Ring home | Yes, if the laptop is at home |

A laptop away from home cannot hear an answer either. That is the tunnel question, not this one.

- **iPhone:** the WireGuard app can switch itself on everywhere except named Wi-Fi networks [21]. DOCUMENTED. Tailscale can too, and is free for up to six people [22][23]. Its trick of joining only when a certain address is opened works **only** for its own `ts.net` names, not ours [22].
- Only one VPN app at a time can switch itself on by itself [22]. Check that no parent needs another, for example for work.
- **Android:** a user says the WireGuard app has no "except this Wi-Fi" choice [43]. REPORTED, search summary only. Leaving it on all the time may be fine. GUESS.
- Buttons from a home automation system, if a household has one, need their own way home too. They do not remove this problem unless that already works. GUESS.

**Until WireGuard is on, a notice is still worth having.** A parent who sees "Ben asked for more time" can ring.

**A trick that keeps home closed.** The free app ntfy puts buttons on notices on both iPhone and Android, and a button can send a web request [24]. A button could post a random one-use code to the public ntfy service, and home could listen there, calling out only. One tap, no VPN. But it adds a third-party app and service, its own help page admits iPhone notices sometimes stop [25], and I found no "unlock first" switch. **Keep as a spare idea only.**

## 6. Passkeys

**Verdict: write them down as ready, do not build them for a private page.** This agrees with `docs/swarm/redteam/8.md`. Two things would change it: the page becomes public, or the passphrase proves a real nuisance.

- They cost nothing and need no outside service. A maintained library exists: SimpleWebAuthn server 14.2.1, MIT licence, needs Node 22 or later [26]. We already run Node 22.
- **If built, register them to the family's own domain, not the full address.** The address may change when a tunnel comes, for example from `app.home.example.com` to `app.example.com`. Only a passkey registered to `example.com` survives that. The standard allows it [8].
- **The price:** every service on the whole family domain can then ask the phone for this passkey. The only guard is our server accepting answers from our exact address and no other. It must have a test.
- **An address change still loses** the Home Screen icon, the sign-in and the notice subscription. Settle the name before switching on notices. GUESS, but it follows from all three being tied to the address.
- Keep the passphrase as the way back in.
- A Home Screen app on iPhone keeps its data apart from Safari [19]. **Expect to sign in once more inside the app.** This looks like a fault to a parent, so say it in the guide.

**Cheaper fix for the tea-time passphrase box:** renew the sign-in when a parent uses the page and fewer than 15 days are left. A phone unused for 30 days is still signed out. Pair it with "sign out everyone" from `redteam/8.md`, item E.

## 7. Offline

**Do not build an offline app.** Old pictures must not stay on a phone, old minutes mislead, and an answer must never be saved up and sent an hour later.

The only real use is the in-person code. The printed paper codes in `docs/topics/arch-policy-first.md` do that job with no phone, no signal and no code. Use them first.

If Android gets its background script for notices, let it also show one plain line when home cannot be reached: "Can't reach home. If you are out, turn on WireGuard." On iPhone, look at what appears without it before writing anything.

## 8. Widgets and one-tap actions

| Way | Today | For us |
|---|---|---|
| Widget made by a web page | Only Windows with Edge. At a W3C meeting on 13 November 2025 people were interested, but one noted that every past try had failed, and running web pages inside Android widgets was ruled out [27] | **Dead end** |
| **Apple Shortcuts widget** | A shortcut runs from the widget, usually without opening the app [28], and it can send a web request [29] | Possible: "+15 Ben", "Stop in 5". Needs a small separate key |
| **Home automation widget**, if a household has such a system | Some offer one for iPhone and Android, and on Android it may demand a fingerprint or PIN | Best if its app is already on both phones |
| Our own iPhone app | Free signing lapses every 7 days [30]. The paid programme is reported as $99 a year; UK price not read | **No** |
| Our own Android app | Free hobby account, up to 50 phones, no identity document [31]. Google's rules spread worldwide in 2027 | **No** |

If a one-tap key is ever made: one per parent, able only to give 15 minutes or stop play in 5, at most four gifts a day, no reading of anything, and cancelled from the page. It goes through the same "one tap, one effect" rule as the page. Remember that whoever holds the unlocked phone can press it.

## 9. Quick replies

- **Typing into the notice:** Android Chrome's code has it [6]. No other maker followed, the change to the standard never landed, and WebKit closed its request on 12 February 2026 [32]. **Do not build on it.**
- **A home automation system,** if a household has one, may offer buttons and typed replies on both phones, with "unlock first". It is the only good route to one tap from the notice. It stays optional. Never send request reasons or site names through it.
- **Telegram** can work by calling out only [44], so home stays closed. But Telegram could read what a child asked for. GUESS, not checked further. **No.**
- **Better than any of these:** make the page quick. Three large buttons on the request: "Give 15", "After tea", "Come and talk". Two taps in all.

## 10. If it is built: the smallest version

Waits for 0.2, a parent's answer about phones and a settled address.

**A. A separate small sender, called `post`.** The family server encrypts and signs each notice, then hands over only a push address and locked bytes. `post` accepts two kinds of address and nothing else: exactly `fcm.googleapis.com` (Chrome [33]), or a name ending `.push.apple.com` (Apple [34]). It never follows a redirect. Without these checks, a stolen parent sign-in could make our server call any address. `post` never sees a name or a key.

In `deploy/network-policy.yaml`, for `family`:

```diff
-  egress: [] # It never calls anybody.
+  egress: # Only our own sender, and the cluster's names. It still cannot reach the internet.
+    - to:
+        - podSelector:
+            matchLabels:
+              app.kubernetes.io/name: post
+      ports:
+        - port: 8082
+          protocol: TCP
+    - to:
+        - namespaceSelector:
+            matchLabels:
+              kubernetes.io/metadata.name: kube-system
+      ports:
+        - port: 53
+          protocol: UDP
+        - port: 53
+          protocol: TCP
```

`post` accepts calls from `family` only, and may call out on port 443 and to names, with home addresses excluded. Copy the `cloudflared` rule and drop port 7844. **Simpler choice:** give the family server that rule itself. Less to run, but then a break-in could send pictures anywhere. I prefer the sender.

**B. The page.** In `parent/scripts/build.ts`:

```diff
-img-src blob: data:; connect-src 'self';
+img-src 'self' blob: data:; connect-src 'self'; manifest-src 'self'; worker-src 'self';
```

In `server/src/parent-page.ts`:

```diff
-!/^[\w-]+\.html$/.test(file ?? '')
+!/^[\w-]+\.(html|js|webmanifest|png)$/.test(file ?? '')
```

`pages.json` then lists four or five more files, each with its own `content-type` and security header: the app description (fixed `id`, `start_url: "/"`, `display: "standalone"`), two or three icons, and `notice.js` for Android. The page head needs links to the description and an iPhone icon. None of this was run.

**C. Signing up.** One button, "Tell this phone when a child asks". On iPhone use the page's own push manager, with no background script. Elsewhere use `notice.js`. From Chrome 155 the question can fade away unanswered [35], so treat "no answer" as "ask again later", not "refused".

**D. Sending.** In 0.2's `control/src/asks.ts`, `saveAsk` already knows when an ask is new. Send only then, after the save has finished, so a retry never rings twice. One failed send must never delay or lose the ask. Try again after 5 seconds, 30 seconds and 2 minutes, then say so on Today.

- Use Apple's form of message for every phone: `web_push: 8030`, a title, and `navigate` set to the **full https address** of the front page. WebKit rejects the message if that address or the title is missing or unusable [45], and with no background script nothing would be shown. `notice.js` shows the same message on Android [13].
- Set urgency to `high` for more time and "please open". Set a time to live from the table in section 4.
- On Android use the ask's id as the tag, so the answer replaces the request.
- The message limit is 4 KB [34]. Ours are under 1 KB.
- **The sender must give a contact address to Apple and Google** [34]. Use a dull one with no name in it. A parent chooses it.
- Library: `web-push` 4.0.0, MPL-2.0, four direct dependencies [36]. Or write it with Node's own cryptography and check it against the worked example in the standard [9]. Start with the library.

**E. A list of phones** on the page: whose, when added, last accepted, "Try it", "Remove". Removing a phone also signs it out.

**What Google learns at install.** To make an installed app, Chrome sends Google the app's name, address and icons [37]. The name and icon must say nothing about the family. Whether it works for a home-only address is a GUESS: icons travel inside the request, which suggests yes. If not, Chrome falls back to a plain shortcut. GUESS.

### Costs

| | Money | Upkeep |
|---|---|---|
| Home Screen icon | £0 | None |
| Notices | £0. A few dozen tiny messages a day | One small program, one library, two outside services that can change |
| WireGuard on phones | £0, if home has its own public address | One profile per phone |
| Passkeys | £0 | One library, one recovery path |
| Home automation buttons | £0, if a household already runs such a system | A second place that can break |
| iPhone app | About $99 a year | High |

### Dates

| When | What |
|---|---|
| 10 October 2025 | Chrome begins removing notices from neglected sites, not installed apps [12] |
| January 2026 | Chrome limits sites that send a flood: no lower than 1,000 a minute [38]. Irrelevant to us |
| Chrome 155 | Gentler notice question on Android [35] |
| 9 December 2026 | Latest report of the iPhone tap fault [1] |
| 2027 | Android's developer rules spread worldwide [31]. Affects only a native app |

A platform risk worth knowing: in February 2024 Apple planned to remove Home Screen web apps in the EU, then dropped the plan on 1 March [39]. I found nothing similar for the UK. Because every job also works in an ordinary browser tab, losing the app would cost notices, not Leftajar.

## 11. What to measure, and how

Made-up names, a throwaway server, and a parent's own phone only with their agreement.

| # | Question | How | Pass |
|---|---|---|---|
| 1 | Does the tap get a parent to the request? | iPhone, 20 notices in each state: app closed; open; behind for 5 minutes; behind overnight and locked. Start from an old day's picture | Waiting request visible within 2 seconds of opening, 80 of 80, and still signed in, with no passphrase box. The exact page does not matter |
| 2 | How late are notices? | Each phone, 7 days, 6 a day at random times, some locked and idle. Page has "I saw it" with the time from the lock screen. Compare with the server's send time | 95% within 1 minute, none lost. Otherwise keep the child's "go and ask" at 3 minutes, not 10 |
| 3 | Does a subscription last? | Leave test 2's phones signed up for 6 weeks, across one iOS and one Chrome update | Still works, or Today shows the phone as broken within a week |
| 4 | Do both forms reach an iPhone with no background script? | Send one declarative message on the oldest iOS in use | Shown, with sound |
| 5 | Does Android install from a home-only address? | Phone on home Wi-Fi, add to Home Screen, look in Settings, Apps | Listed as an app. If only a shortcut: note whether notices can still be kept |
| 6 | Can a locked Android phone press a web button? | A test page with one button that only writes a line in a log | Only for the record. If it works while locked, never add buttons |
| 7 | Does WireGuard join by itself? | Walk out of Wi-Fi range, wait for a notice, tap. Ten times. Watch battery for a week | 10 of 10 open within 5 seconds, battery cost not noticed |
| 8 | Is anything readable on the way? | Log what `post` receives for 50 notices. Search for every child's name and the word "asked" | None found |
| 9 | Can `post` be misused? | Ask it to call a home address, a plain `http` address, and `x.push.apple.com.example.com` | All refused, nothing sent |
| 10 | Does push failing hurt asking? | Block `post`, then ask from the laptop | Ask saved, shown on Today, "not delivered" shown |
| 11 | Is it worth it? | Two weeks of 0.2 without notices, then two with. Count asks answered within 3 minutes, and notices per parent per day | Clearly more answered, 5 a day or fewer. **If not, remove it** |

**Test 11 comes first in spirit: start 0.2 without notices.** If children simply walk into the kitchen and ask, this whole file can stay on the shelf.

## 12. Dead ends and open points

**Dead ends:** notice buttons on iPhone. Typed replies in web notices. Web page widgets. Quietly tidying an iPhone's old notices. A native app to save one tap. Making the page public just so a tap works. Telegram. Storing pictures offline.

**One maybe:** an iPhone background script can list and close old notices in WebKit's code [4], and users report it now works [2]. It still has to show a new notice each time. Not worth a second code path.

**Not settled:** which phones a parent has. How Chrome turns "urgent" into Android's own priority. Whether the daily sign-in cookie is sent when an iPhone notice opens the app (it is set to the strictest kind, so test 1 must include it). What an iPhone shows when home cannot be reached. The UK price of Apple's programme. Whether a home automation system, if there is one, is used on both phones and reachable from outside.

### Links

1. WebKit report on lost taps, comments 35 to 42, 12 August to 9 December 2026: https://bugs.webkit.org/show_bug.cgi?id=268797
2. WebKit, same tag does not replace, July 2023 to 31 July 2026: https://bugs.webkit.org/show_bug.cgi?id=258922
3. The same with the newer method, 20 July 2026: https://bugs.webkit.org/show_bug.cgi?id=319860
4. WebKit's push program, code of 22 December 2026: https://github.com/WebKit/WebKit/blob/72693199ccdaa9bdf71f650b02d894d5679dc918/Source/WebKit/webpushd/WebPushDaemon.mm
5. Android, setAuthenticationRequired, added in API level 31: https://developer.android.com/reference/android/app/Notification.Action.Builder
6. Chromium, code of 22 December 2026. Notice builder: https://github.com/chromium/chromium/blob/003d7b86cef7ecdc17d3d615df205fcc2d7d1a95/chrome/browser/notifications/android/java/src/org/chromium/chrome/browser/notifications/NotificationBuilderBase.java . What a page may ask for: https://github.com/chromium/chromium/blob/003d7b86cef7ecdc17d3d615df205fcc2d7d1a95/third_party/blink/renderer/modules/notifications/notification_action.idl
7. Chromium, silent push allowance: https://github.com/chromium/chromium/blob/003d7b86cef7ecdc17d3d615df205fcc2d7d1a95/chrome/browser/push_messaging/budget_database.cc and https://github.com/chromium/chromium/blob/003d7b86cef7ecdc17d3d615df205fcc2d7d1a95/chrome/browser/push_messaging/push_messaging_notification_manager.cc
8. WebAuthn Level 3, Relying Party Identifier: https://www.w3.org/TR/webauthn-3/#relying-party-identifier
9. RFC 8291, Message Encryption for Web Push, November 2017: https://www.rfc-editor.org/rfc/rfc8291
10. Content Security Policy Level 3, worker-src, manifest-src and fallback list: https://www.w3.org/TR/CSP3/#directive-fallback-list
11. WebKit, web push for iPhone web apps, February 2023: https://webkit.org/blog/13878/web-push-for-web-apps-on-ios-and-ipados/
12. Chrome, removing notice permission, 10 October 2025: https://blog.google/chromium/automatic-notification-permission/
13. WebKit, Declarative Web Push: https://webkit.org/blog/16535/meet-declarative-web-push/ . iOS 18.4 notes: https://developer.apple.com/documentation/safari-release-notes/safari-18_4-release-notes
14. Browser support data (undated, read today): https://github.com/mdn/browser-compat-data/blob/main/api/ServiceWorkerRegistration.json , https://github.com/mdn/browser-compat-data/blob/main/manifests/webapp/shortcuts.json , https://github.com/mdn/browser-compat-data/blob/main/api/Navigator.json . "No background script" is marked for Chrome from the missing `navigate` option there.
15. Safari 27.3 notes, 14 December 2026: https://developer.apple.com/documentation/safari-release-notes/safari-27_3-release-notes . 27.4 test version, 15 December 2026: https://developer.apple.com/documentation/safari-release-notes/safari-27_4-release-notes . I searched each release from 26.0 onwards for web push terms.
16. WebKit, subscription becomes invalid, April to July 2024, still open: https://bugs.webkit.org/show_bug.cgi?id=273063
17. WebKit, no change event, 30 June 2025: https://bugs.webkit.org/show_bug.cgi?id=294421
18. WebKit, keep data where push is on, 18 May 2026: https://bugs.webkit.org/show_bug.cgi?id=314872
19. WebKit, tracking prevention, Home Screen web apps: https://webkit.org/tracking-prevention/
20. WebKit, storage freezes after sign-up, fixed 22 June 2026: https://bugs.webkit.org/show_bug.cgi?id=315804
21. WireGuard for Apple, on-demand choices: https://git.zx2c4.com/wireguard-apple/tree/Sources/WireGuardApp/Tunnel/ActivateOnDemandOption.swift
22. Tailscale, VPN On Demand: https://tailscale.com/docs/features/client/ios-vpn-on-demand
23. Tailscale prices: https://tailscale.com/pricing/
24. ntfy, action buttons: https://docs.ntfy.sh/publish/#action-buttons
25. ntfy, known issues: https://docs.ntfy.sh/known-issues/
26. SimpleWebAuthn server: https://www.npmjs.com/package/@simplewebauthn/server
27. W3C, web app widgets, draft minutes, 13 November 2025: https://www.w3.org/2025/11/13-pwa-widgets-minutes.html . Edge: https://learn.microsoft.com/en-us/microsoft-edge/progressive-web-apps/how-to/widgets
28. Apple, run shortcuts from a widget: https://support.apple.com/guide/shortcuts/apd029b36d05/ios
29. Apple, web requests in Shortcuts (search summary only): https://support.apple.com/guide/shortcuts/apd58d46713f/ios
30. Apple, comparing memberships: https://developer.apple.com/support/compare-memberships/ . The $99 figure is from a search summary of a 2026 guide, not Apple's page.
31. Android developer verification: https://developer.android.com/developer-verification . More in `docs/future/android-phone/research.md`.
32. WebKit, typed replies closed, 12 February 2026: https://bugs.webkit.org/show_bug.cgi?id=186265
33. Chromium, where Chrome's push addresses point: https://github.com/chromium/chromium/blob/003d7b86cef7ecdc17d3d615df205fcc2d7d1a95/components/push_messaging/push_messaging_constants.cc
34. Apple, sending web push: https://developer.apple.com/documentation/usernotifications/sending-web-push-notifications-in-web-apps-and-browsers
35. Chrome, lighter questions from version 155, 22 July 2026: https://developer.chrome.com/blog/notification-prompts-android
36. web-push library: https://github.com/web-push-libs/web-push
37. Chromium, what is sent to make an installed app: https://github.com/chromium/chromium/blob/003d7b86cef7ecdc17d3d615df205fcc2d7d1a95/components/webapk/webapk.proto
38. Chrome, push rate limits, 6 January 2026: https://developer.chrome.com/blog/web-push-rate-limits
39. Press, Apple's reversal, 1 March 2024: https://www.macrumors.com/2024/03/01/apple-walks-back-decision-to-disable-eu-web-apps/
40. WebKit, Safari 26.0, every site can be a web app: https://webkit.org/blog/17333/webkit-features-in-safari-26-0/
41. Apple forum, idle iPhones: https://developer.apple.com/forums/thread/802239
42. Samsung forum: https://us.community.samsung.com/t5/Galaxy-S26/Delayed-Notification-Issues/td-p/3527179
43. OPNsense forum: https://forum.opnsense.org/index.php?topic=32706.0
44. Telegram, getUpdates (search summary only): https://core.telegram.org/bots/api
45. WebKit, how the message is read: https://github.com/WebKit/WebKit/blob/72693199ccdaa9bdf71f650b02d894d5679dc918/Source/WebCore/Modules/notifications/NotificationJSONParser.cpp

Pages without a date above carry none, or none that I found.
