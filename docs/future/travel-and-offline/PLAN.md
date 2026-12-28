# Plan: holidays, trains, grandparents, sign-in Wi-Fi and days offline

**Verdict: try first. Write the trip note now. Add one sentence to 0.2. Build nothing larger unless test 2 shows that the way round fails.**

Written 22 December 2026. Nothing here has been run.

| Part | Verdict | When |
|---|---|---|
| A. "Before a trip" in INSTALL.md | **Do it,** words only | Before the first trip, even on 0.1 |
| B. One sentence on 0.2's closed page, for Wi-Fi sign-in pages | **Build,** about 10 lines | Before a real child uses 0.2 |
| C. "In the UK" beside Childline's number | **Build,** 5 short lines | Before the first foreign trip on 0.2 |
| D. Letting the Wi-Fi page through in one tab | **Wait** for test 2 | Perhaps never |
| Trip mode, automatic time zones, "at home" beside times, location checks, grandparent login, printed codes, travel router, public address for a fortnight | **Never,** on what we know today | |

**PROVEN**: read in our code or the maker's source, not seen happening. **DOCUMENTED**: the maker or charity says so. **REPORTED**: second hand. **GUESS**: judgement. Links are at the end. Web pages were opened on 22 December 2026; only [2] and [3] were looked at again for this plan, through a summary.
"Trial" means the 0.2 trial copy. Find things by their words, not by line: the code is moving.

## Background
- Leftajar is a Chrome extension and home server. 0.1 takes a picture of a child's Chrome windows once a minute. 0.2 adds limits. Chromebooks, no enrolment.
- **The server and the parent page work only at home.** Away, pictures wait up to 7 days on the laptop. Saved limits still hold. No ask, extra time, "Stop fun" or update gets through, however good the Wi-Fi. This gap is accepted.
- **The fault.** Our setup turns private browsing off, because our extension does not run there. ChromeOS 160 then opens a Wi-Fi sign-in page in an ordinary tab [1]. 0.2 judges that tab like any page on no list. PROVEN by reading; never seen on a Chromebook.

| "A site on no list" says | What the child meets at the hotel |
|---|---|
| "The child says", fun open | The hotel's page. It uses fun time |
| "The child says", fun shut or used up | "Fun is closed now". "This is for school" gets them through, but no child will guess that |
| "Is fun", fun shut | Shut, with no way on |
| "Ask first", at any hour | Shut. The ask cannot reach home |
| Any, once homework hours are over | "The laptop is closed for the night" |

- **The way round.** Join from the laptop's first screen, before the child signs in. Our extension is not running there. PROVEN in source [1], untried.
- **"Ask first" is the bigger trap.** It shuts every new site for the whole trip, not only the Wi-Fi page. The starting setting is "The child says", so only a household that changed it is caught.

## Smallest useful version
Part A alone. It needs no code, helps on 0.1, and covers most of the harm: a grown-up is nearly always there when a laptop joins hotel Wi-Fi.

## Prove first
All on a pretend child. Do not touch a running server.

| Test | How | Decides |
|---|---|---|
| **1. Is it shut?** 1 hour | 0.2 in the ChromeOS test machine (`docs/future/test-lab/`). Set "Ask first". Open `http://connectivitycheck.gstatic.com/generate_204`. Repeat with "The child says" and "Is fun", with fun shut. **Write down the exact address after the # on our page, http or https** | If it is not shut, drop B and D |
| **2. The real thing.** Half a day | Put the test machine on its own small network. A web server answers every plain request with (a) a jump to a one-box form; (b) the same, with the form in a second tab; (c) only if the lab can give a trusted certificate, the newer standard: DHCP option 114 pointing at an https address that answers `captive: true` and `user-portal-url` (check the names in RFC 8910 and 8908). A button on the form lets the machine online. Join signed in, then from the first screen. Note for each: first address in the tab, shut or not, seconds until the page shows | **If the first screen works in all of them, never build D** |
| 2b. Is the Wi-Fi remembered? | Join inside the child's session, sign out, look at the first screen | If not, add "have the Wi-Fi password to hand" to A |
| **3. A real café.** 2 hours | Real laptop, pretend child, 0.1 is enough. Count how often it asks again. Look at the parent page: was the form pictured? | More than about twice a day makes the way round tiresome: see D |
| 4. Homework offline | Two Google documents: open both, mark one. Wi-Fi off, restart, sign in, edit both, Wi-Fi on | If either edit is lost, say in A to mark every document |

## Part A. The trip note (no code)
Do not wait for the tests. Correct it afterwards.
1. Search both INSTALL.md files (`leftajar/` and trial) for "Before a trip". On 22 December neither had it. `docs/future/tunnel-privacy/PLAN.md` asks for it too, so **write one note, not three.** If it is there, merge.
2. Put this under "Afterwards". Lines marked [0.2] go only in trial's copy; drop the marks.

> ### Before a trip
> **First, do you need the laptops at all?** Fewer is easier.
>
> **Before you go, with each laptop on and signed in at home.** Wait until "Still to arrive" has gone and Version says "the newest". Make no new release in the last few days. Open each homework document once and check it is ready to use offline.
>
> [0.2] **Set the holiday now.** You cannot do it from the hotel. Put in the holiday dates and hours. Changes start tomorrow unless you pick "Today". If "A site on no list" says "Ask first", choose "The child says", or list the sites they will need. Then leave each laptop open and in use for five minutes. A laptop already packed never hears.
>
> **Hotel, café or train Wi-Fi.** Restart the laptop. Join from the first screen, before your child signs in. A grown-up fills in the page. If it asks again, do the same again.
>
> **Phone hotspot.** Homework is fine. No game streaming or video.
>
> **While you are away.** No pictures reach home and your own page does not open. The child can still see the newest 30 on the laptop. [0.2] Limits work, but "Stop fun" and extra time do not arrive, so talk instead.
>
> **A week or longer?** The first days' pictures will go, and the page will not mention them. That is the promise: 7 days, then deleted.
>
> **Abroad.** Childline can only talk to children in the UK. Write the local child helpline and emergency number on a card with the laptop, and check both before you go. [0.2] Leftajar keeps UK time. Far to the west of the UK, fun shuts early in the day whatever you set.
>
> **On the move.** Shut the laptop down fully; do not just close the lid. Note its serial number. Do not reset it, add a child or remove an account until you are home.
>
> **Back home.** Plug it in, sign in and leave the lid open for 20 minutes. Look at the oldest day first: it goes first. [0.2] Put the hours and "A site on no list" back, or the first school night has holiday hours.

3. In step 4, "The settings around it", add a line: leave **Google online login frequency** and **Google online unlock frequency** empty. A limit shorter than the trip could lock a child out where there is no internet.
4. Before the first trip, also do the small 0.1 code items that keep a trip safe, and before 0.2 make sure hotel Wi-Fi is not shown as a fault. Check they are not already done.

**Only if going far west of the UK:** set every "fun opens at" early enough and both "Fun shuts at" boxes to 23:59. Fun hours follow UK time, so they can otherwise be shut in the local afternoon. Take films on something else.

## Part B. One sentence on the closed page (0.2)
It opens nothing, so it cannot be abused. Do test 1 first.
1. `extension/src/enforce/words.ts` in trial. Add:
```ts
/** ChromeOS looks for a Wi-Fi sign-in page at addresses that all end this way. A child needs a grown-up, not a lesson about fun. */
export const wifiWords = (url: string | null): string | null => (url && /^https?:\/\/[^/?#]+\/generate_204$/.test(url)
  ? 'Is this Wi-Fi asking somebody to sign in? Ask a grown-up to restart the laptop and join the Wi-Fi from the first screen, before you sign in.' : null);
```
2. `extension/src/enforce/our-page.ts`, in `parts`, straight after the line that begins `v.cover ? p(v.cover.body)`. Import `wifiWords` from `./words.ts`.
```ts
    v.cover && wifiWords(wanted) ? p(wifiWords(wanted)!) : null,
```
3. If a second copy of both files still exists and is still kept in step, change it too.

- **Corrected:** the challenge matched `http:` only. Chrome tries https first in an ordinary tab, and excuses only the private sign-in window [2]. So the address may reach us as https. GUESS; test 1 settles it.
- The newest ChromeOS code has five plain addresses, all ending `/generate_204` [3]. PROVEN there, not checked at version 160.
- **It will miss** networks on the newer standard, where ChromeOS opens the venue's own page. The trip note covers those.

## Part C. "In the UK" (0.2)
Childline's contact page covers the UK and the Channel Islands. From elsewhere a child cannot talk to a counsellor but can read the site. DOCUMENTED [4]. Today 0.2 says "Childline is always open" everywhere.
1. **Apply the pending wording changes for Childline first.** They rewrite the same lines. Check: search for "Leftajar never shuts Childline".
2. Then change only these, in trial:

| File | New words |
|---|---|
| `extension/src/enforce/page/curtain.ts` | "Leftajar never shuts Childline. In the UK, call 0800 1111, or see " then the link |
| `extension/src/enforce/our-page.ts`, main line | "Leftajar never shuts Childline, and never pictures or counts it. In the UK, call 0800 1111, or see " then the link |
| The same file, The line for when the page breaks | "Leftajar never shuts Childline. In the UK, call 0800 1111, or see childline.org.uk" |
| `extension/src/day.ts` | "In the UK, you can call Childline on 0800 1111." |
| `parent/src/child-page.ts` | "Want to talk to someone else? In the UK, call Childline on **0800 1111**. It is free." |

Do not name 116 111: some countries use other numbers [5]. Do not send a child to the world directory: it is long, and not every country could be found in it. 0.1 has the last two lines as well; change them only when a release is going out anyway.

## Part D. Letting the page through (do not start)
**Build only if** test 2 shows the first screen failing, or a real trip needs it more than about twice a day. It is nearer 100 lines than 40 (GUESS), because our judge knows addresses, not tabs, and each place that asks it must learn the exception. **Never** list `gstatic.com` as a site, and **never** allow private browsing to mend this.

## Tests that would fail today
Run `npm run check` in trial, then `node scripts/enforce-browser.ts --keep shots` in `trial/extension/` (about six minutes).
1. New `extension/test/enforce/wifi.test.ts`: `wifiWords` gives the sentence for each address in [3], as http and as https. It gives null for `null`, `http://game.example/`, `http://game.example/x/generate_204` and `http://game.example/?a=/generate_204`.
2. `extension/scripts/enforce-browser.ts`, while fun is stopped (beside "nothing new opens"): open the http check address. Expect our page and "Is this Wi-Fi asking". Then open `https://new.example/`: our page, without it.
3. `extension/test/parts.test.ts`, in the test that builds the package: every "0800 1111" in the built text has "In the UK" in the 80 characters before it. If the help-search filter has put the number in a list, leave that list out.

## Questions for a parent
1. Will the laptops go on holiday at all? If not, stop after Part A.
2. Is any child on "Ask first"? For the trip, is it "The child says", which opens unlisted sites to them, or a list made beforehand?
3. Is a destination far west of the UK planned? If not, ignore that paragraph.
4. Does holiday homework need Bitesize or another UK site? Nobody could confirm it works abroad. Ask the school for paper.

## Running cost
Nothing for us: no service, no storage, no extra calls. Data on a phone is the traveller's cost. Game streaming can use several GB an hour, and roaming fair-use limits can be low. Some countries may not be included. DOCUMENTED [6].

## Privacy
- Nothing new is collected. Nothing works out where a child is, and the sentence appears the same everywhere.
- A lost laptop holds up to a week of unsent pictures, locked once it is shut down. Hence "shut down fully". 0.1 could picture a hotel form with a name and room number. Filling it in from the first screen avoids that. Not worth a release.

## Undo
A: delete the section. B: remove one line and one function. C: put the words back. Each needs an ordinary release to reach the laptops, so make none just before a trip. No stored data, rules or server calls change.

## When to stop
- After A if no laptop travels. After B and C if test 2 passes. That is the likely end. Stop at once if a change for B or C touches `judge.ts`, `network.ts` or the picture rules. That is D by another door.
- After the first real trip, ask what went wrong. If nothing did, close this folder.

## Links (opened 22 December 2026; * carries no date)
1. ChromeOS 160, where the page opens: https://chromium.googlesource.com/chromium/src/+/160.0.8195.16/chrome/browser/ui/ash/network/network_portal_signin_controller.cc
2. Chrome 160, trying https first: https://chromium.googlesource.com/chromium/src/+/160.0.8195.16/chrome/browser/ssl/https_upgrades_interceptor.cc
3. ChromeOS, newest, `kDefaultHttpUrl` and `kDefaultFallbackHttpUrls`: https://chromium.googlesource.com/chromiumos/platform2/+/refs/heads/main/shill/network/portal_detector.h
4. Childline contact page, copy of 19 December 2026: https://web.archive.org/web/20261219190230/https://www.childline.org.uk/get-support/contacting-childline/
5. Child helplines by country*: https://childhelplineinternational.org/helplines/
6. Which? on roaming, 10 April 2026: https://www.which.co.uk/reviews/mobile-phone-providers/article/how-to-save-on-mobile-roaming-charges-aR3ol1H5gHP9
