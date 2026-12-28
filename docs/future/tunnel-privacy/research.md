# Reaching home from outside, and who can read the pictures

Researched 22 December 2026. Reading and searching only: nothing was built, measured, bought or signed up for.

Labels: **PROVEN** = read in the source code or settings files, or seen on a live page today. **DOCUMENTED** = the maker says so. **GUESS** = my inference. Numbers in brackets are the links at the end, all opened on 22 December 2026 unless marked otherwise.

## 1. The answer

1. **For 0.1, build nothing.** A laptop keeps up to 7 days of pictures and sends them when it comes home. That covers ordinary weekends. What it loses is any day more than a week old, so a fortnight away loses about its first week. Count how often that happens before building anything.
2. **A parent's phone is an easier problem.** A WireGuard connection to the home router reaches the parent page from anywhere, with no change to Leftajar and nobody in the middle. It costs nothing if home has its own public internet address, which I could not check.
3. **Cloudflare can read pictures sent through an ordinary web tunnel.** This is not a suspicion. Cloudflare documents that it decrypts each request at its edge and inspects it [1].
4. **Cloudflare becomes acceptable if the laptop locks everything first.** The extension comes from us in a signed package and the locking key comes from Google policy, so Cloudflare can swap neither. This works for the laptops. **It does not work for the parent web page**, because Cloudflare would be delivering the very code that does the unlocking.
5. **The obvious privacy answer, Tailscale Funnel, is private but shaky.** Its public names stopped resolving for about two days in October [9], and a fault was open today [8]. For queued pictures that hardly matters. For live rules in 0.2 it does.
6. **The certificate problem is free to avoid.** Use a name one level down. The limit is Cloudflare's, not Let's Encrypt's. Do not pay $10 a month to keep a dot.
7. **A trap found on the way.** If the laptops use one public name everywhere, and Chrome looks names up privately, pictures may go out through Cloudflare **even when the laptop is at home**. See section 5.

### What I would do, in order

| Step | When | Cost | Who can read pictures |
|---|---|---|---|
| A. Queue until home (today's design) | 0.1 | £0 | Only home |
| B. WireGuard on the parents' phones | When a parent first wants to look from outside | £0 [GUESS: needs a public address] | Only home |
| C. Count lost pictures and time away for a month | After 0.1 is in real use | £0 | n/a |
| D. A small away door, only if C or 0.2 shows a need | 0.2 or later | £0 to about £7 a month | Depends on the choice in section 3 |

**For D, my choice is Cloudflare with locked uploads,** if Cloudflare is preferred. It is free and uses our own name. The price is one new piece of code on each side. If nobody wants to write that code, use Funnel for uploads: no laptop code at all. The rented relay is the fallback if both disappoint.

## 2. What docs/ already says, and what changes

`topics/security-privacy.md`, `backend-options.md` and `leftajar-next/DEPLOY-PLAN.md` already cover the basic choices. I do not repeat them. These points are new or different:

| Earlier note | Now |
|---|---|
| "Cloudflare can read it" was marked as an inference | DOCUMENTED, in Cloudflare's own words [1] |
| Funnel is the first choice, reliability unknown | Six incidents touching Funnel since 3 October, one lasting two days [8][9] |
| "Tailscale cannot decrypt" | True as built. Tailscale also says it owns `ts.net` and **could** get its own certificate, and points to the public logs as proof that it does not [6]. That is a promise you can check, not an impossibility |
| DEPLOY-PLAN step 7: if Cloudflare challenges Chrome's updater, "add a rule to skip that" | **May not work.** On the free plan, Bot Fight Mode cannot be skipped by a rule [4]. It must be off for the whole domain, or an IP Access rule must match first. Browser Integrity Check, on by default, **can** be skipped by name [5] |
| Use the same public address at home and away | Do not, if Cloudflare is the route. See section 5 |
| Put two addresses in the laptop's settings | The 0.1 code has one, `serverUrl` (`extension/src/address.ts`). Moving it is one policy change and keeps the laptop's token. Two are needed for section 5 |
| Chrome does not plan to restrict extensions reaching home addresses | Still the stated plan [20]. But Chrome 142 did block one by mistake. A Chrome team member said it was fixed in 144 [21]. Our manifest accepts 140 and up. Section 7 has a one-line fix |

## 3. The routes compared

Volumes come from `topics/screens-capture.md`: about 9 to 13 MB of pictures a day for each child. Sent as text that is about 12 to 17 MB, or half a GB a month at most [calculated]. Every option below can carry that.

| Route | Who can read pictures | What the middle still sees | Laptop change | Money | Main weakness |
|---|---|---|---|---|---|
| Queue until home | Home only | Nothing | None | £0 | Pictures over 7 days old are lost. No live rules |
| Cloudflare Tunnel, plain | **Home and Cloudflare** | Everything, including the laptop's token | Address | £0 | Unacceptable for pictures |
| **Cloudflare Tunnel, locked by the laptop** | Home only | Laptop's internet address, times, sizes | New code | £0 | Code to write and test |
| Tailscale Funnel | Home only | Address, name, times, sizes | Address | £0 for up to 6 users [7] | Beta, hidden speed limit, `ts.net` name, recent faults |
| Own relay, passing traffic through unopened | Home only | You see it, and so could the hosting firm: address, name, times, sizes | Address | about £3 to £7 a month | A public machine to patch for years |
| Open port at home | Home only | Nobody in the middle | Address | £0 | Shows the home address. Needs a public one. See the warning below |
| WireGuard on the laptop | Home only | Broadband firms see only that a tunnel exists | None in the extension | £0 | Not settled by Google's admin page, and a child can see it |
| ngrok | Home only, on the right plan | Address, times | Address | "Contact sales" for that feature [16] | Dead end |

### Cloudflare Tunnel

- **It decrypts by default, in whichever data centre the laptop reaches.** DOCUMENTED [1]. Choosing which country does it is a separate product, and that moves the reading rather than ending it.
- **What Cloudflare says it does with content:** it calls itself a processor acting for the customer, for content that passes through [2]. It says it has never given police a feed of customers' content [3]. I found no evidence of it looking at anyone's family pictures. The risk is a fault, a court order or a stolen account, not curiosity.
- **A fault has happened.** In February 2017 its servers leaked other customers' private data, including login tokens and posted forms, and search engines had stored some of it [10]. Old, but it is exactly the kind of failure that locking protects against.
- **Its picture-scanning tool for child abuse images is off unless the owner turns it on,** and it compares content served through its cache [11]. Our replies say `no-store`. Leave it off, and do not treat it as a safeguard.
- **Terms.** Its web cache terms let it limit free customers who serve "a disproportionate percentage of pictures" [12]. Small uploads are not obviously serving. GUESS: no practical risk at these volumes, but it is one more reason not to run the parent's picture page through it.
- **Size limit:** 100 MB for each upload on the free plan [13]. Our largest is 17 MB.
- **Outages.** 18 November 2025: core traffic failed at 11:20 and was fully right by 17:06 UTC [14]. 5 December 2025: 25 minutes, about 28% of traffic [15]. A queue shrugs off both.
- **Passing traffic through unopened exists, but not for us.** Spectrum does it for paid plans. As of 16 December 2026, Pro and Business may have one such app, only in front of a Worker, and in beta [17]. The Free plan has none. Worth another look only if it reaches Free.
- **Keyless SSL does not help.** It is Enterprise only and keeps the certificate key at home, but Cloudflare still handles the opened traffic. The first half is DOCUMENTED [18], the second is GUESS from how it works.

### Tailscale Funnel

- Still beta. Only `ts.net` names, ports 443, 8443 and 10000, and a speed limit it will not state. On every plan. Page last checked by Tailscale on 20 January 2026 [6a].
- **Free plan:** 6 users, unlimited user devices, non-commercial use only [7]. It became more generous on 8 April 2026 [7a]. GUESS: enough for one family for ever, but the terms can change.
- **How it works:** the relay reads only the name in the opening message, then passes the still-locked connection home. DOCUMENTED [6].
- **Faults.** The status feed shows incidents touching Funnel dated 3, 26 and 29 October, 5 and 24 November, and 22 December. PROVEN, read today [8]. The one closed on 29 October began on 27 October: public names returned no address, although the devices looked healthy [9].
- **Speed:** forum reports run from about 1 to 10 Mbit/s and prove little. At 1 Mbit/s, a full week's backlog of about 115 MB from one laptop would take roughly a quarter of an hour [calculated].
- **Kubernetes:** its operator can publish one service with a single setting, but the family's service must be the only thing named. DOCUMENTED [19], from a search summary, not read in full.
- The child's laptop needs nothing installed. The Tailscale app on a Chromebook is an Android app, so do not go that way (already in docs/).

### Own relay

A small rented machine reads the name at the start of each connection and passes the rest on, still locked. The standard web server nginx documents exactly this [22]. Home keeps a WireGuard link open to it, so no port is opened at home.

| Host | Price seen | Notes |
|---|---|---|
| UK hosts: IONOS, Fasthosts | £5 a month [23][24] | IONOS excludes VAT and adds a £10 set-up fee. Fasthosts includes one IPv4 address, and its page is unclear about VAT |
| Fly.io | $2.19 a month, plus $2 for its own IPv4 address [25] | Billed by use. Passing locked traffic through unopened needs checking |
| Hetzner, Germany | about €6 a month with an address | From other people's tables after the 15 June 2026 rise. Its own table did not load. Cheapest types reported as often sold out |
| Oracle Always Free | £0 | It may take back a machine it judges idle over 7 days [26]. A quiet relay is exactly that. Avoid |
| Google free machine | £0 | US regions only [27]. Every picture would cross the Atlantic twice. Avoid |

**It is not automatically safer.** The relay cannot read traffic as built. But whoever controls its address could ask a certificate company for a certificate in our name and then read everything. Limit that with a CAA record that allows only the DNS method and only our own account. Let's Encrypt supports both limits [28]. Catch: when Universal SSL is on, Cloudflare quietly adds its own CAA records once you add any [29]. Check the result with `dig`, not the dashboard.

### An open port at home

This is the most private route on paper and it is free. Two problems:

1. **Do not forward 443 to a shared web door such as the cluster's Traefik.** Anything else behind it would then answer strangers who guess its name. A separate listener that knows only the laptop calls is essential.
2. **It needs a public address of our own.** Several UK providers now share one between many homes. Some charge a few pounds a month to opt out [30, a review dated 17 August 2026]. Check your own.

New certificate names are probed within seconds to minutes of appearing in the public logs, according to published studies [31]. Expect strangers at once.

### WireGuard on the laptops

More possible than earlier notes suggest, and still not worth it.

- Chrome's network settings format includes WireGuard, and the ChromeOS source checks for it. PROVEN [32]. The setting that carries it applies per user, ChromeOS 16 onwards. PROVEN [33].
- Google's admin page describes only certain VPN kinds, and notes that even OpenVPN is only partly covered [34]. I found no WireGuard choice there. A community thread says the same.
- Google's table lists VPN for "Managed ChromeOS devices", while Wi-Fi says "by user or device" [34]. **These laptops are not enrolled, so assume it would not apply.** GUESS until tried.
- Public Wi-Fi may block it, and it would carry all the laptop's troubles with it. The extension needs one web address, not a network.

### A locked drop box, with no tunnel at all

Laptops could leave locked parcels in cloud storage, and home could collect them. Cloudflare R2 gives 10 GB and a million writes a month free [35]. Its good point: uploads work while home is down. But the laptop already queues, so this solves a problem we do not have, and adds a store, a collector and a second set of keys. **Not worth doing.**

## 4. Certificates for a second-level name

Suppose the name is two levels down (`leftajar.home.` and then the domain).

| Fact | Label |
|---|---|
| Cloudflare's free certificate covers the domain and one level below. Deeper names get no valid certificate [36] | DOCUMENTED |
| A deeper name needs Advanced Certificate Manager, $10 a month for the domain [37] | DOCUMENTED |
| Uploading our own certificate also works [36], but on paid plans, and home would have to renew it for ever | DOCUMENTED, plan limit GUESS |
| Making `home.` its own zone is Enterprise only [38] | DOCUMENTED |
| Cloudflare for SaaS gives 100 names free on the Free plan [39], needs payment details [40], and accepts names under your own zone [41]. It might cover a deeper name free | Last part GUESS. Clever, fragile, and built for something else. Do not |
| Let's Encrypt has no such depth limit. A home certificate can be this deep | DOCUMENTED |

**So:** keep the home name for home. Give the away door a dull name one level down. £0. $10 a month is about $120 a year for nothing a person would notice.

**Do not put anything revealing in the name.** Certificate names are public for ever.

**Dates to keep**

| Date | What |
|---|---|
| 10 February 2027 | Let's Encrypt ordinary certificates drop from 90 to 64 days [42] |
| 16 February 2028 | Down to 45 days [42] |
| No date | A simpler proof method, one DNS record that never changes, was promised for spring 2026 [43]. In June it was still only on the test service, by forum accounts [44]. I found no launch notice. Do not plan on it |

If home renews by DNS, the job is only to **check that the first renewal after 10 February happens**, not to build anything.

Turn on Cloudflare's certificate alert emails for the domain. They are off by default [45]. It is the cheapest way to notice a certificate nobody asked for.

## 5. The trap: at home, but going out through Cloudflare

Several docs/ notes want Chrome to look names up through Cloudflare's family filter (`DnsOverHttpsMode` automatic). A laptop doing that ignores the home network's own answers. With one name for everything:

- while the public answer is the home address, it works;
- once that name points at a tunnel, a laptop on the sofa gets Cloudflare's address too, and every picture goes out and back.

Two ways out:

1. **Two addresses in the laptop, home first.** Try home. If it does not answer, use the away door, which accepts only locked parcels. This fails safely: a mistake costs a few seconds, not privacy. **Preferred.**
2. **`DnsOverHttpsExcludedDomains`**, which makes ChromeOS 131 and later use the network's own lookup for a named site. PROVEN in the policy file [46]. The file marks it as not per profile, so it may not reach unenrolled laptops. GUESS.

**Away from home, a private home address is harmless.** It leads to a private address on somebody else's network. Whatever is there cannot show our certificate, so Chrome stops before sending the token. GUESS from how HTTPS works. It needs the test in section 8. Some routers refuse such answers altogether, which the extension simply sees as "no server".

## 6. If Cloudflare is used: what locking has to do

One new call, `POST /api/sealed`. Everything private goes **inside** the parcel:

| Inside, locked | Outside, visible to Cloudflare |
|---|---|
| Laptop token, which call it is, the body, the time, a one-use reply key | That a parcel came, from which internet address, when, and how big |

- **The token must be inside.** Today it travels in a header. Locking only the picture would leave Cloudflare able to pose as the laptop and call `myDay`, which returns the child's day.
- **Replies are locked too,** with the one-use key in the parcel. Rules and the child's own page are private as well.
- **The key arrives by Google policy,** beside the address. If it is missing or malformed, the away door is not used. Never fall back to sending unlocked.
- **Use an existing library, not our own recipe.** `age-encryption` is the format `screens-custody.md` already chose. It runs in browsers and now makes keys meant to survive quantum computers by default [47]. Check its size in our package first. HPKE is the standard alternative [48]. Chrome has had the needed X25519 maths since version 133 (from a search summary of Chrome's notice), below our minimum of 140.
- **What locking does not give.** If the home key is stolen, old recorded parcels can be opened. The HPKE standard says this plainly [48]. Change the key yearly and after any scare.
- **Replays.** `saveMinute` already ignores a minute it has seen. A heartbeat or a future rule change would not. Refuse parcels more than 10 minutes from the server's clock, and remember parcel numbers for that long. A laptop with a wrong clock must be told the server's time, or it will be shut out.
- **Sizes and times still tell a story:** roughly when each laptop is in use. No picture content, site or name. The parents should know that this remains.
- **Two keys, please.** The current `server/src/seal.ts` uses one shared secret for files on disk. Never send that one to a laptop. The away door needs its own pair.

**Only these calls belong on the away door:** heartbeat, sendMinute, sendGaps, and later the rules call. Never signIn, day, overview, makePairingCode or the parent page. Joining a laptop stays at home.

## 7. Exact changes, for whoever builds it

Not to be done now. Each is small enough to prove alone.

1. **Manifest or policy, 0.1.** Either raise `minimum_chrome_version` in `extension/static/manifest.json` from `"140"` to `"144"`, or first show in the VM that 142 and 143 can reach a home address. This matters only if a laptop is behind on updates. Raising it stops such a laptop taking the extension at all, so check the laptops' versions first.
2. **`extension/static/managed-schema.json`:** add optional `awayUrl` (string) and `awayKey` (string).
3. **`extension/src/address.ts`, `connection()`:** return the home address first, and the away address only when both new settings are present and valid.
4. **`extension/src/send.ts`:** on a network failure from home, not on an error reply from our server, try the locked route once. Remember which worked for ten minutes.
5. **`server`:** a third small program, the away door, with its own port. It holds the away private key, opens parcels, allows only the calls above, and passes them to the family program. Its network rule lets the tunnel reach it and nothing else.
6. **`deploy/cloudflared-config.yaml`:** one more rule, exact name and exact path `/api/sealed`. The last rule stays 404. The family program is still never named.
7. **DEPLOY-PLAN step 7:** replace "add a rule to skip that for this one name" with: "Look at Security, Events. If the service is Bot Fight Mode, a skip rule cannot help: turn it off for the domain. If it is Browser Integrity Check, skip it for this name."

**Rough size:** the smallest useful version is items 2 to 6 plus tests. Funnel instead needs only the address and a narrow public service.

## 8. What to measure, and how

| # | Question | How | Decides |
|---|---|---|---|
| 1 | How much is lost by waiting? | After a month of real use, count gaps marked `no-room`, and minutes that arrived more than 12 hours late, by child. Also log minutes that reach the server older than its keeping time: it says "success" and drops them, so nobody is told (`server/src/minutes.ts`, first lines of `saveMinute`). If `keptDays` is set below 7, this is where pictures vanish | Whether to build the away door at all |
| 2 | Does home have its own public address? | Compare the router's internet address with one shown by a "what is my address" page. If it starts 100.64 to 100.127, it is shared | WireGuard for parents, and the open port |
| 3 | Is the parent page easy over WireGuard? | A parent uses it for a week on mobile data. Pass: never asks for help | Whether parents need anything else |
| 4 | Is a private home address safe away from home? | VM on a separate network, with a web server at the same private address and a home-made certificate. Pass: the request fails and the server never sees a token | Confirms section 5 |
| 5 | Does Chrome's private lookup bypass home names? | VM with the family DNS policy on, and a test name that has one answer at home and another in public. Record which address is used | Two addresses, or one |
| 6 | Is Funnel good enough? | One harmless test page, checked every 5 minutes for 14 days from outside, plus ten 5 MB uploads a day. Pass: no gap over 6 hours, and a week's backlog clears in under an hour | Funnel for uploads |
| 7 | Does Cloudflare challenge the laptop? | From the VM, send 200 locked parcels and 20 update checks through a test name. Pass: no 403 and no HTML reply | Cloudflare route |
| 8 | Can the middle read a parcel? | Log everything at the tunnel end during test 7. Search for the token, the child's name, a known page title and JPEG bytes, plain and base64. Pass: none found | Release of the away door |
| 9 | Cost of locking on a slow laptop | In the VM, lock 100 pictures of 100 KB and one full 16 MB minute. Pass: under 100 ms for a normal picture | Library choice |

## 9. Dead ends

- Paying Cloudflare for a deeper certificate name. A shorter name is free.
- Cloudflare's paid pass-through service, Keyless SSL, or making `home.` its own zone. Wrong plan for all three.
- ngrok's end-to-end option: "Contact sales" [16].
- Oracle or Google free machines as a relay.
- Cloudflare's own VPN app on the laptops. It is an Android app on a Chromebook [49].
- A cloud drop box. See section 3.
- Showing the parent page through Cloudflare with "locking in the browser". Cloudflare delivers the page, so it could change the page.

## 10. For a parent to decide

1. **Is it enough for pictures to arrive when the laptop comes home?** If yes, stop at step B. This is my advice for now.
2. **If not: may Cloudflare see when and from where each laptop is used, but never what is on it?** If yes, use Cloudflare with locking. If even that is too much, no hosted route is better: Tailscale or a hosting firm would see much the same. Only an open port at home avoids it.
3. **Will you put WireGuard on each parent's phone?**

## 11. Not settled

- Whether a given home's broadband address is shared.
- Whether school or café filters block `ts.net` or a new, uncategorised name. I found no evidence either way.
- Whether WireGuard by Google policy reaches a laptop that is not enrolled.
- Whether an ordinary laptop picture plus its small version stays near the assumed size. At about 110,000 to 150,000 characters each, the queue's limit of 300 million is 2,000 to 2,700 pictures, or 33 to 45 hours of use with one window on show [calculated]. Two windows halve that. The 7-day limit usually bites first.

## Links

1. Cloudflare, how a request is handled ("the encrypted request is decrypted"): https://developers.cloudflare.com/data-localization/regional-services/http-requests/
2. Cloudflare privacy policy: https://www.cloudflare.com/privacypolicy/
3. Cloudflare transparency report: https://www.cloudflare.com/transparency/
4. Bot Fight Mode, updated 3 August 2026: https://developers.cloudflare.com/bots/get-started/bot-fight-mode/
5. Browser Integrity Check: https://developers.cloudflare.com/waf/tools/browser-integrity-check/
6. Tailscale, how Funnel works, 17 November 2022: https://tailscale.com/blog/introducing-tailscale-funnel . 6a. Funnel page: https://tailscale.com/docs/features/tailscale-funnel
7. Tailscale prices: https://tailscale.com/pricing . 7a. 8 April 2026 change, seen in a search summary: https://tailscale.com/blog/pricing-v4
8. Tailscale status feed: https://status.tailscale.com/history.rss
9. The October fault: https://status.tailscale.com/incidents/01M5YVH12FKFH765E1J7PGW4B5
10. Cloudflare leak, 23 February 2017: https://blog.cloudflare.com/incident-report-on-memory-leak-caused-by-cloudflare-parser-bug/
11. CSAM scanning tool, updated 1 May 2026: https://developers.cloudflare.com/cache/reference/csam-scanning/
12. Cloudflare service terms: https://www.cloudflare.com/service-specific-terms-application-services/
13. Upload limits: https://developers.cloudflare.com/workers/platform/limits/
14. https://blog.cloudflare.com/18-november-2025-outage/
15. https://blog.cloudflare.com/5-december-2025-outage/
16. ngrok prices: https://ngrok.com/pricing
17. Spectrum by plan, updated 16 December 2026: https://developers.cloudflare.com/spectrum/protocols-per-plan/
18. Keyless SSL: https://developers.cloudflare.com/ssl/keyless-ssl/
19. Funnel in Kubernetes, search summary only: https://tailscale.com/docs/kubernetes-operator/ingress/expose-workload-to-internet
20. Chrome Local Network Access guide: https://docs.google.com/document/d/1QQkqehw8umtAgz5z0um7THx-aoU251p705FbIQjDuGs/
21. Chromium extensions group, 6 to 10 November 2025: https://groups.google.com/a/chromium.org/g/chromium-extensions/c/pUDh8RiTjJk . The reporter never confirmed the fix in what I could read
22. nginx, reading the name without opening the connection: https://nginx.org/en/docs/stream/ngx_stream_ssl_preread_module.html
23. https://www.ionos.co.uk/servers/vps
24. https://www.fasthosts.co.uk/virtual-private-servers
25. https://fly.io/docs/about/pricing/
26. https://docs.oracle.com/en-us/iaas/Content/FreeTier/resourceref.htm
27. https://cloud.google.com/free/docs/free-cloud-features
28. Let's Encrypt CAA: https://letsencrypt.org/docs/caa/
29. Cloudflare CAA: https://developers.cloudflare.com/ssl/edge-certificates/caa-records/
30. UK shared addresses, a comparison site: https://broadbandswitch.uk/insights/cgnat-by-provider-uk/
31. Search summaries only. IMC 2018: https://arxiv.org/pdf/1809.08325 . EuroS&P 2023: https://sites.cs.ucsb.edu/%7Evigna/publications/2023_EuroSP_Certified.pdf
32. Format: https://chromium.googlesource.com/chromium/src/+/main/components/onc/docs/onc_spec.md . Check: https://chromium.googlesource.com/chromium/src/+/main/chromeos/components/onc/onc_validator.cc
33. https://chromium.googlesource.com/chromium/src/+/main/components/policy/resources/templates/policy_definitions/Miscellaneous/OpenNetworkConfiguration.yaml
34. Google networks page: https://support.google.com/chrome/a/answer/2634553
35. R2 prices: https://developers.cloudflare.com/r2/pricing/
36. Universal SSL limits, updated 9 October 2026: https://developers.cloudflare.com/ssl/edge-certificates/universal-ssl/limitations/
37. Price: https://www.cloudflare.com/plans/network-cdn.md . Detail, updated 4 December 2026: https://developers.cloudflare.com/ssl/edge-certificates/advanced-certificate-manager/
38. Subdomain zones, updated 14 August 2026: https://developers.cloudflare.com/dns/zone-setups/subdomain-setup/
39. https://developers.cloudflare.com/cloudflare-for-platforms/cloudflare-for-saas/plans/
40. https://developers.cloudflare.com/cloudflare-for-platforms/cloudflare-for-saas/start/enable/
41. https://developers.cloudflare.com/cloudflare-for-platforms/cloudflare-for-saas/domain-support/
42. Let's Encrypt, 2 December 2025: https://letsencrypt.org/2025/12/02/from-90-to-45
43. Let's Encrypt, 18 February 2026: https://letsencrypt.org/2026/02/18/dns-persist-01
44. Forum thread, to June 2026: https://community.letsencrypt.org/t/dns-persist-01-deployment-status-and-timeline/246468
45. https://developers.cloudflare.com/ssl/edge-certificates/additional-options/certificate-transparency-monitoring/
46. https://chromium.googlesource.com/chromium/src/+/main/components/policy/resources/templates/policy_definitions/Network/DnsOverHttpsExcludedDomains.yaml
47. age in TypeScript: https://github.com/FiloSottile/typage
48. HPKE, RFC 9180: https://www.rfc-editor.org/rfc/rfc9180.html
49. Cloudflare client downloads: https://developers.cloudflare.com/cloudflare-one/team-and-resources/devices/cloudflare-one-client/download/
