# Plan: router and DNS controls at home

**Verdict: try first.** One free Google setting is worth a test, for the day a child moves to 0.2. Everything on the router is a parent's own tool, not part of Leftajar: **build none of it**. If the test fails, drop the topic. Little is lost.

Written 22 December 2026. No laptop has been tried. **PROVEN** = read in source or our files, or seen in a look-up. **DOCUMENTED** = the maker says so. **GUESS** = needs a test.

## Background

- Leftajar is a Chrome extension forced on by a free managed Google account, a home server and a parent page. 0.1 takes pictures. **0.2 adds limits and blocking.** Children stay on Family Link until 0.2 is proven, so nothing here is urgent, and it must never hold up 0.1 or 0.2.
- A DNS look-up turns a site name into a number. A family DNS service gives a dead number for adult sites. It sees names only: no comments, searches or video titles.
- A young child can start on a short list of open sites, with Google's adult check behind it. **That check is not switched on by any guide yet: there is no plan for it yet.** **DNS matters only if our extension is dead and Google's check also misses the site.** It is a third layer.

## The idea, and what we know

```
DnsOverHttpsMode       automatic
DnsOverHttpsTemplates  https://family.cloudflare-dns.com/dns-query
```

| Fact | Label |
|---|---|
| A managed account with neither setting makes no private look-ups. The router can read the names | DOCUMENTED [1] |
| It should reach a laptop that is not enrolled: policies carried the same way worked on our test machine | PROVEN for those, GUESS for this one |
| Cloudflare says `0.0.0.0` for a shut site | DOCUMENTED [2], and PROVEN by one look-up today |
| Chrome takes that as the answer and does not ask the ordinary network instead | **GUESS. The whole idea rests on it.** Test 1 |
| In automatic mode, if Cloudflare cannot be reached, every look-up is ordinary. We found no warning | PROVEN piece by piece in source, GUESS as a whole |
| It does not cover guest mode, other accounts, phones, TVs or consoles | PROVEN in source for the laptop, plain for the rest |

**Two rules**
- **Stay on `automatic`. Never `secure`.** With `secure`, a network that blocks Cloudflare leaves the child with no internet, Childline and homework included.
- **Do not set `DnsOverHttpsExcludedDomains`.** Any entry turns off Chrome's own private look-ups for every site. PROVEN in source [3]. The server's name must still resolve.

**Why Cloudflare:** free, no account, shut none of the help sites tried, and does not force YouTube's Restricted Mode, which `docs/future/youtube/PLAN.md` forbids from DNS. CleanBrowsing answers "no such name", which automatic mode may ask again elsewhere. DNS4EU and Control D shut Talk to Frank, and AdGuard shut Brook. PROVEN, one day, one place.

## Never, or not now

| Idea | Verdict | Why |
|---|---|---|
| Router runs the clock or the block list | Never | It cannot tell homework from play, and would cut off pictures and Childline |
| Opening encrypted traffic | Never | Exposes passwords, banks and help sites |
| Pi-hole or another home DNS server | Never for this | One more log, and the house can lose the internet when it breaks. GUESS |
| "On Wi-Fi but silent" check | Dropped | A parent's own use would raise it. For a rare puzzle, look at the router's device list |
| Paid router filter, NextDNS, Control D | No | More of the weakest layer |
| Router filter for TVs, tablets, consoles | Only if a parent asks | A router setting, no code. Open every help site afterwards |
| Turning off hidden site names (`EncryptedClientHelloEnabled`) | Never | Weakens the child's privacy to help the router |

## Smallest useful version

Two settings on each child's account, one small checking script, two lines of words. No server change, no new service, no control on the parent page.

## Steps, in order

LIVE means the folder that holds the running 0.2. Today that is the trial copy. Check first.

**Step 0. Wait** until 0.2 works on the pretend child's account. Then ask for decisions 1 and 2. If either answer is no, do only step 1 and stop.

**Step 1. Clear up clashing advice** (agent).
- If any guide or note advises it, remove the advice to set `DnsOverHttpsExcludedDomains`. Do not open the family server's network to label a filtered site: it has no outgoing network access on purpose.
- Where any advice turns `DnsOverHttpsMode` off, replace it with "automatic, family filter. See `docs/future/home-network-controls/PLAN.md`".

**Step 2. The checking script** (agent). It checks that the filter shuts no help site. New files: `LIVE/proof/scripts/family-names.ts` and `LIVE/proof/test/family-names.test.ts`.

```ts
export type Verdict = 'open' | 'shut' | 'unknown';
export type Reply = { Status: number; Answer?: { type: number; data: string }[] };
export function judge(reply: Reply | null): Verdict;          // null = no reply
export function sum(sites: Verdict[], controls: { adult: Verdict; ordinary: Verdict }): 0 | 1 | 2;
```

- Ask `https://family.cloudflare-dns.com/dns-query?name=NAME&type=A` with the header `accept: application/dns-json` and an 8 second limit, one at a time. PROVEN: it answered this way today.
- `judge`: `0.0.0.0` is shut. Status 0 with any other type 1 number is open. **All else is unknown, never open.**
- Names: every entry in `helpSites` (`contract/src/private.ts`), bare and with `www.`, plus the chat and form addresses found when testing `docs/future/help-sites/PLAN.md`. If either form is shut, the site is shut. One open and one unknown is open.
- Controls first: `nudity.testcategory.com` must be shut and `example.com` open. If not, the run proves nothing.
- Exit 0 all open, 1 any shut (print which), 2 cannot tell. It opens no page, uses a fixed list and knows nothing about any visit.

**Step 3. Tests 1 and 3 on the test machine** (agent, once a parent allows the VM). Its policy server is a stand-in for Google's, so this proves Chrome's half only. If test 1 fails, stop here.

**Step 4. Tests 1, 2, 4 and 5 on a real laptop** with the pretend child's account (parent, about an hour. GUESS). In Google Admin: Devices, Chrome, Settings, Users & browsers, `Trial` chosen, search for "DNS". The menu place is a GUESS: trust the names on `chrome://policy`.

**Step 5. The words, before the setting** (agent). The 0.2 notice promises "Help pages never shut" (`LIVE/parent/src/words.ts`). A filter we do not run could break that, so step 2 must exit 0 first.
- Add to `notice` (the notice is full: agree the line with whoever looks after it, and do not raise the word limit): "Some grown-up sites are also shut by a filter that is not ours. They just look broken. Tell a grown-up if you need one." Correct "look broken" from the photograph in test 5.
- Add to `LIVE/INSTALL.md`: "If a site you said yes to still will not open, the family DNS filter may be shutting it. Leftajar cannot open it."

**Step 6. Turn it on for each child** (parent), after they have read the new line. Record both settings, the date and the undo in `LIVE/INSTALL.md`, section 4. A change can take 24 hours. Then, on each laptop, check that `chrome://policy` shows both settings with OK and that pictures arrive.

**Step 7. Look at two things on the router** (parent, 10 minutes).
1. Is there a rule against private look-ups ("Encrypted DNS", "DNS over HTTPS")? It would turn our filter off at home with no warning.
2. Does it keep a list of sites for each device? For how long, and who sees it? Consider turning that off for a child's laptop.

**Step 8. Keep it honest.** Run step 2 monthly, from any scheduler, never from `family`. Repeat test 1 with the pretend child each March and September, and after any router change. Between those, the filter could be off and nobody would know. Accept that: do not build a watcher.

## Tests

Something else could shut the test page and fool us. So for tests 1, 2, 3 and 5, on the **pretend child only**, set `SafeSitesFilterBehavior` to 0. Look names up at `chrome://net-internals/#dns` and clear the host cache before each try. If that page is shut, open it for this account only. **Put both back afterwards.**

| # | Do | Pass | If it fails |
|---|---|---|---|
| 1 | On a phone hotspot (or the test machine's own network), look up `nudity.testcategory.com`, Cloudflare's harmless test name, without the settings and then with | Real number without, `0.0.0.0` with, 10 of 10 | Real number with: **drop DNS**. `0.0.0.0` without: another filter is in the way, change network |
| 2 | Same name, settings on, home Wi-Fi: 1, 5 and 30 seconds after sign-in, waking and joining Wi-Fi | `0.0.0.0` by 5 seconds, five tries each | Slow: write down the gap. Never at home: do step 7, item 1 |
| 3 | Test machine only: drop traffic to 1.1.1.3, 1.0.0.3, 2606:4700:4700::1113 and 2606:4700:4700::1003. Look up the test name. Open Childline's front page and a homework page | Test name gives a real number, both pages open | A page fails: do not turn it on |
| 4 | Home Wi-Fi, settings on: wait three minutes on a homework page. Then open every help site's front page. Start no chat | New pictures arrive for the homework page, and every help site opens | No picture: remove the settings. A help site shut: do not turn it on |
| 5 | Put the test name on the pretend child's open list, open it in a tab and photograph the screen. Then join a Wi-Fi with a sign-in page | We know what the child sees. The sign-in page appears | No sign-in page: write a short "getting online" note, or drop DNS if travel is frequent |

**These fail today,** because nothing is built or set:
- `judge` gives shut for `0.0.0.0`, open for a real number, and unknown for null, Status 2, Status 3 and an empty answer.
- `sum` gives 2 when the adult control comes back open, even if every help site looks open. With good controls it gives 1 when one site is shut and another unknown, and 2 when one is unknown and none is shut.
- `notice(7)` has a line about a filter that is not ours.
- No advice to set `DnsOverHttpsExcludedDomains` remains.
- Test 1.

## What needs a parent

1. **Do you want this third layer at all?** *Recommended: yes, if test 1 passes, on the day of the move.* Saying no is reasonable: the site list and Google's check do most of the work.
2. **May Cloudflare, not the home router, see the site names the laptops look up?** *Recommended: yes.* The filter cannot work without it.
3. **What if the filter shuts a site your child needs?** We cannot open just one. *Recommended: remove the filter at once for a help site. For anything else, report it to Cloudflare and wait.*
4. **Does a TV, tablet or console worry you?** If not, leave the router's filter alone.

## Cost, privacy, undo

- **Cost:** £0. No storage, no AI, no server load, about 40 small look-ups a month. Speed is unmeasured: in step 4, time 50 page loads with and 50 without. If the middle value is over 50 milliseconds worse, ask a parent.
- **Better:** the router and broadband company get fewer look-ups. **Worse:** Cloudflare gets them, help sites included. It says ordinary logs go within 25 hours, with small samples kept longer. DOCUMENTED [4].
- **Do not say a visit is private.** Childline's name still shows as the page opens, and automatic mode can fall back to the router. PROVEN by look-up and source. This stays an accepted gap.
- **Leftajar stores nothing new,** and must never record what this filter shut: that could hint at a visit.
- **Undo:** clear both settings in Google Admin, reload policies on `chrome://policy`, sign out and in, and check that the test name gives a real number. Remove the line from the notice. No data is touched. Allow up to 24 hours if the laptop is not to hand.

## When to stop

- Test 1 fails, or the settings show an error or never appear on the laptop. Do not try another service or `secure` to rescue it.
- Any help site is shut, even once: remove the settings the same day, then look into it.
- It breaks pictures, updates, homework or getting online, and one sitting does not explain it.
- **Look again only if** Chrome changes how automatic mode works, or a child moves off the site list. DNS then does more, and a free Cloudflare account with its own allow list may be worth a look. GUESS that the free plan includes one. It would also tie look-ups to the parents' account.

## Links

[1], [2] and the look-ups marked "today" were checked again for this plan on 22 December 2026. [3] and [4] were opened that day.

1. https://raw.githubusercontent.com/chromium/chromium/main/components/policy/resources/templates/policy_definitions/Miscellaneous/DnsOverHttpsMode.yaml
2. https://developers.cloudflare.com/1.1.1.1/setup/ (updated 6 May 2026)
3. https://chromium.googlesource.com/chromium/src/+/main/chrome/browser/ash/net/secure_dns_manager.cc
4. https://developers.cloudflare.com/1.1.1.1/privacy/public-dns-resolver/
