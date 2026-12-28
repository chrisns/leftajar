# Challenge to "Holidays, trains, grandparents, time zones, sign-in Wi-Fi and days offline"

22 December 2026. Challenges `research.md` in this folder. Reading only: nothing was run, built or tried on a laptop.

**PROVEN** = read in the maker's source or in our own frozen code. That shows what the code says, not that it was seen happening. **DOCUMENTED** = the maker's or charity's own page says so. **REPORTED** = a search summary or a third party. **GUESS** = mine. Numbers in square brackets are links at the end. "Research [n]" means a link in the original. Code paths are under `leftajar-next/`.

## 1. Verdict

**The main finding stands. I tried to break it and could not.** With private browsing off, ChromeOS 160 opens the Wi-Fi sign-in page in an ordinary tab [1][2], and 0.2 judges that tab like any unlisted site (`rules/src/case.ts`, `enforce/src/network.ts`). All five rows of its table agree with the code. PROVEN by reading. Joining from the sign-in screen avoids our extension. PROVEN in source, untried.

**The fix should not be built yet.** It is bigger than it looks, misses some networks, and a grown-up is nearly always there when a laptop joins hotel or train Wi-Fi. Use the way round, one sentence on our closed page, and the trip note. Decide again after test 2.

**What else needs changing:**

1. "Ask first" is a dead end for *every* new site on a trip, not only the Wi-Fi page. The research gives the wrong reason.
2. The Childline claim is right, and now has a proper source. Its cure is incomplete.
3. The advice for America leaves fun shut for four waking hours, and in Los Angeles hands out a new day's minutes at bedtime.
4. A hotspot is not cheap once video or online games run on it.
5. Offline Docs turns itself on for ChromeOS users, by Google's own page.

## 2. What is wrong or incomplete

### A. "Ask first" fails because home is out of reach, not because the internet is

The research says "asking needs the internet, and getting the internet needs the page". That suggests asking works once the Wi-Fi does. It does not.

- An ask goes to the family server (`enforce/src/link.ts`, `sendAsks`). If that server answers only at home, then even on perfect hotel Wi-Fi the ask waits until the family is back. PROVEN by reading.
- This is already accepted gap **G40** in `ACCEPTED-GAPS.md`. The research does not link the two.
- 0.2 then tells the child "Asked. The answer will pop up here." (`worker.ts`). On a trip it will not. `redteam/14.md` already adds "You can go and ask them too".

**So the most useful trip line is missing:** a child on "Ask first" cannot open one new site all holiday. Before leaving, switch "A site on no list" to "The child says", or list what they need. That also removes the worst of the Wi-Fi dead end. The starting setting is already "The child says" (`parent/src/saving.ts`, `firstRules`), so only a family that changed it is caught.

### B. The fix is under-sized and would miss some networks

| Its step | Problem | Status |
|---|---|---|
| "One of the two check addresses" | ChromeOS chooses the address itself and tells Chrome [1][3]. The list has one main address and **four** spares: `play.googleapis.com`, `www.gstatic.com`, `safebrowsing.google.com` and `www.googleapis.com` [4] | PROVEN in ChromeOS's **newest** code. Not checked at the laptops' version |
| The same | Where a network uses the newer standard (RFC 8908), ChromeOS opens **the venue's own page directly**. No check address ever appears, so the fix would not notice [5][6] | PROVEN in newest code. It starts switched on there; I did not check what can switch it off. How many hotels use it: GUESS, few |
| "Teach `judge.of` the same" | `judge.of` knows only an address, never which tab. It is called for the sweep of tabs, a page's first hello, the child's presses, the block list, and our own page when the worker is dead. An exception for one tab must reach each | PROVEN |
| "Do not picture that tab" | 0.1's rule for this (`mayPicture`) also goes by address, not by tab | PROVEN |
| "In that tab only" | Some sign-in pages open a second tab or window. That one would be shut | GUESS, common enough to test |
| Going back to the plain `http` page | Chrome excuses every later hop from its "try https first" habit in the private *window*, on purpose not in a *tab* [7]. It may only add a delay | PROVEN in 160. The effect is unknown |
| "Behind such a page there is normally nothing to play" | Some planes and trains may offer free films or games before you pay | GUESS. Harmless if a child finds one |

"Perhaps 40 lines" is therefore low. My estimate is two or three times that, in the part of 0.2 where a mistake opens games or shuts homework. GUESS.

**The research calls the newer standard a dead end.** That is half right. An extension cannot read it, but ChromeOS does, and it changes which page the child sees.

**Do this instead.** One sentence on our closed page. It opens nothing, so it cannot be abused. In `enforce/src/our-page.ts`, and its copy `trial/extension/src/enforce/our-page.ts`, not run:

```diff
     v.cover ? p(v.cover.body) : null, v.opens ? p('It opens at ' + v.opens + '.') : null,
+    v.cover && wanted && /^http:\/\/[^/]+\/generate_204$/.test(wanted)
+      ? p('Is this Wi-Fi asking somebody to sign in? Ask a grown-up to restart the laptop and join the Wi-Fi from the first screen, before you sign in.') : null,
```

It matches all five addresses by their shared ending. It misses networks on the newer standard, and the trip note covers those. **Test first:** our page given each of the five addresses shows the sentence, and `http://game.example/` does not.

**Do not loosen private browsing.** `bypass-landscape` reads the same Chrome code and calls the ordinary tab a *benefit*, because otherwise the sign-in window is a door our extension cannot see. Both are right. INSTALL.md should keep the setting and gain the trip note.

### C. Childline: right, better sourced, but the cure has holes

I read an archive copy of Childline's contact page taken on **19 December 2026** [8]. It covers the UK and the Channel Islands. From elsewhere a child cannot talk to a counsellor, but can still read the advice on the site. **Upgrade the claim from REPORTED to DOCUMENTED.** The research leaves out that the website still helps.

- **An older page disagrees.** A 2019 "Ask Sam" answer says a UK child with an existing account *can* talk to a counsellor while on holiday [9]. It was still up in May 2024. The contact page is newer and plainer, so plan on "no". A parent could ask Childline.
- **116 111 is not a safe default.** The directory [10] gives France 119 and Italy 19696. Spain, Portugal, Greece and Cyprus have 116 111. DOCUMENTED.
- **I could not find Turkey, which the research uses as an example, in that directory.** So "look the helpline up" and "look for a helpline at childhelplineinternational.org" both fail there. Its state family support line is reported to be 183, and emergencies 112. REPORTED, from a search summary of the ministry's page, in Turkish [15]; whether anyone answers in English is unknown.
- **"Change the words once" is wrong.** The number is in four places in the trial copy: `extension/src/day.ts`, `parent/src/child-page.ts`, `our-page.ts` and `page/curtain.ts`. PROVEN. `tune/12` and `tune/13` already reword some of them, so a third rewording would collide.
- A **link** to the directory would fail the test that lists every web address in the package (`trial/extension/test/parts.test.ts`, line 59). Plain words would not.
- The proposed sentence sends a primary-age child to a long list of countries. Leave it out.

**Do:** take `tune/13`'s "Leftajar never shuts Childline", which is true anywhere. Add only "in the UK". The two lines become "Leftajar never shuts Childline. In the UK, call 0800 1111, or see childline.org.uk" on the cover, and "Leftajar never shuts Childline, and never pictures or counts it. In the UK, call 0800 1111, or see " before the link on our own page. Put the local numbers on the card. Do not add the directory to the help sites unless a parent wants it.

### D. Going west: the way round is weaker than it says

The sums are right. The conclusion is too cheerful. With 04:00 to 23:59 at home, in July:

| Place | Fun is still shut | New day's minutes arrive |
|---|---|---|
| New York | 19:00 to 23:00 | 23:00 |
| Los Angeles | 16:00 to 20:00 | **20:00, at bedtime, as fun opens again** |

So it covers the day but not an evening film, and in Los Angeles it invites play at bedtime. **I still agree not to build a trip mode.** Tell a parent plainly: "In America, fun will be shut in the evening. Watch films on something else."

Two details for the note:

- Wide hours need **both** "Fun shuts at" boxes changed ("Before a school day" and "Any other night") and the opening time for each kind of day used. PROVEN, `parent/src/sheets/limits.ts`.
- "At least a day before" is not the real condition. The laptop must be **on, at home, after you press Save**. A laptop already packed never hears. Changes start "tomorrow" unless you pick "Today".

**Drop the "at home (... here)" patch.** It lengthens a sentence for a young reader, ties the time tests to the machine's own zone, and mends a puzzle a parent can answer in one breath.

### E. A hotspot is cheap only for pictures

"A hotspot costs almost nothing for pictures" is true, because none are sent. A parent will hear "hotspots are cheap".

- Video and online games can use gigabytes an hour, which would soon use up an allowance. My judgement.
- The research's table is for the EU only. The same Which? page names Turkey and Switzerland among places not necessarily included [11]. The research uses Turkey for time zones and does not say so here.

**Add to the note:** "No video or online games on a phone hotspot abroad."

### F. Offline Docs is easier than it says

- "Works only if it was turned on while online" leaves something out. The same Google page says offline **is turned on automatically for ChromeOS users** [12]. DOCUMENTED. The files still have to arrive before leaving, so its advice to check each document holds.
- "Whether the free Google account type has offline Docs on" is listed as unknown. Its own source names **Cloud Identity** among the editions covered and says offline is on by default for organisations [13]. DOCUMENTED. Only a look on the real account is left.

### G. Smaller corrections

| Claim | Correction |
|---|---|
| Holidays count as school days until typed in, given as a finding | True, but it is accepted gap **G43**. The useful part is "before you go" |
| One train operator, "streaming not supported", REPORTED, page refused | It opened for me. It says streaming is **restricted**, and asks for an email and password. DOCUMENTED. A page with a password box is meant never to be pictured |
| Forum thread as support for our fault (research [4]) | It holds two different problems. The first person's Windows laptop failed too, so theirs was probably the network. Only the later reply fits, and it suspects a different way of failing. Weak support |
| "0.1 may picture the form", in the top answer | Its own section says not worth a release. Agreed. It does not belong in the top eight |
| Travel router | Its reasons against are better than its reasons for. For once a year: **no**. Cut to two lines |

## 3. What it missed

1. **Does a laptop need to go at all?** For a hotel week, leaving it at home avoids most of this file. It should be the first question to a parent.
2. **Wi-Fi often asks again.** The way round means signing the child out each time, which closes what they were doing. Fine once a day, tiresome on a train. Test 4 should count it.
3. **A lost laptop is likelier on a trip.** It holds up to a week of unsent pictures. `redteam/9.md` says the files stay locked once the child is signed out or the laptop is off. So: **shut it down when travelling, do not just close the lid.** Take the serial numbers and that page with you. The trip note says none of this.
4. **The end of the trip.** The laptops keep the holiday hours until they are home, on, and somebody changes them back. Otherwise the first school night has holiday hours.

## 4. The trip note I would ship

In place of the research's section 5. Add it to the text in `redteam/18.md`.

> **First, do you need to take a laptop?** Fewer is easier.
>
> **Before you go, with each laptop on at home.** Mark the holiday dates. Set the hours. If "A site on no list" says "Ask first", choose "The child says": nobody can answer an ask while you are away. Leave each laptop open and in use for five minutes after you save. Open each homework document once, and check it is ready to use offline.
>
> **Hotel, café or train Wi-Fi.** Restart the laptop and join from the first screen, before your child signs in. A grown-up fills in the page. If the Wi-Fi asks again, do the same again.
>
> **Phone hotspot.** Homework is fine. No video or online games.
>
> **Abroad.** Childline can only talk to children in the UK. Write the local child helpline and emergency number on a card. Leftajar keeps UK time. In America, fun shuts in the evening whatever you set.
>
> **On the move.** Shut the laptop down fully. Do not reset it or remove an account until you are home.
>
> **Back home.** Turn each laptop on and put the hours back.

## 5. What to measure later

Pretend child only. Keep the research's tests, with these changes.

| Test | Change |
|---|---|
| **1** | Opening the address while online proves only that it is shut. It says nothing about what a worker sees *behind* a sign-in page. Move that part to test 2 |
| **2** (decides everything) | Build the fake network three ways: (a) a jump to a form, (b) the form in a second tab, (c) the newer standard: DHCP option 114 giving an https address, which answers with `captive: true` and `user-portal-url` (from memory of RFC 8910 and 8908; the field names are in the code [5]). It needs a certificate the laptop trusts, so skip (c) if the lab cannot give one. For each, write down the first address in the tab, whether it is shut, and how long the page takes. From the worker, fetch the check address once following jumps and once with `redirect: "manual"`, and note the status. Then try the sign-in screen way for all three |
| **2, extra** | Join a Wi-Fi first inside the child's session, sign out, and see whether the sign-in screen still knows its password. If not, the note must say to have it to hand |
| **3** | Only if the fix is built |
| **4** | Count how often the café asks again in two hours |
| **5** | Drop, with the patch |
| **7** | Drop, unless somebody lends a router |

**Build the fix only if** the way round fails in test 2, or a real trip needs it more than about twice a day.

## 6. Checked and agreed

No trip mode, automatic time zones, location checks or grandparent login. No public address for a fortnight. Keep private browsing off. The "ignores proxy" policy is no cure: I read both the policy and the code [1]. A weekend at grandparents needs nothing. Printed codes wait for a real need. Also opened and as described: a train operator's pages, the 2030 satellite answer, OpenWrt's default, GL.iNet's hotel advice, the 10-minute sign-in setting, and half-term dates.

**Opened, but I did not see the exact line:** that `tabIds` is for session rules only, and that the time zone policy needs an enrolled laptop.

**Not opened, so not confirmed:** the BBC pages, RFC 4226, RFC 8908, the dnsmasq manual, the European helpline report, Android's hotspot help, and router prices. Whether Bitesize works abroad is still open. One forum user and some VPN sellers suggest the pages open and the videos may not. REPORTED, weak. Ask the school for paper.

## 7. Questions for a parent

1. Will a child's laptop go on holiday at all?
2. Will any child be on "Ask first"? If so, the switch before a trip matters more than anything else here.
3. Is a trip to America planned? If not, forget section D.

## Links

Opened 22 December 2026 unless marked "summary only".

1. ChromeOS 160.0.8195.16, choosing where the page opens: https://chromium.googlesource.com/chromium/src/+/160.0.8195.16/chrome/browser/ui/ash/network/network_portal_signin_controller.cc
2. The same version, opening an ordinary tab: https://chromium.googlesource.com/chromium/src/+/160.0.8195.16/chrome/browser/ash/browser_delegate/browser_controller_impl.cc
3. The same version, taking the address from the system: https://chromium.googlesource.com/chromium/src/+/160.0.8195.16/chromeos/ash/components/network/network_state.cc
4. ChromeOS system code, newest, the check addresses: https://chromium.googlesource.com/chromiumos/platform2/+/refs/heads/main/shill/network/portal_detector.h
5. The same, results and the newer standard: https://chromium.googlesource.com/chromiumos/platform2/+/refs/heads/main/shill/network/network_monitor.cc . The switch: network_monitor.h beside it. Field names: capport_proxy.cc beside it
6. The same, handing over the venue's address: https://chromium.googlesource.com/chromiumos/platform2/+/refs/heads/main/shill/service.cc
7. Chrome 160.0.8195.16, trying https first: https://chromium.googlesource.com/chromium/src/+/160.0.8195.16/chrome/browser/ssl/https_upgrades_interceptor.cc
8. Childline, contact page, archive copy of 19 December 2026: https://web.archive.org/web/20261219190230/https://www.childline.org.uk/get-support/contacting-childline/
9. Childline, Ask Sam, 5 September 2019, archive copy of 28 May 2024: https://web.archive.org/web/20240528181034/https://www.childline.org.uk/get-support/ask-sam/about-childline-asksam2/childline-outside-the-uk/
10. Child Helpline International, by country, undated: https://childhelplineinternational.org/helplines/
11. Which?, 10 April 2026: https://www.which.co.uk/reviews/mobile-phone-providers/article/how-to-save-on-mobile-roaming-charges-aR3ol1H5gHP9
12. Google Docs offline, under "Offline is already on", undated: https://support.google.com/docs/answer/6388102?hl=en-GB
13. Google, the administrator's setting, undated: https://knowledge.workspace.google.com/admin/drive/set-up-offline-access-to-docs-sheets-and-slides?hl=en
14. A train operator's Wi-Fi page, undated
15. Turkish family ministry, questions on child services, summary only, date not seen: https://aile.gov.tr/sss/cocuk-hizmetleri-genel-mudurlugu/koruyucu-ve-onleyici-hizmetler/q-0002/
