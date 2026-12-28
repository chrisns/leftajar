# Buy, borrow or build: do we need our own software at all?

Date: 2026-12-22. Prices are what each page showed me today; several are sale prices. Nothing here was installed or run, on a Chromebook or anywhere else.

Tags: **[page: n]** a page I opened today, listed at the end. **[code]** source code or policy file I read today. **[report: name]** taken from a companion report. **[judgement]** my view. **[test]** must be proved on a real laptop.

## 1. Answer

1. **No single product meets the brief.** The one it fails everywhere is the one that matters most: homework free, fun limited, in one account, from one shared pot, changed from a parent's phone.
2. **But two free tools together cover most of it tonight, with no wipe and no new accounts.** LeechBlock NG gives "everything except homework shares 60 minutes a day". SCOUT, a self-hosted parental control for Chromebooks that appeared in September, gives the record of sites and the remote blocking.
3. **So do not start by building.** Try those two for one school week on whatever account a child already uses. It costs nothing and tells you which gaps are real.
4. **If you then build, build only the join:** one shared fun pot, an ask-and-answer button, a readable daily record, and "help sites leave no trace". Google already does the rest for £0.
5. **Do not buy Qustodio for this.** It costs £43.95 to £75.95 a year, and its own blog says it cannot set a time limit on a particular website on a Chromebook [page: 2].

The strongest argument against this project is SCOUT. It is self-hosted, MIT licensed, aimed at family Chromebooks, and has a server you can put on Docker. The strongest argument for the project is that SCOUT, read closely, has the same hole Family Link has: its daily limit counts homework too.

## 2. How each option scores against the brief

"Yes" means documented or readable in code, not proved on a laptop.

| Option | Parent sees sites | Homework free, one account | Works away from home | Ask button | Help sites unlogged | Data held by | Wipe needed | Cost a year |
|---|---|---|---|---|---|---|---|---|
| Family Link | No [report: family-link-baseline] | **No** | Yes | Yes | Not checked | Google | No | £0 |
| Google Admin, free account | On the laptop. I found no free remote view, one loose end (see 8) | No time limits at all | Yes | No | No | Google | No | £0 |
| Same, laptop enrolled | Same | Closing hours only, no daily budget | Yes | No | No | Google | **Yes** | £40 a laptop |
| Qustodio | Yes | **Partly**, by time of day (see 3) | Yes | Not found | Not found | Qustodio | No | £43.95 or £75.95 |
| Mobicip | Yes | Not found | Yes | Not found | Not found | Mobicip | No | from $35.88 |
| NextDNS | Site names only, including background traffic | No minutes, only times of day | Yes, if set by policy [test] | No | Only by turning the log off | NextDNS, UK storage offered | No | £0 or £17.90 |
| **LeechBlock NG** | No | **Yes**, one shared pot, per laptop | Yes | No | Yes, reports nothing. But it *blocks* them unless you list them as exceptions | The laptop | No | £0 |
| **SCOUT** | Yes, today by site, earlier days as totals | **Partly**: a cap on each fun site, no shared pot | Yes, last rules kept | No | **No** | You | No | £0 |
| Open Screen Monitor | Yes, with pictures | No time limits | Rules fail open offline | Partly | No | You | No | £0 |
| Our own small build | Yes | Yes | Yes | Yes | Yes | You | No | £0, or £40 a laptop with enrolment |

**Can the child remove it?** This depends on the account, not the product. On a Family Link account a child can remove any extension without permission. On a managed account the parent can force-install it, free, with no wipe [report: platform-enrolment]. WhitelistVideo's help page says the same about its own product [page: 8]. I found nobody showing Qustodio, SCOUT or LeechBlock working that way, so that is **untested**, not failed.

**Can the child see what is watched?** LeechBlock shows a countdown. SCOUT shows its rules in a pop-up and a reason on its lock page [code]. I did not find a shared child view in the paid products.

Bark is out: the app is sold only in the US, South Africa and Australia [page: 6]. Net Nanny's support page says Chromebooks are not supported [page: 7]. Norton Family lists Windows, Android, iOS and Mac requirements, not ChromeOS [page: 9]. Securly Home works on school-owned devices only [page: 10].

## 3. The serious candidates

### LeechBlock NG: the homework answer already exists
A free, open source (MPL-2.0) blocker with 100,000 users, last updated in October 2026 [page: 11].

- A set can be `*` (all sites) with exceptions written `+site`, and a limit in minutes per day [page: 12, 13]. So: **`*`, plus `+docs.google.com`, `+classroom.google.com` and so on, 60 minutes, every day.** That is the brief's main rule, in a short list of settings.
- **Help sites must be on the `+` list too,** Childline first. Otherwise they use up fun time and close when it runs out. So must Google's sign-in and Drive addresses (`+accounts.google.com`, `+drive.google.com`), or homework can fail on the way in.
- Up to 30 sets, so weekday and weekend can differ. Paths work, so Bitesize can be free while the rest of the BBC is not. A password can guard the settings [page: 11, 12]. Tick "Immediately block pages on these sites once blocking conditions are met", or a page already open stays open [code], and tick all seven days, since weekends are off by default [code].
- It can load a site list from a web address you host. It re-reads it at browser start, not live [page: 14].

What it lacks: any parent view, remote control, extra time from a phone, or a pot shared between laptops. Settings are typed in once per child on the laptop. **Google Admin cannot set them:** the author says that feature is Firefox only [page: 15], and the Chrome version lacks the file Chrome requires [code]. A reset laptop would need them typed again, unless its sync backup is restored.

Use `+google.com` with care: it would free far more than homework.

### SCOUT: very close, very young
github.com/DigiRelevance/Chromebook-parental-control, MIT licence [code, page: 16]. Allowed hours, off days, daily limit, per-site limits, blocked or approved-only lists, usage record, one SQLite file, works offline from the last rules.

Good signs: small (about 3,800 lines, tests aside), clear about its limits, records only site names, and shows "not reporting" after 30 minutes of silence.

Reasons not to simply adopt it, all from reading its code:

- **Homework is not exempt from the daily limit.** The workaround is approved-only mode, no daily limit, and a cap on each fun site. Homework is then free, but four games at 20 minutes each is 80 minutes, not one pot.
- It has not been tested against a determined child, by me or by anyone I could find.
- Whole site names only: it cannot separate Bitesize from the rest of the BBC, or one YouTube video from another.
- Every site is recorded, so **a visit to Childline would be.** No exception list.
- No ask button, no "15 more minutes" button. You edit the limit and change it back tomorrow.
- Created 19 September 2026. The store page shows **2 users** and no ratings. Most commits are by an AI assistant and one person. Expect to own it if you use it.

Safety: use the Docker route with a fixed version, not its `curl | sudo bash` installer, and only after someone has read it. Off-home hosting puts the parent console on the internet behind a PIN, so prefer home-only for a trial.

### Qustodio: the paid benchmark
- Basic £43.95 (5 devices), Complete £75.95, "valid until December 31, 2026" [page: 1]. Treat both as sale prices. A TechRadar page shows £39.95 and £69.95 [page: 3].
- **The decisive line:** "time limits can't be set for a specific website on Android or Chromebook" [page: 2]. The post is from 2021, last edited July 2025, so ask support before relying on it.
- The nearest it comes is a *routine*: a homework hour that does not count towards the daily limit. That comes from search summaries of help pages I **could not open** (they refused me). It frees a time of day, not homework itself.
- On a Chromebook it needs an Android app *and* an extension [page: 4]. Android apps are off by default on managed accounts [report: platform-enrolment], so both must be allowed.
- The Chrome extension scores 2.1 out of 5 from 29 ratings, 18 of them one star. Several say it is easily removed [page: 5]. Some reviewers are plainly the children, so read it as a warning, not a measurement.
- Everything the children visit goes to a company.

### Google Admin with no custom code
Free on a managed account: site blocking, Google's adult-site check, locked SafeSearch, no Incognito, history that cannot be deleted, and extensions the child cannot remove [code; report: platform-enrolment].

What it will not do:
- **No daily minutes.** ChromeOS does have the machinery, even a setting that lets listed web addresses *not count* towards Chrome's limit. The policy file says that one applies only to child (Family Link) accounts [code], and I found no switch for it that a parent or administrator can use. A guide written for families says plainly not to buy Workspace expecting screen-time timers [page: 17].
- **No history on your phone.** I searched the whole published description of Google's Chrome management service. It has minutes per app and counts for known business apps, but no list of websites visited [code]. Visits by person and site need Chrome Enterprise Premium at $6 per person per month, $72 a year each [page: 18, code]. Even that is counts, not a readable record.
- A separate website reporting setting exists, but only for enrolled laptops, and I could not find where its results appear.
- Closing hours need enrolment: £40 per laptop per year, plus a wipe [page: 19].

### NextDNS and other DNS filters
Free up to 300,000 look-ups a month, then £17.90 a year for a household. Over the free limit it simply stops filtering [page: 20]. Useful as a second opinion on adult sites. It cannot count minutes, see searches or pages, or tell homework from play on the same site. Recreation Time is a daily time window, not an allowance [page: 21]. **Optional, not a substitute.** Cloudflare's free plan covers under 50 users [page: 22] but is more set-up for the same result [judgement].

### Other things worth knowing
- **WhitelistVideo** (approved YouTube channels only): £64.99 per child per year, or £239 once for up to five [page: 23]. The only paid item that may earn its place, because YouTube is the biggest loss when leaving Family Link. Free two-hour test. Do not buy yet: a parent-picked page of videos may do.
- **Chrome Monitor**: £19 a year, daily and per-site limits, web dashboard. 28 users [page: 24]. No homework rule claimed.
- **Genkan** (MIT): limits by category, a child page, earning time by quizzes. It is a home gateway, so it stops at the front door [code]. Good ideas on tone.
- **kidCTL** is for Windows and Linux, **screenguard** for Linux, and **Kintrinsic** says it has nothing for ChromeOS [code, page: 25]. Look again when other devices come up.
- **Open Screen Monitor** may be *run* under its licence without copying a line. But it has no time limits and lets everything through when its server is unreachable [report: osm]. Wrong tool.

## 4. What it costs

| Set-up | Year one |
|---|---|
| Trial: Family Link, LeechBlock, SCOUT at home | £0 |
| Free managed accounts, own software, not enrolled | £0, using a domain the household controls |
| Same, laptops enrolled | £40 a laptop list price; VAT not stated |
| If free accounts cannot edit Google Docs | add £70.80 a child plus tax (Starter, £5.90 each a month on a one-year commitment [page: 26]) |
| Qustodio Complete | £75.95 today |
| Google Admin plus Chrome Enterprise Premium | $72 a child, still no homework rule |

Cloud Identity Free includes 50 users [page: 27]. Whether those accounts can make Google Docs on your domain is unsettled [report: migration], and it moves the total more than any product here.

## 5. The smallest custom part

Build only what nobody sells:

1. **One fun pot per child, shared across laptops, that homework never touches.** Closes open pages, counts video.
2. **Ask and answer:** "more time" or "open this site", one tap on a parent's phone, takes effect at once.
3. **A daily record a parent will read,** and the child can read too.
4. **Help sites leave no trace.** No product I checked offered this.
5. **A "gone quiet" alert.**

That is one extension, one small server and one web page. SCOUT is a fair size guide: about 3,800 lines before tests.

**Leave to others:**

| Need | Use |
|---|---|
| Cannot be removed, no Incognito, safe search, adult sites | Google Admin, free |
| Bedtime that survives our bugs, reset-proof | Enrolment, £40 each, only if wanted |
| Lists of bad sites | Google's check, plus NextDNS if wanted. Never our own |
| Phones and tablets | Family Link, where used, stays |
| Screen pictures, AI alerts, live view | Nobody, for now |

**Borrow or write?** The brief says from scratch. SCOUT's MIT licence would allow reuse with its notice kept, unlike Open Screen Monitor. I would still write our own: the pot, the page-closing and the site-with-path rules change its core, and the brief asks for it [judgement]. Its offline day-rollover and "check the rules really applied" ideas are worth copying as *ideas*. Offering the missing features to SCOUT is a real alternative if the parents would rather not own software alone.

## 6. Five cheap tests, any of which could end or shrink the project

Do them in this order. Stop when the answer is good enough.

1. **In Family Link, look for "Unlimited time" on a homework web app on a real Chromebook.** Google documents it only for Android [report: family-link-baseline]. If it works, the main problem is solved with no software.
2. **LeechBlock on the child's current account.** Turn Family Link's daily limit up, keep its bedtime and its limits on Android apps (LeechBlock sees only Chrome), and set the rule in section 3. First check that Childline opens after the limit is spent. Pass: one school week, homework never blocked, fun stops at the limit, and no second account needed.
3. **Add SCOUT at home for the record.** Pass: a parent looks at it on five days out of seven and learns something. If nobody looks, do not build a dashboard.
4. **Does the child remove either extension?** If not in that week, the move to managed accounts can wait.
5. **Before moving accounts: one pretend managed child.** Force-install both extensions, and try to make a Google Doc on the free account.

**Build if** test 2 passes but parents keep walking to the laptop to give extra time, or several laptops need one pot, or the record misses what matters. **Do not build if** one week of tests 1 to 3 leaves nobody annoyed.

Tell the children what is on and why before test 2. SCOUT records help sites, so keep that trial short and say so.

## 7. Risks in this advice

- Two half-tools can clash and will confuse a child when both block. The trial is evidence, not a destination.
- On a Family Link account both extensions can be removed in seconds.
- Fixing SCOUT's server version does not fix its extension. That updates itself from the store and can read every page. The same is true of LeechBlock.
- LeechBlock runs on one volunteer; SCOUT on one person. Either could change or vanish.
- SCOUT was found by one GitHub search. Similar projects may exist that I missed.
- Vendor claims of "Chromebook support" are often an Android app plus a weak extension. Judge on the laptop.

## 8. Not verified

- Anything on a Chromebook, including both extensions together or force-installed.
- Qustodio routines on a Chromebook, and what Basic leaves out. Its help site refused my requests, and the plan table's ticks did not come through as text.
- Whether Chrome shows a local-network prompt when SCOUT talks to a server at home over plain HTTP.
- Where Google shows website reports from enrolled laptops.
- Whether Google's opt-in "URL navigation event" gives a per-visit log in the Admin console without the Premium licence. The setting exists in Google's files [code]. If it does, the free set-up gains a rough history, but still no daily minutes. Google's help site was refusing automated requests, so I could not look.
- Whether NextDNS set by policy covers a laptop on every outside network, such as café sign-in pages.
- Blocksi: its store page and parent page gave me nothing usable. No verdict.
- School products (GoGuardian, Lightspeed, Linewize): no public home price found in search. Not pursued.

## Sources (opened 22 December 2026)

1. https://www.qustodio.com/en/premium/
2. https://www.qustodio.com/en/blog/how-to-put-parental-controls-on-youtube/ (read through the site's own article feed)
3. https://www.techradar.com/reviews/qustodio
4. https://www.qustodio.com/en/blog/introducing-qustodio-for-chromebook/ (same feed; 2021), and https://chromewebstore.google.com/detail/aagckeangbhdegepjkmihamjggeflipg
5. https://chromewebstore.google.com/detail/qustodio/aagckeangbhdegepjkmihamjggeflipg/reviews
6. https://www.bark.us/faq/
7. https://www.netnanny.com/support
8. https://whitelist.video/docs/devices/chromebook/family-link
9. https://uk.norton.com/products/norton-family
10. https://apps.apple.com/gb/app/securly-home/id1349691905
11. https://chromewebstore.google.com/detail/leechblock-ng/blaaajhemilngeeffpbfkdjjoefldkok
12. https://www.proginosko.com/leechblock/examples/ and https://www.proginosko.com/leechblock/documentation/
13. https://www.proginosko.com/leechblock/faq/wildcards/
14. https://www.proginosko.com/leechblock/faq/load-from-url/
15. https://www.proginosko.com/leechblock/faq/managed-storage/
16. https://github.com/DigiRelevance/Chromebook-parental-control and https://chromewebstore.google.com/detail/pdpfmaggficacmfobdjechiidlpljoao
17. https://myowngoogle.com/blog/chromebook-google-workspace-families/ (sells Workspace, so against its own interest)
18. https://chromeenterprise.google/pricing/
19. https://chromeos.google/intl/en_uk/products/device-management/
20. https://nextdns.io/pricing
21. https://nextdns.io/
22. https://www.cloudflare.com/plans/sase-zero-trust.md
23. https://whitelist.video/pricing
24. https://chromewebstore.google.com/detail/ihjlobcibfcmhnnginofnfmkikfakhke
25. https://github.com/0800tim/genkan , https://github.com/forgesworn/kintrinsic , https://github.com/AdrianNoss/kidCTL , https://github.com/adambie/screenguard (last two: GitHub's one-line descriptions only)
26. https://workspace.google.com/intl/en_uk/pricing (half price for the first three months at present)
27. https://cloud.google.com/identity/pricing

Mobicip: https://www.mobicip.com/pricing (Lite, $2.99 a month billed yearly). Its Chrome extension was last updated in March 2025: https://chromewebstore.google.com/detail/mobicip/jpafaidkicnfcohbcfegbokibbghpnee

Code read:
- SCOUT, commit dcfe3b5: core/src/policy.js, core/src/rules.js, extension/background.js, server/src/app.js.
- LeechBlock NG for Chrome, commit e88ef65: manifest.json (no `managed_schema`), background.js, common.js. Chrome's requirement: chrome/browser/extensions/api/storage/managed_value_store_cache.cc in Chromium.
- Chromium policy files, main branch, under components/policy/resources/templates/policy_definitions/: ParentalSupervision/PerAppTimeLimits.yaml, PerAppTimeLimitsAllowlist.yaml, UsageTimeLimit.yaml; UserAndDeviceReporting/ReportWebsiteActivityAllowlist.yaml, ReportWebsiteTelemetry.yaml; CloudReporting/SaasUsageReportingDomainUrlsForProfiles.yaml; Miscellaneous/DeviceRestrictionSchedule.yaml, SafeSitesFilterBehavior.yaml, AllowDeletingBrowserHistory.yaml.
- Google's service description: https://chromemanagement.googleapis.com/$discovery/rest?version=v1
