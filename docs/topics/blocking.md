# Web blocking and filtering, ages about 5 to 11

Date: 2026-12-22. Design note for children on Chromebooks the household owns. Nothing here has run on a Chromebook.

Labels: **[doc]** a page or source file I opened. **[measured]** I ran it today, once. **[judgement]** my view. **[assume]** not settled, test it.

## 1. Recommendation

1. **Ages 5 to 9: start from a list of open sites.** Everything else shows "not open yet" with an Ask button. Not a blocklist.
2. **Ages 10 to 11: filtered open web**, but only when the parents choose to move that child up. Until then stay on the list.
3. **Four layers, each cheap:** our extension decides and explains; Chrome user policy is the floor if the extension fails; a family DNS service is a second opinion; SafeSearch is locked.
4. **YouTube is closed by default below 10.** Parents add single videos or channels to a family shelf. This is the largest gap left by dropping Family Link.
5. **Google's "Web" results only for ages 8 to 9.** That removes AI answers and picture strips from the results page. Ages 5 to 7 use Swiggle.
6. **An ask must be answered in one tap and open at once.** An allowlist without a fast answer is likely to be abandoned [judgement].
7. **School sites and help sites sit in both the extension and the policy floor,** so neither a crash nor a dead home server closes them.

### Why not a blocklist first

Blocklists miss too much, and disagree with each other. I fetched ten public list files and checked them [measured]:

- Of the 315,199 names in HaGeZi's adult list, OISD's full adult list covers 60%. The other way round it is 39%. Two serious lists, each missing a large part of the other. (Counts of raw names, some obscure, so read this as "far from complete", not a score.)
- The ten cover adult, gambling, social, proxy, shortener and search-engine names. **None** contained poki.com, crazygames.com, roblox.com, discord.com, chatgpt.com, wattpad.com, web.archive.org, translate.goog, sites.google.com or github.io. Those are the doors a child actually meets. (A games list exists in the UT1 set; I saw its size but did not check it.)
- None contained any of the 30 help, health and safety names I tried, or the main UK primary school sites. So overblocking is not their weak point.

The UK Safer Internet Centre and the Department for Education both say no filter is fully effective, and both warn against blocking so much that learning suffers ([SIC](https://saferinternet.org.uk/guide-and-resource/teachers-and-school-staff/appropriate-filtering-and-monitoring/appropriate-filtering), [DfE](https://www.gov.uk/guidance/meeting-digital-and-technology-standards-in-schools-and-colleges/filtering-and-monitoring-core-standard)) [doc].

A primary-age child uses a few dozen sites, so a short list is workable [judgement]. Family Link already offers an approved-sites-only mode and site requests ([Google](https://support.google.com/families/answer/7087030?hl=en)) [doc]. We must beat it on speed, on per-video control and on the reason shown.

## 2. Defaults by age band

These are starting presets. Every line can be changed for each child.

| Topic | 5 to 7 | 8 to 9 | 10 to 11, once moved up |
|---|---|---|---|
| Web | List only | List only | Open, minus closed kinds. New sites appear in the parents' daily summary |
| New site | Ask, picture button | Ask, with a reason | Opens unless a closed kind. Ask for those that may be reviewed |
| Closed kinds (no Ask button) | Adult, gambling, tunnels and proxies, known harmful | Same | Same. Social, chat, dating and link shorteners also closed, but can be asked for |
| Search | Swiggle (web and its own picture search), plus a picture page of open sites | Google, SafeSearch locked, Web results only | Google, SafeSearch locked, normal results |
| Google Images tab | Closed | Closed, can be asked for | Open under SafeSearch |
| Google video, short video, shopping, forum tabs | Closed | Closed | Short video and forums closed |
| AI Mode, Gemini, chatbots, Lens | Off | Off | Off. But AI Overviews still appear in normal Google results; keep Web results only if you mind |
| Search terms | Small list: "try other words" | Same | Same |
| YouTube site | Closed | Closed | Strict Restricted Mode, Shorts closed, counts as fun time |
| YouTube shelf (parent-picked) | Yes, no search | Yes, may ask for a video or channel | Yes |
| YouTube inside school pages | Allowed on listed school sites only | Same | Allowed, Strict |
| Translate | Text translation closed, page translation closed | Page translation closed | Page translation closed; built-in Chrome translate may be turned on |
| Web archives and cached copies | Closed | Closed | Closed, can be asked for |
| Family DNS filter | On | On | On |
| SafeSites adult check | On | On | On |
| Help sites | Always open, never logged, never timed | Same | Same |

**One account, two purposes.** Each open site carries a second label: homework, fun or neutral. Blocking decides *whether* it opens; the time model decides *what it costs*. A site may be both, by path. Never have a separate homework account.

## 3. Who enforces what

| Layer | Job | If it fails |
|---|---|---|
| Extension rules (declarativeNetRequest, "DNR") | Site list, closed kinds, search tabs, redirect to our friendly page. Rules persist without a live worker | Policy floor still holds |
| Extension address check on every move | Moves inside a page, pages served from a site's own cache, `blob:` pages, tabs already open | DNR still catches ordinary loads |
| Chrome user policy | SafeSearch, SafeSites, about 50 fixed addresses, AI off, proxy off. Help and school sites on the allow side | Needs a managed account |
| Family DNS over HTTPS | Second adult-site opinion, also away from home | Falls back to normal DNS |

This assumes the children move to managed accounts (Cloud Identity Free counts) with the extension force-installed. See `findings/platform-enrolment.md` and its verification. **On a Family Link account most of this layer is unavailable.**

### Things that matter in the build

- **Room is not a problem.** DNR allows 30,000 dynamic rules; block and allow rules count as "safe", redirects do not and are capped at 5,000 ([Chrome](https://developer.chrome.com/docs/extensions/reference/api/declarativeNetRequest)) [doc]. One rule can name many domains, and subdomains match automatically ([source](https://github.com/chromium/chromium/blob/3b93884b574aefad8db957378bd158d51f25cada/extensions/common/api/declarative_net_request.webidl)) [doc]. A 17,335-name adult list makes one rule of about 0.3 MB [measured]. No limit on names per rule is documented; test it in Chrome [assume].
- **DNR has a real hole.** It may not see a page that a site's own service worker serves from storage (same Chrome page) [doc]. So when a parent closes a site: change the rule, clear that site's service worker and stored cache, then move any open tab. Also check the address after every load.
- **Restrict pages, not page parts.** Default-deny applies to the main page only. Pictures, scripts and fonts load normally, or most school sites will break. Frames are refused only for closed kinds and for YouTube outside listed sites.
- **Starter list.** Before any school site, open the plumbing: Google sign-in, Docs, Drive and Classroom hosts, and the home server. Miss one and homework stops on day one.
- **Sign-in detours.** Some school sites pass through a login host. The ask card should show "needed by {site}" so the parent can open both together.
- **Match on dot boundaries only.** Never "contains". The old code let `game.example/?x=khanacademy.org` through. Shared hosts (sites.google.com, github.io, Scratch projects) are opened by path, never whole.
- **Page schemes.** Refuse `data:`, `javascript:` and `file:` by policy. Policy deliberately ignores `blob:` ([source](https://github.com/chromium/chromium/blob/3b93884b574aefad8db957378bd158d51f25cada/components/policy/content/policy_blocklist_navigation_throttle.cc)) [doc], so the extension checks those. `about:blank` needs care because some sites use it for pop-ups [assume].

### Why the list lives in the extension, not in policy

Policy could do it alone: block `*`, then allow names. It holds even if our code dies. But it takes 1,000 entries at most ([policy](https://github.com/chromium/chromium/blob/3b93884b574aefad8db957378bd158d51f25cada/components/policy/resources/templates/policy_definitions/Miscellaneous/URLAllowlist.yaml)) [doc], changes usually take minutes but may take up to a day (`findings/platform-apis-verify.md`), and Chrome shows its own page, not our Ask page. **Decision: extension holds the list; policy holds the floor.** The price is honest: if the extension is dead, a young child gets the filtered web, not the short list. The missing heartbeat must alert the parents. Keep "block `*`" as an optional strict mode, once the list has been stable for a month.

### Policy floor

SafeSearch and the adult-site filter are **off by default outside schools**, so they must be set ([Google](https://support.google.com/chrome/a/answer/2657289?hl=en)) [doc].

| Policy | Value |
|---|---|
| ForceGoogleSafeSearch | true |
| SafeSitesFilterBehavior | 1. Checks pages and frames with Google and costs nothing extra. It sends addresses to Google; names on URLAllowlist skip the check (source above) [doc] |
| ForceYouTubeRestrict | 2, even while YouTube is closed |
| URLAllowlist | Help sites, school sites |
| URLBlocklist | Section 4 addresses, other search engines, `data:`, `javascript:`, `file:` |
| GenAiDefaultSettings, GeminiSettings, AIModeSettings, SearchContentSharingSettings | 2, 1, 1, 1. These cover Chrome's own buttons only, not the websites |
| TranslateEnabled | false (true allowed at 10 to 11) |
| ProxySettings | direct |
| DnsOverHttpsMode, DnsOverHttpsTemplates | automatic, `https://family.cloudflare-dns.com/dns-query` |
| DnsOverHttpsExcludedDomains | the home server's domain, so local names still resolve. ChromeOS 131 or later |
| Incognito, other extensions, Android, Linux, extra accounts | off, as the platform report says |

Definitions: [policy folder](https://github.com/chromium/chromium/blob/3b93884b574aefad8db957378bd158d51f25cada/components/policy/resources/templates/policy_definitions).

## 4. Side doors

| Trick | Evidence | Answer |
|---|---|---|
| Google Translate as a proxy | Chrome's SafeSites check unpacks `translate.google.*?u=`, AMP and old cache addresses, but the code has no case for `translate.goog` ([source](https://github.com/chromium/chromium/blob/3b93884b574aefad8db957378bd158d51f25cada/components/url_matcher/url_util.cc)) [doc] | Close `translate.goog` and `translate.google.*` in policy and extension |
| Google cache | Gone. Google removed the links and the `cache:` search ([changelog](https://developers.google.com/search/updates)) [doc] | Close the old host anyway |
| Web archive | In none of the ten lists [measured] | Close archive.org's web section; allow by request |
| AMP copies | Handled by SafeSites | Close cdn.ampproject.org as a page |
| Web proxies | **Neither family DNS service stopped the two proxy sites I tried** [measured] | HaGeZi bypass list, 15,458 names. In list-only mode they are closed anyway |
| New proxy on a free host | No list keeps up | List-only mode. In open mode, treat github.io, pages.dev, netlify.app, vercel.app, replit.app, weebly.com and Google Sites as "ask" |
| Number addresses (http://1.2.3.4) | n/a | Closed, except the home server |
| Another search engine | No SafeSearch lock there | Only one engine open per child. HaGeZi's 100-name list of engines without safe search helps in open mode |
| Google result links | `google.com/url?q=` forwards | Judge the destination. DNR should re-check each redirect [assume] |
| Picture search inside Docs or Slides | Not tested | Check it on the laptop |
| Phone hotspot or other Wi-Fi | Router filtering does not travel | Nothing here depends on the router |

A child who finds a door is not in trouble. Close it, tell them why, move on.

## 5. Search

**Swiggle for 5 to 7.** Made by SWGfL in the UK. It says results come from its approved sites, it checks each search before running it, and it is aimed at Key Stages 1 and 2. It also says plainly that it is not a web filter ([FAQ](https://swiggle.org.uk/FAQs/)) [doc]. A result may still lead to a site not yet open; the child then sees Ask.

**Kiddle: not chosen.** Later results are ordinary adult-audience pages filtered by SafeSearch ([Kiddle](https://www.kiddle.co/about.php)) [doc], and Common Sense Media reports some violent images and rates it 8+ ([review](https://www.commonsensemedia.org/website-reviews/kiddle)) [doc].

**Google, 8 and up.** SafeSearch covers explicit results. It does not judge scary or sad ones.
- AI Overviews cannot be turned off, but Google's Web filter shows text links without them ([Google](https://support.google.com/websearch/answer/14901683?hl=en)) [doc]. The extension adds that filter to every search (`udm=14`).
- Close AI Mode and Images by address: `udm=50`, and `udm=2` or `tbm=isch`. **These codes come from OSM's rule file, which says Google changes them.** I did not try them on Google. Add a weekly self-test.
- Do not rely on an age setting. Google's under-18 defaults are for Education editions only, and even there AI Mode is available ([Google](https://knowledge.workspace.google.com/admin/getting-started/editions/control-access-to-google-services-by-age)) [doc].

**Search terms.** A list of about 40 whole words that we write ourselves, checked only on the search page, never in documents or messages. Longer lists catch innocent words. Two outcomes:
1. Adult word: "Try some other words". Do not repeat the word on screen.
2. Worry word (for example hurt, scared, hate myself): show the help card with Childline and "talk to {grown}" above the results. Never logged. Whether parents are ever told is **their decision, made openly with the children**.

**Pictures.** The real controls are SafeSearch, no Images tab and a short site list. Skip picture-scanning AI: slow on low-end laptops and wrong too often to trust [judgement].

## 6. YouTube

**What is lost by leaving Family Link.** Supervised YouTube accounts are for personal accounts, not organisations ([YouTube](https://support.google.com/youtube/answer/10315824?hl=en)) [doc]. YouTube Kids is set up through a parent's or Family Link account ([YouTube](https://support.google.com/youtubekids/answer/6172308?hl=en)) [doc]. On a managed child account that blocks extra sign-ins, assume neither works [assume]. Keep YouTube Kids on a TV or tablet, if a household has one.

| Option | Verdict |
|---|---|
| Open YouTube with Strict Restricted Mode | Ages 10 to 11 only. Automatic, hides comments, does not block all unsuitable videos, and quality varies ([admin page](https://knowledge.workspace.google.com/admin/youtube/manage-your-organizations-youtube-settings), [help](https://support.google.com/youtube/answer/174084?hl=en)) [doc] |
| Google's "approve videos" for organisations | Do not plan on it. The page says it works for any Workspace edition, then says users need an Education account. Cloud Identity is not mentioned |
| Single addresses, `youtube.com/watch?v=...` | Works in policy too; Google gives it as an example ([format](https://support.google.com/chrome/a/answer/9942583?hl=en)) [doc]. But the full page still shows other videos, and clicking one does not load a new page |
| **Our own shelf page** playing approved videos in YouTube's embedded player | **Chosen.** No feed, no search, no comments |

Shelf rules:
- The page must be an ordinary HTTPS page, because YouTube requires a Referer header from the embedding site, and forbids covering the player ([YouTube](https://developers.google.com/youtube/terms/required-minimum-functionality)) [doc]. An extension page may fail this [assume].
- Pause by stopping the player or leaving the page, not by drawing over it.
- A channel approval means "these uploads, plus new ones". Ask the parent to choose "this video", "this list" or "whole channel".
- Whether end-of-video suggestions can lead away must be tested; the address check refuses them anyway.
- **Strict mode may fight the shelf.** ForceYouTubeRestrict at 2 may also filter the embedded player, so a video the parent approved could refuse to play. If so, use 1 or 0 for the list-only bands, where YouTube itself is closed anyway [assume].
- **The account may outrank the laptop.** Google says YouTube settings in the Admin console override device settings for signed-in users (admin page above) [doc]. Set both the same, and check what a signed-in child on Cloud Identity really gets.
- A teacher's embedded video on a listed school site plays, and is homework.

## 7. DNS filtering or browser rules?

**Browser rules first, DNS as backup.** DNS sees only a site's name. It cannot open one YouTube video, close Google Images, explain itself or offer Ask.

I asked both services directly over DNS over HTTPS [measured, one try, UK, 22 Dec]:

| Name | Cloudflare for Families | AdGuard Family |
|---|---|---|
| Google, Bing, DuckDuckGo | Safe search forced | Safe search forced |
| YouTube | **Untouched** | Moderate restricted |
| onlyfans.com, e621.net | Both blocked | Both blocked |
| nudity.testcategory.com (Cloudflare's own test name) | Blocked | Not blocked |
| archiveofourown.org (fan fiction, some of it adult) | Not blocked | Blocked |
| Two web proxies, a games site, a gambling site, Reddit | None blocked | None blocked |
| character.ai, omegle.com | Not blocked | Blocked |
| brook.org.uk (young people's sexual health charity) | Open | **Blocked** |
| childline.org.uk | Open | Open |

**Choose Cloudflare**, because it did not block a health charity. AdGuard caught more in this tiny sample, so a stricter family could fairly choose it; the site list does the main work either way. Setup and DoH address: [Cloudflare](https://developers.cloudflare.com/1.1.1.1/setup/) [doc]. Set it by Chrome policy, not only on the router, so it travels. Use "automatic" mode at first: "secure" mode fails outright when DoH is unreachable, and hotel Wi-Fi may do that [assume]. Whether this policy applies to a managed user on an *unenrolled* Chromebook is not shown on Google's page. Test it.

**If the home runs its own DNS filter,** its log will hold names of help sites. Exclude the help list from that log, or the promise "never logged" is false. Do not add Pi-hole or similar for this project.

## 8. Lists, licences and sizes

Entry counts from the files or publisher's page today.

| List | Entries | Licence stated | Use |
|---|---|---|---|
| [OISD nsfw small](https://oisd.nl/) | 17,335 | GPL-3 ([FAQ](https://oisd.nl/faq)) | **Yes, on the laptop.** Popular adult sites; 92.5% also in HaGeZi [measured] |
| OISD nsfw full | 490,910 (8.4 MB) | GPL-3 | Server only, to label an ask |
| [HaGeZi](https://github.com/hagezi/dns-blocklists) NSFW | 315,199 (5.0 MB) | GPL-3 | **Yes, server**, to label an ask |
| HaGeZi bypass (DoH, VPN, proxy) | 15,458 | GPL-3 | **Yes**, on the laptop in open mode |
| HaGeZi gambling mini / social / shorteners | 71,593 / 8,312 / 9,353 | GPL-3 | Open mode only |
| HaGeZi no-safe-search engines | 100 | GPL-3 | Open mode only |
| [StevenBlack](https://github.com/StevenBlack/hosts) porn / gambling / social | 76,843 / 6,753 / 3,808 | MIT | Fallback if GPL is a worry. Merges other sources, so check theirs |
| [Block List Project](https://github.com/blocklistproject/Lists) porn | 953,393 (18.5 MB) | **Conflict:** file says MIT, repository says Unlicense | No. Large, last changed in July |
| [UT1 Toulouse](https://dsi.ut-capitole.fr/blacklists/index_en.php) | adult 4,600,389; games 35,396; many others (26.6 MB packed) | **Conflict:** page shows CC BY-SA 4.0, hidden page data says BY-NC-SA | Later, for its *games* label. Not needed for v1 |
| [IWF list](https://www.iwf.org.uk/our-technology/our-services/url-list/) | n/a | Members only | Not available to a family |

**Licence rule:** the home server downloads lists when it runs. Never put a GPL list inside the extension package or our repository. Private use at home is then simple; publishing would need a fresh look. This is a reading, not legal advice.

**Server rules:** refresh nightly; keep yesterday's copy if the new one is empty, fails to parse or changes by more than 20%; remove any help or school name before use; show parents which list caused a block.

Memory is modest: the largest useful lists took about 25 to 35 MB in Node on a desktop computer, and decisions took microseconds [measured]. Chrome on a Chromebook will differ, so keep big lists on the server.

## 9. Ask to unblock

1. Child lands on "This site is not open yet", taps **Ask**, taps a reason. Words are in `child-ux.md`.
2. The server adds a plain summary: site name, which child, the reason, what page they came from, and any label from the lists or family DNS. **It looks names up; it does not open the page.** A server fetching addresses chosen by a child could be pointed at the home network.
3. The parent sees one card with four choices: **Yes, always / Yes, today / Just this page / Not this one.** A second small choice: homework or fun, and "all children".
4. The laptop gets the new rule by push, and the waiting tab opens by itself. Target under 10 seconds.
5. No answer is never a no. The ask waits.
6. One ask for each site at a time. After a no, seven days before asking again.

Details that prevent trouble:
- Suggest the narrowest sensible scope. For a shared host, "Yes, always" means that path only.
- Closed kinds have no Ask button, only "Tell a grown-up". A parent can still open a misjudged site from their own screen.
- **Offline or away:** rules are kept on the laptop, so known sites work. Asks queue. A parent standing there can enter a code to open one site for today. The server needs a secure address reachable from outside the house, or asks work only at home.
- Do not record failed typing as misbehaviour. Show parents "new sites asked for", not "attempts".
- **First week: learn, then close.** With the children told, run in watch-only mode for a week, list the sites used, and tick them open together. This makes the first list good.

## 10. Help sites

Always open, never logged, never timed, in the extension's highest rule *and* policy URLAllowlist.

Start with: childline.org.uk, nspcc.org.uk, samaritans.org, giveusashout.org, youngminds.org.uk, kooth.com, ceop.police.uk, ceopeducation.co.uk, winstonswish.org, hopeagain.org.uk, beateatingdisorders.org.uk, nacoa.org.uk, nationalbullyinghelpline.co.uk, coramkidscape.org.uk, childrenscommissioner.gov.uk. Childline and NSPCC refused my automated visit, and CEOP sent it to an outside bot-check host, so I did not see those three sites. Open them by hand, including Childline's chat, and allow any extra hosts they pass through. Otherwise the list would block the very page it promises to open.

**A parent decision:** themix.org.uk works, but serves under-25s and has sections on sex and drugs. It is left off the start list. The same question applies to some others for a very young child.

**These lists rot.** Today papyrus-uk.org forwards to an insolvency firm's page about the charity's administration, and Kidscape and Family Lives now forward to Coram addresses [measured]. A lapsed name that is always open and never logged is a hole. So: exact names, checked monthly by the server for a changed destination, reviewed by a parent twice a year. No link shorteners, no look-alike matching (the old build had both).

Be truthful with the children: *our* system keeps no record. Chrome's own history, Google, DNS and the site itself may.

## 11. Order of work

**v1:** list-only mode, Swiggle or Google by band, Ask, SafeSearch lock, Images and AI Mode tabs closed, policy floor, help list, address check, one adult list, Cloudflare DNS, YouTube closed with the shelf holding single videos.
**Next:** Web-results rule, search words, channel approvals, list labels on asks.
**Only when a child moves up:** open mode and the bigger lists.
**Never:** picture AI, reading page text, breaking encryption with a home certificate, fuzzy matching.

**Prove on one real laptop before relying on it:**
1. Unlisted site shows our page; approve it; it opens in 10 seconds.
2. Close a site that works offline; confirm it does not reopen from its own cache.
3. Kill the network, then the home server. School and help sites still open.
4. Stop the extension (parent account). The policy floor still refuses the adult test page.
5. Try each side door in section 4, and `blob:`, `data:` and `about:blank`.
6. Every `udm` rule, and SafeSearch on google.com and google.co.uk.
7. Picture search inside Docs; YouTube inside Slides.
8. Shelf video: plays with Restricted Mode at Strict, ends, suggestions refused. Check what the signed-in child sees on YouTube itself.
9. DNS policy applies on the laptop, at home and on a phone hotspot, and hotel-style sign-in pages still work.
10. Each child's real homework list, start to finish, with a parent watching.

## 12. What I tested, and what I did not

A small reference of the decision order passes 39 of 39 tricky addresses (look-alike names, doubled video IDs, encoded number addresses, translate copies, shared hosts). It proves the *order of decisions* only. It ran in Node, not in Chrome, and DNR cannot run it as written: DNR takes the site and path rules, and the address check runs the function. The code and its tests are a throwaway and are not published here.

Not tested: anything in Chrome, on ChromeOS, or under a real policy. Other limits:
- DNS answers are one sample from one place on one day.
- "Overlap" compares names as listed, so it is approximate.
- Effectiveness of filtering for this age group was not researched; the case for list-only rests on the gaps above and on judgement.
- OSM was read for ideas only. No code was copied.

## 13. Questions for the parents

1. Which help sites suit each child's age, and is The Mix one of them?
2. Is YouTube on the laptop needed at all before 10, beyond the shelf?
3. If a child searches something worrying, do you want to know? Tell the children the answer.
4. Is any child ready for the open web, or do all start on the list?
5. May the server be reached from outside the house, so Ask works while a parent is out?
