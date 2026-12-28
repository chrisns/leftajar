# Holidays, trains, grandparents, time zones, sign-in Wi-Fi and days offline

22 December 2026. Read and searched only. **Nothing was run.**

**PROVEN**: another reader ran it, or I read it in the maker's source at the version named. **READ**: follows from our own frozen code, not run. **DOCUMENTED**: the maker or a public body says so. **REPORTED**: a third party, or a search summary of a page I could not open. **GUESS**: neither. Numbers in square brackets are links at the end.

Already known, so not repeated: a fortnight offline and the "Before a trip" text (`swarm/redteam/18.md`), wrong clocks and daylight saving (`redteam/19.md`), ways to reach home (`future/tunnel-privacy`), filters and private look-ups (`future/home-network-controls`).

## The answer

1. **0.2 will block hotel, café and train Wi-Fi sign-in pages. New, and the one thing here to fix.** Our own setup makes ChromeOS open that page in an ordinary tab, and our limits shut it like any other unlisted page. If the list says "Ask first", the child is stuck: asking needs the internet, and getting the internet needs the page. Section 1.
2. **There is a way round today, for free.** Join the Wi-Fi from the laptop's sign-in screen, before the child signs in. Our extension does not run there.
3. **0.1 does not block the page, but may picture it,** with a name, room number or email on it. Let an adult fill it in, before the child signs in.
4. **Time zones need no code for Europe.** Going west is different: with the starting hours, fun shuts at 15:00 in New York. Set wide hours before leaving. Section 2.
5. **Childline says it cannot talk to children abroad.** 0.2 says "Childline is always open: 0800 1111" on every closed page. On a foreign holiday that sends a child to a line that will not help. Section 4.
6. **Set the holiday dates before leaving, not from the hotel.** With no term dates typed in, a holiday Monday counts as a school day and fun opens at 15:30. A change made later never reaches the laptop. READ.
7. **If a trip ever needs pictures and "Stop fun" to work live, use a small travel router, not a public address.** About £40 to £90, and no change to Leftajar. For one fortnight a year, do not bother. Section 3.
8. **Do not build:** a trip mode, automatic time zones, location checks, or a grandparent login.

| Do | When | Cost |
|---|---|---|
| Add the lines in section 5 to "Before a trip" | With `redteam/18.md`'s text | Words |
| Test 1 (does it really block?) | Before 0.2 reaches a real child | An hour. GUESS |
| Let the sign-in page through (section 1) | In 0.2, if test 1 agrees | Perhaps 40 lines and tests. GUESS |
| Childline words for abroad | Before the first foreign trip on 0.2 | A few lines |
| "At home" beside times | Only if a trip abroad confuses someone | 3 lines |

## 1. Wi-Fi that wants you to sign in

### What ChromeOS does

It asks for a tiny Google page. If something else comes back, it shows a notice with a button. Where the page then opens depends on settings [1]. PROVEN in source: the same rule is in 160.0.8195.16 and in the newest code (162.0.8234.0).

| State | Where it opens | Does our extension see it? |
|---|---|---|
| Nobody signed in yet | A plain box over the sign-in screen, in that screen's own profile | No |
| Family Link child | A separate private window | Does not matter to us |
| Ordinary account, private browsing allowed | A separate private window, kept apart from cookies | No |
| **Private browsing turned off by policy** | **An ordinary tab in the child's own window** | **Yes** |

INSTALL.md turns private browsing off (`IncognitoModeAvailability` is 1), rightly, because our extension does not run there. So the child gets the last row. **Keep that setting.** Allowing private browsing to mend this would open a far bigger hole.

The policy "Captive portal authentication ignores proxy" looks like the cure and is not. It matters only when a proxy is set [2].

### What 0.2 does to that tab

The page opens at `http://connectivitycheck.gstatic.com/generate_204` (or `www.gstatic.com`) [3], then jumps to the hotel's page. Neither is on any list. `enforce/src/network.ts` sends every shut address to our own page before it leaves the laptop. READ:

| When | Child sees | Can they get online? |
|---|---|---|
| Fun is open, unlisted sites are "The child says" | The hotel's page. It uses fun time | Yes |
| The same, but fun is shut or used up. Say you arrive at 20:30 and fun shut at 20:00 | "Fun is closed now", for a site called connectivitycheck.gstatic.com | Yes, by pressing "This is for school". No child will guess that |
| Unlisted sites are "Is fun", and fun is shut | The same, with no such button | **No** |
| Unlisted sites are "Ask first", at any hour | "This site needs a yes first" | **No, a dead end** |
| Homework hours are set, and over | "The laptop is closed for the night" | No |

It is worst for homework: a child with work due cannot get to Classroom because the Wi-Fi page is "fun".

**Seen elsewhere.** One user reports that on managed Chromebooks the sign-in page took about five minutes once a school account was signed in, and suspects a school filter extension. Joining from the ChromeOS sign-in screen worked. REPORTED, one forum thread, about 2024 [4].

### The way round, today

1. Sign out, or restart. Stay on the sign-in screen.
2. Choose the Wi-Fi from the corner menu and open its sign-in page from the notice.
3. An adult fills it in. Then the child signs in.

PROVEN in source that this path exists [1]. Not tried by us (test 2). Many places remember the laptop for a day or a stay, then ask again. GUESS.

### The fix for 0.2

Do not add `gstatic.com` to a list. That opens only the first step, and the next address is different in every hotel. Instead:

1. When our closed page stands in for one of the two check addresses, show **"This Wi-Fi wants somebody to sign in"** and a button, **"Open the Wi-Fi page"**. Never say "fun".
2. On the press, the worker asks for the check address itself. A reply of 204 means the internet already works: go no further.
3. If any other page comes back: add one session rule that allows pages in **that tab only**. Use `tabIds`, which Chrome supports for session rules only [5], at a priority above the site rules (now 200,000 and 400,000) and below help sites (1,000,000). Teach `judge.of` the same, or the check of every tab will shut it again. It costs no fun time.
4. Ask again at each look. On 204, or after 10 minutes, take the rule away. The tab is then judged like any other.
5. While it is allowed, do not picture that tab. Show it as "Not pictured", like any sign-in page.
6. If fun is open, the page never passes through ours. Spot the check address when the tab starts to load and treat it the same, so that it is not charged or pictured.

**Why this is hard to abuse:** the door is open only while the internet is not. Behind such a page there is normally nothing to play. A child who runs their own Wi-Fi with a fake check could cheat it. That is not a primary-age problem.

**Unknown:** whether a worker may fetch a plain `http` address in this setup. It has permission for all sites, so it should. GUESS. Test 1 settles it.

### 0.1 and the picture

0.1 leaves out pages with a password box, and addresses with a part such as `/login`. A hotel form with a surname and room number may have neither, so it would be pictured. READ. It goes to the parents' own server and is gone in 7 days. **Not worth a release.** "An adult does it from the sign-in screen" covers it.

## 2. Time zones

**True today:** counting, opening and closing use the family's zone (`redteam/19.md`). The laptop's corner clock is another matter. ChromeOS can set its zone by itself, by default from the internet address alone [6]. PROVEN in source. It needs a connection and the location permission, so on a plane or at a cottage it stays as it was. The policy that fixes the zone needs an enrolled laptop [7].

**What the 0.2 starting hours become.** Fun open 08:00 to 20:00, new day at 04:00, in July. A sum with standard zone data, not a test:

| Where | Fun opens | Fun shuts | New day's time arrives | Verdict |
|---|---|---|---|---|
| Spain, France | 09:00 | 21:00 | 05:00 | Fine |
| Greece, Turkey | 10:00 | 22:00 | 06:00 | Late. Set an earlier close before leaving |
| Dubai | 11:00 | 23:00 | 07:00 | The same |
| New York | 03:00 | **15:00** | **23:00** | Bad |
| Los Angeles | 00:00 | **12:00** | **20:00** | Bad |

`redteam/19.md` says "We are away" is not worth building. **I agree, even for America,** because there is a way without code: before leaving, set the widest hours the page allows, 04:00 to 23:59. In New York that is 23:00 to 18:59, and in Los Angeles 20:00 to 15:59. The minutes still limit the day, and parents say when to stop. If a family goes west often, look again.

**The small fault left is words.** In Greece the closed page says "It opens at 08:00", and the clock in the corner must say 10:00 before it does. Possible patch, not run, in `enforce/src/words.ts`, `whenAt()`:

```diff
-  const clock = clockAt(instant, timeZone);
+  const home = clockAt(instant, timeZone);
+  const here = clockAt(instant, Intl.DateTimeFormat().resolvedOptions().timeZone);
+  const clock = here === home ? home : home + ' at home (' + here + ' here)';
```

A child who changes the zone sees odd words and gains nothing. Tests must then fix their own zone to London. It is unknown whether a running worker notices a zone change before it restarts. "35 minutes left" is always right, so prefer that wording wherever there is a choice.

## 3. Trains, hotspots and grandparents

### What the connection is like

| Place | What to expect | Evidence |
|---|---|---|
| One UK train operator | Free, a registration page first, streaming restricted. "Download before you travel", in short | DOCUMENTED [8] |
| Their new satellite Wi-Fi | Rolling out since 11 December 2026. I found no list of routes and no end date | DOCUMENTED [9] |
| Another train operator | Free, streaming not supported | REPORTED [10] |
| All mainline trains | Satellite link by 2030, says the minister | DOCUMENTED, 22 May 2026 [11] |
| Phone hotspot | Ordinary internet, no sign-in page. Limits should work as at home | READ. Google's help on Android hotspots: [12] |

So on most trains online games and YouTube will be poor or refused, and it is the train, not Leftajar. Expect blame anyway.

**A hotspot costs almost nothing for pictures today,** because none are sent. If home were reachable, one window at 100 KB is about 8.3 MB an hour (`tune/1a.md`). One laptop, two hours a day for a fortnight: about 0.25 GB. That fits inside every EU allowance below.

| EU roaming, Which? April 2026 [13] | Daily charge, where a plan does not include it | Fair-use limit |
|---|---|---|
| EE | £2.59 | 50 GB |
| Three | £2 | 12 GB |
| Vodafone | £2.57 | 25 GB |
| O2 | None | 25 GB |

Newer plans may cost more: several guides say £2.75 at Three for people who joined from 18 December 2025. REPORTED. Check your own.

### Homework with no internet

- Google's offline Docs works only if it was turned on **while online**, with its extension installed, and for one account per browser profile [14]. DOCUMENTED.
- Recent files are kept by themselves if there is room. Others must be marked one by one, and each shows a tick when ready [14].
- Offline access is on by default for organisations [15]. DOCUMENTED. Not checked on the free account type.
- **The trap:** if we later block all other extensions, Google's offline one must be allowed by name. `design-draft.md` says so. INSTALL.md does not mention offline Docs at all.
- Pictures of an offline document should work as usual, because the picture is taken on the laptop. READ.
- Films saved for a journey come from Android apps, not the browser. REPORTED. So they are outside our pictures, a gap already accepted.

### At a grandparent's house

**A weekend needs nothing.** Join the Wi-Fi once. Pictures wait up to 7 days, limits work, and there is no code to type. Three things to know:

1. **A grandparent cannot give more time,** and nor can a parent by phone, because the laptop cannot hear home. Give generous minutes for those days before you go. "In-person codes" are planned already (`topics/parent-ux.md`). If they are ever built, make them a **short printed list of one-use codes**, checked by the laptop alone. A code that depends on the clock fails on just the laptop that has been offline and lost its clock. The standard for counted codes needs no clock and advises slowing down wrong tries [16]. **Do not build it until a real visit goes wrong for want of it.**
2. **Their computer is not ours.** A child who signs in to Chrome on it might bring the Google settings along, but the extension's files are served only from home, so it could not install there. READ, given that the server answers only at home. Nobody is watching on that machine, whatever the settings page says. The honest rule: use your own laptop.
3. **The same applies to a wipe.** A laptop reset while away has **no pictures and no limits** until it is home. Never reset one on a trip to mend a small fault.

No login, page or messages for grandparents. It is another person who can see a child's pictures, for a few days a year.

### If home must be reachable: a travel router

A small box joins the hotel Wi-Fi once, and the family's laptops join the box. It keeps a private WireGuard link to home for **one address only**, Leftajar's. Then pictures arrive, updates arrive, "Stop fun" works, and each laptop avoids the hotel's page. Nothing in Leftajar changes, and nothing passes through Cloudflare. All GUESS until tried (test 7).

`tunnel-privacy` looked at WireGuard on the laptop and on the phones. It did not look at this. What I found on one common make, GL.iNet:

| Point | Evidence |
|---|---|
| Sends only chosen addresses through the link | DOCUMENTED [17] |
| Works with hotel pages, and appears to the hotel as one device | DOCUMENTED [18] |
| When a page will not appear, the maker's advice includes turning off **all** VPNs, its ad blocker and its rebinding protection | DOCUMENTED [18] |
| **A trap for us:** OpenWrt, the kind of software these are built on, refuses by default a public name that leads to a private number. Ours is exactly that | PROVEN in OpenWrt's default file [19]. I found no statement of this maker's own default [20]. Add an exception for our name |
| Clash if the hotel uses the same private numbers as home. Many homes use 192.168.0.x | GUESS. Test it |
| Price: a basic one about $40, a faster one £88.99 | REPORTED, review and price-comparison pages, autumn 2026 |

**Against it:** one more thing to pack, update and explain. It needs a home router that accepts WireGuard. A 7-day queue already covers most trips. **Buy only if** trips over a week become common, or a parent finds they truly need "Stop fun" from a hotel. A borrowed one would prove it.

**Do not expect a phone to do the same job.** A parent's phone with WireGuard, sharing its hotspot, probably does not share the link. I found only reports from modified Android phones, and nothing from Google or Apple. GUESS.

**Do not send everything through home** to make UK television work abroad. The BBC's terms are said to forbid it (REPORTED [21]), and it slows the rest.

### What a child will find closed abroad

- **Online games and video:** some services limit them by country, and quality may suffer abroad. REPORTED. Do not promise them.
- **BBC iPlayer:** not outside the UK. Programmes saved in the UK first can usually be watched until they expire. REPORTED [21]. I could not confirm whether Bitesize works abroad, and that matters for homework (question 2).

## 4. Help, from abroad or with no internet

- **Childline's contact page says it cannot talk to children in other parts of the world,** and points to Child Helpline International. REPORTED: a search summary, because the page refused me [22]. A person should read it.
- Many European countries share one number for this, **116 111** [23]. DOCUMENTED. It is not everywhere: one count is 23 of 27 EU countries [24]. REPORTED.
- 0.2 says "Childline is always open" with 0800 1111 on the closed page (`enforce/src/page/curtain.ts` and `our-page.ts`, both line 64), and the child's own page repeats the number. READ.

**Do:**

1. Before a foreign trip, write the local child helpline and emergency number on a card with the laptop. Look the helpline up in [23]. This works with no internet and no code.
2. Change the words once: **"In the UK, call Childline: 0800 1111. In another country, tell a grown-up you trust, or look for a helpline at childhelplineinternational.org."** Show it always. Do not detect where the child is: that would be a location check on the one line that promises none.
3. Add `childhelplineinternational.org` to the list of help sites, so it is never pictured, logged or shut. Whoever keeps `future/help-sites` should check it by hand first. A local helpline's own site would still be pictured or shut, so name it before a trip.

A child stuck behind a Wi-Fi sign-in page cannot reach any help site either. One more reason for the fix in section 1.

## 5. Lines to add to "Before a trip"

> **Dates and hours.** In 0.2, mark the days as holiday and set the fun hours at least a day before you go. Going to America, choose 04:00 to 23:59: Leftajar keeps UK time.
>
> **Homework.** While online at home, open each document needed and check it shows the tick for "available offline".
>
> **Hotel, café or train Wi-Fi.** Join it from the laptop's sign-in screen, before your child signs in. A grown-up fills in the page.
>
> **Leave it alone.** Do not reset a laptop, add a new one or remove a child's account while away. They cannot be set up again until you are home.
>
> **Abroad.** Childline is for children in the UK. Put the local child helpline and emergency number on a card with the laptop.

**A new sign-in from abroad** may bring an extra Google check. GUESS. An administrator can turn such checks off for 10 minutes for one person [25]. DOCUMENTED. Better: sign in once at home and do not remove the account.

## 6. What to measure later, and how

Pretend child only.

| # | Test | Pass | If not |
|---|---|---|---|
| 1 | 0.2's own browser test setup. Unlisted sites "Ask first". Open `http://connectivitycheck.gstatic.com/generate_204`. Repeat at 20:30 with "The child says" and "Is fun". Also fetch it from the worker | I expect **our closed page each time**, which confirms the fault. The fetch returns 204 | If the page is not shut, drop the fix |
| 2 | In the ChromeOS VM, on its own little network: a web server that answers every plain request with a jump to a one-box form, until a button is pressed. Private browsing off by policy. Join signed in, then again from the sign-in screen | An ordinary tab when signed in, a box at the sign-in screen, and online after the button in both | Correct section 1 |
| 3 | The fix, on the same network | Page opens on one press, no fun used, no picture, and a game address in that tab is shut within 30 seconds of getting online | Do not ship it |
| 4 | A real café with a Chromebook and a pretend child, in 0.1. Then look at the parent page | We know which method worked, how long before it asks again, and whether the form was pictured | Mend the trip notes |
| 5 | Set the laptop's zone to Athens by hand. Read every time on the closed page and warnings. Then restart Chrome and look again | Same moments, words a child can follow | Take the words patch |
| 6 | Offline Docs: open two files at home, mark one, Wi-Fi off, restart, sign in, edit both, Wi-Fi on | Edits kept and pictures taken | Write down which failed |
| 7 | Only with a travel router: join a phone hotspot, link to home, press "Stop fun". Repeat with the hotspot using the same numbers as home | The name opens, and "Stop" arrives within a few seconds | Return it |

**When:** tests 1 to 3 before any real child uses 0.2. A half-term trip is the natural first trial of the notes. Most English councils have 15 to 19 February 2027, REPORTED [26]. Use the school's own page.

## Dead ends

- **Allowing private browsing** so that sign-in pages open apart. Our extension does not run there.
- **The "ignores proxy" policy.** No proxy, no effect.
- **A list of hotel and train addresses.** Different everywhere, and it opens those sites for good.
- **The newer standard for sign-in networks** (2020), which tells a device where the page is [27]. I found no way for an extension to read it. GUESS.
- **Locking the laptop's zone by policy.** Needs enrolment, and would only make the corner clock wrong.
- **Detecting a holiday from location or a strange network.** It watches where a child is, to save a parent two taps.
- **Putting the picture server on the internet for a fortnight.** Already turned down.
- **More room on the laptop so that a second week survives.** The 7-day promise ends it, not room.

## Questions for a parent

1. Is any trip likely to go west of the UK, or last over a week? If neither, most of sections 2 and 3 needs nothing.
2. Before going abroad: does the homework need Bitesize or another UK site? If so, ask the school for paper.
3. At a grandparent's house, is it fine that nobody can add time for the weekend? If not, set more minutes first and see.

## Still unknown

- Whether any of section 1 happens on a real Chromebook. It rests on ChromeOS source and our own code, read together.
- A train operator's, the BBC's and Childline's pages refused me. Those lines rest on search summaries.
- Whether the free Google account type has offline Docs on.
- How often real hotels ask again, and whether ChromeOS changes the laptop's Wi-Fi identity in a way that makes them.

## Links

All read 22 December 2026 unless marked "summary only".

1. ChromeOS, where the sign-in page opens (160.0.8195.16, lines 160 to 235): https://chromium.googlesource.com/chromium/src/+/160.0.8195.16/chrome/browser/ui/ash/network/network_portal_signin_controller.cc . What "tab" and "popup" mean, newest code: https://chromium.googlesource.com/chromium/src/+/refs/heads/main/chromeos/ash/components/browser_delegate/browser_controller.h
2. The proxy policy: https://chromium.googlesource.com/chromium/src/+/refs/heads/main/components/policy/resources/templates/policy_definitions/Miscellaneous/CaptivePortalAuthenticationIgnoresProxy.yaml
3. The two check addresses (160.0.8195.16): https://chromium.googlesource.com/chromium/src/+/160.0.8195.16/components/captive_portal/core/captive_portal_detector.cc
4. Forum thread, March 2024 by its file names: https://forum.netgate.com/topic/186598/captive-portal-only-works-on-mobile-or-chromebook-not-yet-logged-in
5. Chrome's blocking rules, `tabIds`: https://developer.chrome.com/docs/extensions/reference/api/declarativeNetRequest
6. Automatic time zone (160.0.8195.16): https://chromium.googlesource.com/chromium/src/+/160.0.8195.16/chrome/browser/ash/system/timezone_resolver_manager.cc . Google's help, undated: https://support.google.com/chromebook/answer/177871?hl=en-GB
7. The time zone policy, for enrolled devices only: https://chromium.googlesource.com/chromium/src/+/refs/heads/main/components/policy/resources/templates/policy_definitions/DateAndTime/SystemTimezoneAutomaticDetection.yaml
8. A train operator's Wi-Fi page, undated
9. GOV.UK, 11 December 2026: https://www.gov.uk/government/news/platform-for-change-great-western-railway-moves-into-public-ownership-with-satellite-wifi-and-more-seats-to-improve-journeys
10. Another train operator's Wi-Fi page, summary only
11. Written answer, 22 May 2026: https://www.theyworkforyou.com/wrans/?id=2026-05-13.372.h
12. Android hotspots, undated: https://support.google.com/android/answer/9059108?hl=en
13. Which?, 10 April 2026: https://www.which.co.uk/reviews/mobile-phone-providers/article/how-to-save-on-mobile-roaming-charges-aR3ol1H5gHP9
14. Google Docs offline, undated: https://support.google.com/docs/answer/6388102?hl=en-GB
15. The administrator's setting for it, undated: https://knowledge.workspace.google.com/admin/drive/set-up-offline-access-to-docs-sheets-and-slides?hl=en
16. RFC 4226, counted one-use codes, December 2005: https://datatracker.ietf.org/doc/html/rfc4226
17. GL.iNet, choosing what uses the link, undated: https://docs.gl-inet.com/router/en/4/interface_guide/vpn_dashboard/
18. GL.iNet and hotel pages, undated: https://docs.gl-inet.com/router/en/4/faq/connect_to_a_hotspot_with_captive_portal/
19. OpenWrt's default file, `rebind_protection 1`: https://raw.githubusercontent.com/openwrt/openwrt/main/package/network/services/dnsmasq/files/dhcp.conf . What it does: https://thekelleys.org.uk/dnsmasq/docs/dnsmasq-man.html
20. GL.iNet look-up settings, undated: https://docs.gl-inet.com/router/en/4/interface_guide/dns/
21. BBC iPlayer abroad, third-party guide, summary only: https://www.peepstune.com/how-to-watch-bbc-iplayer-abroad-official-options-downloads-and-vpn-limits/
22. Childline, summary only: https://www.childline.org.uk/get-support/contacting-childline/
23. Child Helpline International, list by country: https://childhelplineinternational.org/helplines/
24. The same body's European report, 2024, summary only: https://childhelplineinternational.org/wp-content/uploads/2024/10/European-Mental-Health-Report.pdf
25. Google, turning off a sign-in check for 10 minutes: https://knowledge.workspace.google.com/admin/security/temporarily-turn-off-login-challenges-for-a-user?hl=en
26. Term dates by council, summary only: https://whenishalfterm.co.uk/en/
27. RFC 8908, September 2020: https://datatracker.ietf.org/doc/html/rfc8908
