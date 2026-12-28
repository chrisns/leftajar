# Challenge: router and DNS controls as a second layer

Checks `research.md` in this folder. 22 December 2026. Reading and small name look-ups only: nothing was run, built or changed.

**PROVEN** = read in source, in our own files, or seen in a look-up today. **DOCUMENTED** = the maker or a published study says so. **GUESS** = my inference. Numbers in brackets are links at the end.

## 1. Verdict

**The main advice holds: build nothing, and use Cloudflare's family service by account policy if a DNS filter is used at all.** The evidence that the policy reaches a laptop that is not enrolled is stronger than the research says (section 2).

**Change five things.**

1. **"Automatic" can fall back for every name, not only for "no such name".** Until Chrome has had one good reply from Cloudflare on the present network, it uses ordinary look-ups first. If the network blocks Cloudflare's service, that lasts, and I found nothing that tells a parent. The research treats this as a footnote. It is the main limit.
2. **For young children this layer adds very little.** `topics/blocking.md` starts ages 5 to 9 on a list of open sites with Google's adult check behind it. DNS matters only if our extension is dead **and** Google's check misses the site. Set it at the 0.2 move, not before. It must not hold anything up.
3. **A DNS block explains nothing and offers no "Ask".** That goes against how this project treats children, and the research does not mention it.
4. **Do not build "on Wi-Fi but silent".** It mistakes a parent's own use for trouble, and a home automation system, if a household has one, may already show the answer.
5. **Tests 1 and 3 can mislead.** Better ones are in section 6.

### What to do instead

| Step | When | Cost |
|---|---|---|
| A. Google's adult check and locked SafeSearch | Before a real child, as already planned | £0 |
| B. Family DNS policy, **without** the exception in `blocking.md` | With the 0.2 move, once section 6 passes | £0, a few minutes |
| C. Guest off on every laptop | Before a real child, as already planned. It does more than a router filter for guest use, and works away from home | £0 |
| D. Router look: only items 2 and 4 of the research's five | When B is set | £0, 10 minutes |
| E. Router filter for TVs and tablets | Only if a parent asks | £0 |
| F. "On Wi-Fi but silent" | **Drop** | £0 |

## 2. A gap I can close, in the research's favour

The research could not find what decides that an account "counts as managed", so it called the whole chain a GUESS. The missing parts:

| Link in the chain | Evidence |
|---|---|
| "Managed" is asked of the **account's own policy store**, not the laptop | PROVEN [1][2] |
| The route that carries a user's policy to the whole laptop is created every time, outside the "is this laptop enrolled" branch | PROVEN [3] |
| A managed account with no DNS policy gets "off" | PROVEN [4] |
| Policies with the same "not per profile" mark **already worked on our own unenrolled test machine**: Task Manager, second Google account, and switching off crosh and Settings. The Task Manager setting is registered in the laptop-wide store, the same place the DNS setting is read from | PROVEN for those policies [5][18], `vm-platform-tests.md` lines 39, 124 and 207 |

So "may not reach unenrolled laptops" is now unlikely. **The DNS policy itself is still untested**, and that machine used a pretend policy server, not Google's.

It also settles the doubt in `tunnel-privacy/research.md` about the exception policy: the same route carries it.

## 3. Claims that did not hold, or need rewording

### 3.1 "Automatic" is weaker than described

The research says automatic mode falls back on "no such name", and can "slip back to the router if Cloudflare cannot be reached". The source says more:

- With no proven Cloudflare connection, Chrome **does not try the private look-up at all**. It goes straight to the ordinary one. PROVEN [6][7]
- "Proven" means one success on the present connection, and fewer than a set number of failures since. A new set of network settings wipes the record. PROVEN [8]
- So there is a short unfiltered gap after sign-in or a new network. Its length is a GUESS: probably under a second on a good line.
- On a network that blocks Cloudflare's service, the filter is off all the time. I saw no warning in the parts I read. PROVEN for each piece, GUESS for the whole.

**What this changes**

- **"The filter goes everywhere with the laptop" is too strong.** Say "on most networks".
- **Café sign-in pages are a smaller risk than stated,** because Chrome is already on ordinary look-ups there. GUESS. Keep test 7, but expect it to pass.
- **Item 4 of the router check matters most.** A router rule against private look-ups turns the filter off at home, silently.
- **The filter could be off for months unnoticed.** A policy page that says "OK" does not show that it works. See test B in section 6.

I agree that "secure" is the wrong cure. A blocked service would then mean no internet at all, Childline and homework included.

### 3.2 "Missed about a third of adult sites"

The figure is right: 63.8% stopped. The meaning is not.

- The paper's "Adult Content" group **joins several categories, dating among them** [9]. DOCUMENTED. Cloudflare may not claim to stop all of those. GUESS.
- The sorting came from one company's service, Cisco's. The paper lists that as its first limit [9]. DOCUMENTED.
- OpenDNS scored higher (73.5%). Cisco owns it (from memory, no source opened), so it may share the same labels. GUESS. **Do not use this table to rank the two.**
- The other test does not cover Cloudflare, as the research says [10].

**Fair wording:** "It misses many. Nobody has measured how many of the ones that matter to us." The conclusion, a second opinion and not a first, still stands.

### 3.3 "Safe search" was tested on Google only, and YouTube was left out

Asked today, one try. PROVEN as a snapshot.

| | Google | Bing, DuckDuckGo | YouTube Restricted Mode |
|---|---|---|---|
| Cloudflare family | Forced | **Forced** | **Not forced** |
| CleanBrowsing, Control D, AdGuard family | Forced (research) | Not checked | Forced |
| OpenDNS | Not forced (research) | Not checked | Not forced |

- **A small gain the research missed:** Google's SafeSearch policy covers Google. Cloudflare also forces it on Bing and DuckDuckGo.
- **A small gap it missed:** Cloudflare does nothing for YouTube. `ForceYouTubeRestrict` in `blocking.md` must do that job.
- Google's page-translation host, which works as a proxy, was **open** on all but CleanBrowsing. Policy and the extension must close it, as `blocking.md` says.

### 3.4 "A real clash with the help-site promise" is not new

`ACCEPTED-GAPS.md`, G23, already says the home router can show a help visit. DNS policy changes **who** sees the name. It does not end the gap: the research itself shows that Childline's name is still visible as the page opens. I repeated that for Childline, the NSPCC and Kooth, and it holds. PROVEN.

So the reason to choose the left column in its section 5 is that the filter travels, and the router keeps fewer names. Do not tell a child that it makes a visit private.

### 3.5 A contradiction left standing

`blocking.md` line 94 tells us to set `DnsOverHttpsExcludedDomains` to the home server's name. The research says not to, but calls it only "a small trap" and does not name the clash.

**Rule: do not set it.**

- Any entry there switches Chrome's own private look-ups off, for every site. PROVEN [4]. They should then go through ChromeOS's helper, but that path is untested here.
- It should not be needed where public DNS already gives the server's address. Cloudflare's family service passes such answers through unchanged: two neutral public test names that point at private addresses came back whole. PROVEN today. I did not look up a server's own name, so test A checks it.

## 4. Why "on Wi-Fi but silent" should go

1. **False alarms are built in.** A laptop is on Wi-Fi and silent when a parent uses it, when a child uses a Family Link account, or when our server is down. None is trouble. The research tests only for a closed lid.
2. **It cuts against a settled rule.** `reliability.md` says silence is shown, never announced, and parents hear about contradictions. `redteam/3.md` lists an alarm for silence under "not worth more watching".
3. **The answer may already exist.** The router's own device list, or the presence history of a home automation system, if a household has one, shows when a laptop was connected. A parent can look on the rare day it matters. GUESS
4. **Prevention is cheaper.** Guest off, sign-in limited to the family, and a parent holding the password close most of what it would catch.

If three unexplained silences do happen, look at the router first. Build only if that fails.

## 5. What it missed

- **The child gets an error, not a reason.** The family service answers 0.0.0.0, so Chrome shows a connection fault with no kind words and no "Ask". The exact page is a GUESS. Two cheap answers:
  - The notice should say: "Some grown-up sites are also shut by a filter outside Leftajar. They look broken. Tell us if one matters to you."
  - The server already plans to label each request with "family DNS" (`blocking.md` line 202). Use that to warn the parent that saying yes will not open the site.
- **We cannot correct the filter.** Cloudflare offers a feedback form, not an allow list [11]. DOCUMENTED. If it shuts a help site, **removing the policy is the only quick cure**. Write that down now.
- **An own allow list for £0 does exist.** Cloudflare's Zero Trust plan is free for up to 50 users, with logs kept up to 24 hours [12], and Cloudflare gives each such account a private look-up address of its own [13]. DOCUMENTED. That the free plan includes an allow list is a GUESS, from a search summary. **Not now:** it ties look-ups, help sites included, to a parent's own account. It is a better spare than NextDNS if one site must be opened.
- **The monthly help check is too narrow.** Help pages lean on other hosts for chat, sign-in and forms. Check the hosts found by `help-sites/research.md` test 2 as well as the front pages. "0.0.0.0" is also only right for Cloudflare and Control D. DNS4EU, AdGuard and OpenDNS answer with a page of their own.

## 6. Better tests

Use the test account on the test machine, then a child's laptop.

| # | Why the old test can mislead | Do this | Pass |
|---|---|---|---|
| A (replaces 1) | Google's adult check, or the router, could shut the test page instead | Turn Google's adult check **off** for the test account. Use a phone hotspot. Open `chrome://net-internals/#dns` and look up `nudity.testcategory.com`, with the policy and then without | 0.0.0.0 with the policy, a real address without. Then, at home with the policy on: the server's name still gives its address **and a new picture arrives** |
| B (new) | Policy "OK" does not mean the filter is working | Repeat A on home Wi-Fi, then 1, 5 and 30 seconds after waking, joining Wi-Fi and signing in | 0.0.0.0 by 5 seconds every time |
| C (new) | Silent loss | In the test machine's own network, drop traffic to 1.1.1.3, 1.0.0.3, 2606:4700:4700::1113 and 2606:4700:4700::1003 (the family service's addresses). Repeat A, then open Childline and a homework page | The test name gives a real address, and both pages open. This confirms section 3.1 |
| D (changes 3) | CleanBrowsing **does not block** Cloudflare's test name (PROVEN today), so that name cannot be used with it | Keep `reddit.com`, as the research has it. Make sure no site list or router rule shuts it | Opens in automatic, shut in secure |
| E (new) | The child's view | Photograph what a child sees on a blocked site | Decide the words in the notice from the picture |

If `chrome://net-internals` is shut by policy, open it for the test account only.

## 7. What I checked and could not break

| Claim | Result |
|---|---|
| CleanBrowsing answers "no such name" and the others do not | Holds, for an adult site on all six. PROVEN, by ordinary look-ups, not private ones |
| The laptop's helper asks again in plain on "no such name" | Holds [14]. PROVEN. Chrome does its own look-ups, and its code also allows the ordinary look-up after that answer [19]. PROVEN in source, not seen running |
| Cloudflare's "0.0.0.0" should hold in automatic mode | Probably. Chrome throws away addresses it cannot reach, and if none is left it asks again in plain [19][20]. On Linux 0.0.0.0 normally counts as reachable, so it should stay. **GUESS. If wrong, Cloudflare fails just as CleanBrowsing does.** Test A settles it |
| Talk to Frank shut by DNS4EU and Control D, Brook by AdGuard | Holds. PROVEN |
| Cloudflare shuts none of the help sites | Holds for 24 names I tried. PROVEN, one day, one place |
| 92% best, 52% worst, no child-friendly site shut | Holds [10] |
| Netgear "Child": 5% of adult, over a quarter of news and government | Holds [9] |
| VPN use in the last three months: 14% at 11 to 12, 26% at 13 to 15 | Holds [15] |
| Between 17 and 77 homes per child protected | Holds, though the authors call that study "preliminary" [16] |
| Cloudflare deletes look-up logs within 25 hours | Holds for the ordinary logs. Two exceptions the research leaves out: a small sample of those logs, without internet addresses, is kept longer, and up to 0.05% of all network traffic is sampled at random and may include the address [17] |
| Four help sites hide their name on opening, Childline does not | Holds. PROVEN |

**Not checked:** any router's own help pages and filter prices, Control D's price, the drafts on hidden names, Android look-ups, and whether these source lines match the version on a child's laptop.

## 8. Changes to make elsewhere

- **`topics/blocking.md` line 94:** delete the `DnsOverHttpsExcludedDomains` row. Reason in 3.5.
- **`topics/bypass.md` line 171:** change "off, so home filtering works as a second layer" to "automatic, family filter. See `future/home-network-controls`".
- **`research.md` section 1, point 2:** "It should travel with the laptop" becomes "It should work on most networks. Where Cloudflare is blocked it switches off without saying so."
- **`research.md` section 1, point 7, step E and section 8:** mark as dropped.

## Links

All opened on 22 December 2026. Source is the "main" branch that day.

1. The manager is told whether the account is managed: https://chromium.googlesource.com/chromium/src/+/main/chrome/browser/browser_process_platform_part_ash.cc
2. What "managed" means: https://chromium.googlesource.com/chromium/src/+/main/chrome/browser/policy/profile_policy_connector.cc
3. The route for user policy: https://chromium.googlesource.com/chromium/src/+/main/chrome/browser/ash/policy/core/browser_policy_connector_ash.cc
4. ChromeOS DNS manager: https://chromium.googlesource.com/chromium/src/+/main/chrome/browser/ash/net/secure_dns_manager.cc
5. Same mark on a policy that worked: https://raw.githubusercontent.com/chromium/chromium/main/components/policy/resources/templates/policy_definitions/Miscellaneous/SystemFeaturesDisableList.yaml
6. Order of look-ups: https://chromium.googlesource.com/chromium/src/+/main/net/dns/host_resolver_manager.cc
7. "No available servers" rule: https://chromium.googlesource.com/chromium/src/+/main/net/dns/dns_client.cc
8. What counts as available: https://chromium.googlesource.com/chromium/src/+/main/net/dns/resolve_context.cc
9. "To Block Or Not To Block?", 2025: https://tma.ifip.org/2025/wp-content/uploads/sites/14/2025/06/tma2025_paper51.pdf
10. AV-Comparatives, revised 25 August 2025: https://www.av-comparatives.org/wp-content/uploads/2025/09/avc_dns_eval_2025.pdf
11. Cloudflare set-up: https://developers.cloudflare.com/1.1.1.1/setup/
12. Cloudflare Zero Trust plans, undated: https://www.cloudflare.com/plans/zero-trust-services/
13. Cloudflare resolver endpoints, 7 December 2026: https://developers.cloudflare.com/cloudflare-one/traffic-controls/resolver-endpoints/
14. ChromeOS look-up helper: https://chromium.googlesource.com/chromiumos/platform2/+/refs/heads/main/dns-proxy/resolver.cc
15. Government survey, 14 July 2026: https://www.gov.uk/government/publications/childrens-circumvention-behaviours-online/childrens-circumvention-behaviours-online
16. Oxford Internet Institute, 12 July 2018: https://www.oii.ox.ac.uk/parental-controls-ineffective-at-preventing-teens-from-seeing-pornography-new-research-finds/
17. Cloudflare resolver privacy: https://developers.cloudflare.com/1.1.1.1/privacy/public-dns-resolver/
18. Where settings are registered: https://chromium.googlesource.com/chromium/src/+/main/chrome/browser/prefs/browser_prefs.cc
19. Chrome's handling of answers: https://chromium.googlesource.com/chromium/src/+/main/net/dns/host_resolver_dns_task.cc and https://chromium.googlesource.com/chromium/src/+/main/net/dns/host_resolver_manager_job.cc
20. How Chrome sorts and drops addresses: https://chromium.googlesource.com/chromium/src/+/main/net/dns/address_sorter_posix.cc
