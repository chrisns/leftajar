# Router and DNS controls as a second layer

Researched 22 December 2026. Reading, searching and a few dozen small name look-ups only. Nothing was built, changed, bought or signed up for.

Labels: **PROVEN** = read in source code or a maker's own specification, or seen in a look-up today. **DOCUMENTED** = the maker, a regulator or a published study says so. **GUESS** = my inference, or only seen in a search summary. Numbers in brackets are the links at the end.

## 1. The answer

1. **Do not build anything.** Set two policies that already exist, and treat the router as a parent's tool, not as part of Leftajar.
2. **The most useful DNS filter is set on the account, not on the router.** It should travel with the laptop. The code suggests that a policy on a managed account does reach a laptop that is not enrolled, which docs/ had left open (section 3). It still needs one test.
3. **Choose the filter by how it says no.** In the "automatic" mode that docs/ recommends, ChromeOS asks again without the filter when the answer is "no such name". Cloudflare's family filter answers "0.0.0.0", so it should hold. CleanBrowsing answers "no such name", so in that mode it may be no filter at all. This is the main new finding.
4. **It is a weak filter for adult sites and does nothing about what a child types or watches.** An independent test saw free family DNS services stop between 52% and 92% of adult sites. None can see a comment in a shared document, a video title or a search.
5. **What the router alone can do:** cover guest mode, a wiped laptop, a second account, and the devices Leftajar does not run on. Only at home, and only by device, never by child.
6. **There is a real clash with the help-site promise.** A router filter that works can also see, log or block help sites. Of the six family filters I tried today, two block Talk to Frank and another blocks Brook. See section 5.
7. **The one router idea worth keeping for later** is a yes or no: "the laptop is on the home Wi-Fi but Leftajar is silent". It could spot a removed account or a wiped laptop. Not before 0.2, and only if silence turns out to be hard to read without it.

### What I would do, in order

| Step | When | Cost | Why |
|---|---|---|---|
| A. Turn on Google's adult-site check and locked SafeSearch | Before a real child uses it (already asked for in redteam/1.md) | £0 | The first line. It sees whole addresses, not just names |
| B. Run test 1 in section 9, then set the family DNS policy on a child's account | With A, or any time before 0.2 | £0 | A second opinion that goes everywhere with the laptop |
| C. A parent looks at five things on the router (section 7) | Any quiet evening | £0, about 20 minutes | Logs, help sites, guest Wi-Fi |
| D. A basic family filter on the network used by TVs, tablets and consoles | Only if those devices worry a parent | £0 | Leftajar cannot reach them |
| E. "On Wi-Fi but silent" check | After 0.2, if needed | £0, small code | Section 8 |

**Not worth doing:** a home DNS server for this project, a paid router subscription, reading inside encrypted traffic, chasing VPNs, or using the router to enforce time limits.

## 2. What docs/ already says, and what changes

`topics/blocking.md`, `bypass.md`, `arch-policy-first.md` and `future/tunnel-privacy/research.md` cover the basics. New or different:

| Earlier note | Now |
|---|---|
| "Whether this policy applies on an unenrolled Chromebook is not shown" (blocking.md). It "may not reach unenrolled laptops" (tunnel-privacy) | The code passes the main user's policies to the part that sets DNS, and asks whether the **account** is managed, not the laptop. Good evidence, not a test. Section 3 |
| Automatic mode can fall back to ordinary DNS when the service cannot be reached | It also falls back when the service answers "no such name". So the choice of filter matters. Section 3 |
| `bypass.md` says DNS policy off, `arch-policy-first.md` says family filter | Keep the family filter. "Off" hands every site name, help sites included, to the router |
| Neither family service stopped web proxies | Two others do: CleanBrowsing and OpenDNS FamilyShield stopped both proxies I tried. Neither is a good swap. CleanBrowsing says "no such name" (section 3), and OpenDNS does not force safe search |
| Pi-hole: do not add | Agreed. Nothing found today changes that |

## 3. How a Chromebook looks names up, and what policy controls

All of this is Chromium or ChromeOS source, "main" branch, read 22 December 2026. A shipping laptop may be a few versions behind.

**Does the policy reach an unenrolled laptop?**

- ChromeOS copies the first signed-in user's policies into the laptop-wide set. The conditions listed in the code are that this is the main user and that they have a policy source. Enrolment is not one of them. PROVEN [1]
- The DNS manager has two routes: a managed account reads the laptop-wide settings, an unmanaged one reads its own. PROVEN [2]
- So `DnsOverHttpsMode`, `DnsOverHttpsTemplates` and `DnsOverHttpsExcludedDomains` should all work on a child's laptop. **GUESS until tested.** I did not find the line that decides whether an account counts as managed.
- They apply from sign-in to sign-out. The manager clears them on the way out so they do not reach the sign-in screen. PROVEN [2]. **Guest mode and other accounts are therefore not covered.**
- If the policy is not set, Google's file says managed accounts default to "off": plain look-ups that the router can read. PROVEN [3]

**"Automatic" falls through on "no such name".**

- ChromeOS's own look-up helper has a plain instruction to ask again over ordinary DNS after that answer, unless the mode is "secure". PROVEN [4]
- Chrome does its own look-ups too. In automatic mode it lists the private look-up first and the ordinary one second, and moves on after a failure. "No such name" is passed along as a failure with moving on allowed. PROVEN for each piece [5][6]. That they join up this way on a laptop is a GUESS.

| Service | Its answer for a blocked site (seen today) | In "automatic" mode |
|---|---|---|
| Cloudflare for Families, Control D family | 0.0.0.0 | Counts as an answer, so it should hold |
| AdGuard Family, OpenDNS FamilyShield, DNS4EU child | A different address, not the site's own | Should hold |
| **CleanBrowsing Family** | **No such name** | **Asks the home or café network instead. May not filter at all** |

"Secure" mode closes this gap, but if the service cannot be reached the laptop finds nothing at all. Hotel and café sign-in pages are the obvious risk. Stay on automatic.

**Android apps.** The helper's notes say it also serves Android apps, following Chrome's DNS setting [7]. So the policy filter should cover ordinary Android look-ups as well. DOCUMENTED. An app can still carry its own private look-ups. GUESS.

**A small trap.** Setting `DnsOverHttpsExcludedDomains` makes Chrome stop its own private look-ups so that they reach the ChromeOS helper. PROVEN [2]. It should end the same way, but it is a second path. The helper's notes also say Chrome's look-ups never go through it [7], which does not match. Do not set this policy unless something needs it, and test again if you do.

**The laptop's fixed name on the network.** Changing the Wi-Fi hardware address at random is off by default in the source. PROVEN [8]. Google can turn features on remotely, so check it on a child's laptop. A router rule for one laptop depends on it.

## 4. What the filters catch

### Published tests

| Test | Result | Note |
|---|---|---|
| AV-Comparatives, July 2025: six free services, 1,000 adult sites, 200 child-friendly sites [9] | Best 92% (Yandex), worst 52% (Control D). No child-friendly site blocked by any | CleanBrowsing 84%, DNS4EU 83%, NextDNS 68%, as I read a table that lost its layout. **Cloudflare was not tested** |
| University study, 2025: routers, DNS services and one program against a million popular sites [10] | An Asus router that uses Cloudflare for Families stopped 63.8% of adult sites. OpenDNS 73.5% | The same router let through over 95% of gambling sites. Netgear's strictest "Child" level stopped only 5% of adult sites, yet blocked more than a quarter of news and government sites |

DOCUMENTED. **So the filter this project prefers missed about a third of adult sites in the only independent test I found.** That is acceptable for a second opinion and not for a first. The extension's site list and Google's own check come first.

**Evidence against filters altogether.** Two Oxford studies, published in 2018, found that home filters made no useful difference to whether young people saw sexual material. The first estimated that between 17 and 77 homes would need a filter to protect one child [11]. DOCUMENTED. Limits: they relied on people's own accounts, looked mainly at older children, and did not test a locked-down laptop. My reading: a filter may still stop an accident, but nobody should relax because one is on.

### My own look-ups today

One try, from one place: 25 help addresses and 21 others, asked of six family filters, with Cloudflare's unfiltered service for comparison. PROVEN as a snapshot only.

| Name | Cloudflare family | CleanBrowsing | OpenDNS | DNS4EU child | Control D family | AdGuard family |
|---|---|---|---|---|---|---|
| The 25 help addresses | **All open** | All open | All open | Talk to Frank blocked | Talk to Frank blocked | Brook blocked |
| Two web proxies | Open | Blocked | Blocked | Open | Open | Open |
| A well-known VPN's site | Open | Blocked | Open | Open | Open | Open |
| reddit.com | Open | Blocked | Open | Open | Open | Open |
| character.ai | Open | Open | Open | Open | Blocked | Blocked |
| Roblox, Discord, some games sites | Open | Open | Open | Open | Open | Open |
| Safe search on Google | Forced | Forced | Not forced | Forced | Forced | Forced |

**Cloudflare for Families stays the right choice.** It is free, it needs no account, it blocked none of the help addresses, and it answers in the way that should survive automatic mode. Its record is not spotless: on launch day, 1 April 2020, it blocked LGBTQIA+ sites by mistake and fixed it the same day [12]. So check the help list on a timer, not once.

## 5. The help-site promise: a choice for the parent

The promise is that Childline and similar sites are never pictured, logged or blocked. Our code can keep that. A router can break it without anyone meaning to.

| | Laptops use the family filter by policy | Laptops use the home router's look-ups |
|---|---|---|
| Who sees the site name | Cloudflare | The router, and whoever it asks |
| Kept for | Cloudflare says it deletes its logs within 25 hours and does not keep the full internet address [13] | Whatever the router is set to. Not known |
| Router's own DNS filter works on the laptop | **No** | Yes |
| Filter works away from home | Yes | No |
| Help site blocked by mistake | None today | Depends on the router's list |

**I recommend the left column.** It protects both the filter and the promise. The cost is plain: a DNS filter on the router then does nothing for the laptops while the child is signed in.

Three honest limits:

- **Private look-ups do not hide everything.** The site's name normally also shows when the connection opens. Newer sites can hide it (ECH, a published standard since March 2026 [14]). Today YoungMinds, Shout, Papyrus and Mermaids advertised that. **Childline, the NSPCC and Kooth did not.** PROVEN by look-up, using a rough check of the raw reply. So a router that studies traffic could still record a Childline visit.
- **Automatic mode can slip back to the router** if Cloudflare cannot be reached.
- **So keep the wording in docs/:** "we do not keep it", never "nobody can know". Childline itself warns that parental control software may still show a visit. GUESS, from a search summary.

**If a parent prefers the right column,** the router must not keep browsing logs for the laptops, and all help sites must be on its allow list and re-checked monthly.

## 6. How it is got round

| Way round | Router filter | Policy filter on the account | What actually helps |
|---|---|---|---|
| Phone hotspot, friend's Wi-Fi, school | Gone at once | Should still work | Policy |
| Guest mode, second account, wiped laptop | **Still works at home** | Gone | Owner setting to turn guest off, and noticing the silence |
| Changing the laptop's name servers | Works only if the router captures all ordinary look-ups | Should not matter while Cloudflare answers. GUESS | Policy |
| Browser's own private look-ups | Passes straight by. Router block lists tend to catch the famous services only. GUESS | Locked by policy | Policy |
| VPN or proxy extension | Passes by | Passes by | Block all other extensions (redteam/3.md) |
| Built-in VPN settings in ChromeOS | Passes by | Unclear. The policy `VpnConfigAllowed` hides the controls that disconnect or change a VPN. Its text does not promise to stop a new one [15] | Test 6. A child needs a VPN account first |
| Web proxy site | Some lists catch it | Cloudflare did not, today | The site list, and the pictures: a proxied page is still pictured |
| Games on a site that is also used for school | No | No | The extension, and the pictures |
| Android game | By device, and only online play | Site names only | Android rules, not the network |
| Mobile data on a phone | Nothing | Laptop policy does not apply | The phone's own controls (0.2) |

**Phones and tablets on home Wi-Fi.** Apple's Private Relay hides look-ups. A network can refuse it by answering "no such name" for two Apple names, and Apple then tells the user [16]. DOCUMENTED. AdGuard, Control D and CleanBrowsing already answer that way for the one I tried. PROVEN today. Android's Private DNS setting also passes the router by. GUESS.

**How common is it?** A government survey of 2,299 young people aged 11 to 17, done in May 2026, found 14% of 11 to 12s had used a VPN in the last three months, and 26% of 13 to 15s [17]. Where parents reported a VPN at home, about a third said it covered the whole Wi-Fi. It did not ask about routers or DNS, and has nothing on primary-age children. The commonest trick by far was claiming to be older. DOCUMENTED. For young children today, a clever bypass is not the likely problem. In a few years a phone hotspot will be, and that beats every router.

**The law will not do this for us.** A law firm reports that the government decided in summer 2026 not to ban or age-check VPNs, and that draft under-16 social media rules put before Parliament in December, due on 26 May 2027, leave it to each service [18]. DOCUMENTED second-hand. I could not open the official statement.

**The direction of travel is against routers.** More private look-ups and more hidden site names each year. An internet draft of July 2026, by a critic of the change and not endorsed by the standards body, lists parental controls among the things that weaken [19]. Expect router "block this app" buttons to get less reliable. GUESS. There is a Chrome policy to turn hidden names off, but its own text calls it temporary [20]. **Do not use it:** it would weaken the child's privacy to help the weaker layer.

## 7. The home router

Routers differ, and nothing here assumes any make or any settings.

### What a router may offer

- **A list of connected devices,** and often rules by device, by site name or by timetable. Some have no "pause this laptop" button.
- **A home automation system,** if a household has one, may be able to switch a chosen device off the network. If a parent wants a "Wi-Fi off" button for a TV or console, that may be the easy way, with no Leftajar code.
- **A content filter,** sometimes free and basic, sometimes paid with more categories and timetables. It may cover a whole network or single devices. **Look at the screen to find out.** A paid tier is not worth it here: it buys more categories of the weakest layer.

### Five things for a parent to look at

1. Is a content filter or advert blocker on now, and for which network?
2. Does the router keep a list of sites or apps for each device? If so, how long, and who can see it? Consider turning it off for a child's laptop.
3. Open every site on the help list from a laptop on home Wi-Fi.
4. Is there a rule that blocks private look-ups ("Encrypted DNS" or "DNS over HTTPS")? If so, it quietly puts the laptops back on the home look-ups and undoes section 5.
5. Could a child join the guest Wi-Fi, and is it filtered?

### Other routes and what they cost

| Option | Cost | Verdict |
|---|---|---|
| Cloudflare for Families, by policy | £0 | **Yes** |
| Router's basic filter for TVs, tablets, consoles | £0. GUESS | Fine if wanted. Test the help list first |
| NextDNS | £0 up to 300,000 look-ups a month, then stops filtering. £1.79 a month or £17.90 a year [21] | Only if a parent wants an allow list of their own. A report by child is also a log of help visits, so turn logs off. Users complain of slow support. GUESS |
| Control D | About $30 a year for the smaller plan. GUESS, search summary | No reason to |
| DNS4EU child filter | £0, for individuals [22] | Spare. Blocks Talk to Frank today, so not first choice |
| Pi-hole or AdGuard at home | £0 plus upkeep | No. When it breaks, the whole house can lose the internet, and it becomes one more log. GUESS |
| Broadband company's filter | Usually £0. GUESS | Do not rely on it. Older reports found charities and helplines wrongly blocked [23] |
| Opening encrypted traffic to read it | Suitable hardware, plus a certificate on every device | **Never.** It would expose passwords, banking and help sites |

### Why the router should not run the clock

- A site name does not tell homework from play. Google Docs, YouTube and embedded games share names with school work. "Homework never uses up free time" cannot be kept by a router.
- Cutting the internet would also stop the pictures and Childline.
- Games that work offline carry on.
- It is per device. Children who share a laptop share the rule.

`roadmap.md` already says not to use the router as the main control. Nothing found today argues against that.

## 8. The one idea worth keeping: on Wi-Fi but silent

**The question it answers:** Leftajar has heard nothing for an hour. Is the laptop shut in a bag, or is somebody using it signed in as someone else?

- A small job at home asks the router once a minute whether each known laptop is connected, using the router's own interface if it has one, or a home automation system if a household has one.
- Keep one yes or no per laptop per minute, for the same time as pictures. **No site names, no amounts of traffic, no other devices, no phones.**
- Show parents a calm line: "The laptop was on the home Wi-Fi from 16:10 to 17:05 and we heard nothing." No alarm, no accusation, no automatic action.
- Show the child the same line, and say in the notice that it exists.
- **Do not let it give away a help visit.** Help sites make Leftajar quiet on purpose. The line must appear only when the extension itself has stopped checking in, never because pictures were skipped.

**What could sink it:** a closed Chromebook may stay on Wi-Fi or wake now and then, which would give false alarms. Measure this first (test 5). It also sees nothing on a hotspot. And it needs a router login. I did not find whether the official key can be limited to reading, and a key that can rewrite the firewall is a bad thing to keep beside a family app. Going through a home automation system, if a household has one, keeps that login in one place.

**Decision rule:** build it only if, a month after 0.2 goes live, parents have met at least three silences they could not explain.

## 9. What to test later, and exactly how

Use a virtual machine with a test account, then a child's laptop.

| # | Test | How | Pass | If it fails |
|---|---|---|---|---|
| 1 | Policy reaches an unenrolled laptop | Set the two policies below for the test account. Sign in, open `chrome://policy`, then open `nudity.testcategory.com` (Cloudflare's harmless test name) | Both policies show with no error, and the page will not open. Remove the policies and it opens | Rely on Google's adult check and the site list. Drop DNS from the plan |
| 2 | It travels | Repeat test 1 on a phone hotspot | Same | Note it, no action |
| 3 | "No such name" falls through | On a network with no filter of its own, change only the address to `https://doh.cleanbrowsing.org/doh/family-filter/` and open `reddit.com`. Repeat with mode `secure` | Opens in automatic, fails in secure. That confirms section 3 | If it stays shut in automatic, the choice of filter is wider |
| 4 | Help list | With the chosen policy, open every help site on the list, at home and on the hotspot | All open | Report the block, or change service |
| 5 | Closed laptop on Wi-Fi | Real laptop. Note lid closed and opened times for two evenings. Compare with the router's connected list, read once a minute | Leaves the list within 5 minutes of closing, and does not come back until opened | Drop section 8 |
| 6 | VPN and name servers | As the child, try to add a VPN and to change name servers in Settings. Then repeat test 1 | Filter still works, or the setting is locked | Look at network policy for the home Wi-Fi |
| 7 | Café sign-in page | A real café or a guest Wi-Fi with a sign-in page, policy on | The sign-in page appears, then names work | Write a one-line "how to get online" note. Do not switch to secure mode |
| 8 | Android look-ups | Laptop with Android on. In an Android browser with its own private look-ups off, open the test name | Will not open | Say so in the list of gaps |
| 9 | Speed | 50 page loads with the policy and 50 without, on the same evening. Compare the middle value | Under 50 milliseconds difference | Parent decides |

### Policy to set, once test 1 passes

~~~
DnsOverHttpsMode       automatic
DnsOverHttpsTemplates  https://family.cloudflare-dns.com/dns-query
~~~

In Google Admin this is under Devices, Chrome, Settings, in the user and browser settings. GUESS for the exact place, from a search summary. Where the server's public name already gives the right address at home, no exception should be needed. Test 1 should also check that pictures still arrive. If a tunnel comes later, read section 5 of `tunnel-privacy` first.

A later small job: once a month, look up the help list against the chosen filter and tell a parent if any answer is 0.0.0.0. It looks names up and never opens the pages. It runs whether or not a child has visited, so it reveals nothing.

## 10. Dates to watch

| When | What | Does it matter? |
|---|---|---|
| 26 May 2027 | Draft under-16 social media rules due to start [18] | A little. Services may treat VPN users differently. GUESS |
| No date | Chrome's hidden-name policy to be replaced [20] | No, we should not use it |
| 6 January 2027 | The internet draft on hidden names expires [19] | No |
| Any time | A family DNS service changes its list | Yes. Hence the monthly check |

## 11. Dead ends, and what I could not find out

- **No router's own filter, logs or private look-up settings** were read.
- **One more family DNS service** gave no answer to my look-ups, so it is left out.
- **ChromeOS and café sign-in pages with private look-ups on.** No maker's statement found. Test 7.
- **Trials.** I found no controlled experiment on router or DNS filters for primary-age children.
- **The government's own statement on VPNs** could not be opened.
- **Whether the look-up results hold tomorrow.** One sample, one place, one day.

## Links

All opened on 22 December 2026 unless marked otherwise. Source code is the "main" branch as it stood that day.

1. ChromeOS passes the main user's policies to the whole laptop: https://chromium.googlesource.com/chromium/src/+/main/chrome/browser/policy/profile_policy_connector.cc
2. ChromeOS DNS manager: https://chromium.googlesource.com/chromium/src/+/main/chrome/browser/ash/net/secure_dns_manager.cc
3. Policy file, DNS mode: https://chromium.googlesource.com/chromium/src/+/main/components/policy/resources/templates/policy_definitions/Miscellaneous/DnsOverHttpsMode.yaml
4. ChromeOS look-up helper, retry on "no such name": https://chromium.googlesource.com/chromiumos/platform2/+/refs/heads/main/dns-proxy/resolver.cc
5. Chrome's order of look-ups: https://chromium.googlesource.com/chromium/src/+/main/net/dns/host_resolver_manager.cc
6. Chrome's handling of failures: https://chromium.googlesource.com/chromium/src/+/main/net/dns/host_resolver_manager_job.cc and https://chromium.googlesource.com/chromium/src/+/main/net/dns/host_resolver_dns_task.cc
7. Helper's notes: https://chromium.googlesource.com/chromiumos/platform2/+/refs/heads/main/dns-proxy/README.md
8. ChromeOS feature switches: https://chromium.googlesource.com/chromium/src/+/main/ash/constants/ash_features.cc
9. AV-Comparatives, DNS Test, revised 25 August 2025: https://www.av-comparatives.org/wp-content/uploads/2025/09/avc_dns_eval_2025.pdf
10. "To Block Or Not To Block?", TMA conference, 2025: https://tma.ifip.org/2025/wp-content/uploads/sites/14/2025/06/tma2025_paper51.pdf
11. Oxford Internet Institute, 12 July 2018: https://www.oii.ox.ac.uk/parental-controls-ineffective-at-preventing-teens-from-seeing-pornography-new-research-finds/
12. Cloudflare on its launch-day mistake, April 2020: https://blog.cloudflare.com/the-mistake-that-caused-1-1-1-3-to-block-lgbtqia-sites-today
13. Cloudflare resolver privacy, body dated 27 March 2024: https://developers.cloudflare.com/1.1.1.1/privacy/public-dns-resolver/ . Addresses and set-up, 6 May 2026: https://developers.cloudflare.com/1.1.1.1/setup/
14. RFC 9849, March 2026: https://www.rfc-editor.org/rfc/rfc9849.html
15. Policy file, VPN: https://chromium.googlesource.com/chromium/src/+/main/components/policy/resources/templates/policy_definitions/Miscellaneous/VpnConfigAllowed.yaml
16. Apple, preparing a network for Private Relay, undated: https://developer.apple.com/support/prepare-your-network-for-icloud-private-relay/
17. Government survey, 14 July 2026: https://www.gov.uk/government/publications/childrens-circumvention-behaviours-online/childrens-circumvention-behaviours-online
18. Pinsent Masons, 8 December 2026: https://www.pinsentmasons.com/out-law/news/uk-child-social-media-ban-circumvention-risk
19. Internet draft, 6 July 2026: https://datatracker.ietf.org/doc/html/draft-campling-ech-deployment-considerations
20. Policy file, hidden names: https://chromium.googlesource.com/chromium/src/+/main/components/policy/resources/templates/policy_definitions/Miscellaneous/EncryptedClientHelloEnabled.yaml
21. NextDNS prices, undated: https://nextdns.io/pricing
22. DNS4EU public service, undated: https://joindns4.eu/for-public
23. ISPreview, April 2019, search summary only: https://www.ispreview.co.uk/index.php/2019/04/excessive-uk-isp-internet-filters-block-access-to-vital-support-sites.html
