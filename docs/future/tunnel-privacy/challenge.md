# Challenge: reaching home from outside

Checks `research.md` in this folder. 22 December 2026. Reading only: nothing was run, built or changed.

**PROVEN** = read in source, in our own files, or on a live page today. **DOCUMENTED** = the maker says so. **REPORTED** = a user or third party says so. **GUESS** = my inference. Links are at the end.

## 1. Verdict

**Keep the first step: build no picture tunnel for 0.1, and count what is lost.** I tried to break it and could not.

**Change three things.**

1. **The case against Tailscale Funnel is overstated, and it decided the main choice.** Tailscale's own engineer says the October fault slowed *newly enabled* names by up to about 30 minutes. The research says "public names stopped resolving for about two days".
2. **The best answer for the parents' phones was left out.** Tailscale's private network, with no public Funnel, needs no public address at home. `topics/security-privacy.md` already made it "first choice for parents". The research replaced it with plain WireGuard, which may not work here, and did not say why.
3. **If pictures must ever arrive from away, test Funnel before writing any locking code.** The research picks new code on both sides over a test that needs none, while saying that Funnel's faults "hardly matter" for queued pictures.

### What to do instead

| Step | When | Why |
|---|---|---|
| A. Queue until home. Count losses for a month | 0.1 | Agreed |
| B. Private access for the parents' phones, the first of these that works: router WireGuard, the router's own remote access, Tailscale | When a parent wants it | Only the first needs a public address |
| C. Funnel test page for 14 days | Only if A shows real loss, or 0.2 needs live rules | No laptop code |
| D. If C fails, choose between a small relay and Cloudflare with locking | Then | A relay needs no laptop code either |

If Cloudflare is preferred, D stays open. It is the only route here that needs new security code in the extension.

## 2. Claims that did not hold

### 2.1 "Public names stopped resolving for about two days in October"

| Source | What it says |
|---|---|
| Status page, 27 to 29 October [1] | Tailscale was "investigating **reports**". "In some cases the records appear after a delay." Graded "degraded performance" |
| Tailscale engineer, 31 October, issue 21502 [2] | Newly enabled names could take up to about 30 minutes to appear. A fix went out on 24 October |
| Users in the same issues [2][3] | Worse than that. Some names stayed missing for days, and one existing name vanished |

Tailscale's account is DOCUMENTED. The users' accounts are REPORTED. The fair summary is: **new or renamed names were unreliable, and a few people were hit much harder.** I found nothing showing that names in general stopped.

That points to a different risk from the one in the research. The danger is at **set-up or renaming**, not in daily use. Two later reports matter:

- 10 November: a Funnel set up through the **Kubernetes operator**, our likely route, got no public name for at least 15 minutes. Its author closed it the next day without explanation [4].
- 2 December: another name never appeared. It was closed on 20 December because the reporter went quiet, and the name was still missing that day [5].

### 2.2 "Six incidents since 3 October"

The count is right, but most would not have touched a family in the UK. PROVEN from each incident page.

| Closed | What it was | Matters in the UK? |
|---|---|---|
| 3 October | Slow for "some locations", about 3 hours | Unknown |
| 26 October | New names slow to appear. Fix out in about 2.5 hours, then watched | Only at set-up, mostly |
| 29 October | The same fault, reported again | The same |
| 5 November | Making **new** nodes and certificates, about 1 hour | Only at set-up |
| 24 November | Slow through Frankfurt and San Francisco at first, about 3.5 hours | Possibly |
| 22 December, "a fault was open today" | **Tokyo** only, as described [6] | **No** |

Cloudflare was not measured the same way. The research lists two outages, both from 2025. Cloudflare's status page for a few days this month also shows local faults, such as errors in Amsterdam on 21 December [7]. A tunnel fault on 28 July 2026 is REPORTED [8]. **This is not evidence that Cloudflare is worse. It means the comparison is uneven.** A 7-day queue rides out all of them.

### 2.3 "WireGuard ... needs a public address, which I could not check"

- **It is not a blocker.** See 3.1.

### 2.4 The "trap" in section 5 is mostly avoided by the research's own advice

The trap is that a laptop at home sends pictures out through Cloudflare. It needs **one name used both at home and away**. Section 4 of the research already gives the away door a different name. With two names, nothing goes round by accident.

It also doubts that `DnsOverHttpsExcludedDomains` reaches laptops that are not enrolled, because the file says `per_profile: false`. **The policy that creates the trap, `DnsOverHttpsMode`, says exactly the same** [9][10]. PROVEN. On that evidence neither is less likely to arrive than the other. `home-network-controls/research.md` goes further: ChromeOS copies the main user's policy to the whole laptop, and enrolment is not among the listed conditions.

If Google sets no such policy, managed accounts get no private lookup at all [9]. DOCUMENTED. So **nothing here affects 0.1.**

### 2.5 "A mistake costs a few seconds"

Not as designed. Away from home, the home address is a private number on somebody else's network. It may fail at once, or it may simply never answer.

- The heartbeat waits **20 seconds**, and each picture upload up to **120** (`extension/src/send.ts`). PROVEN.
- Item 4 of section 7 says to try the away door after "a network failure". A wait that runs out arrives as `TimeoutError`, not `TypeError`. `worker.ts` knows both. `sendWaiting` in `send.ts` treats only `TypeError` as offline. PROVEN. **A builder who copies that test would miss the commonest case.** GUESS on "commonest".

If two addresses are ever built: ask home first with a small request and a 3-second limit, count both errors as "not home", and only then choose where to send. Never discover it by uploading a picture.

### 2.6 "Nobody in the middle" for home-only routes

The research warns that Tailscale **could** get a certificate for its own names, and that a relay's owner could get one for ours. It does not say the same about Cloudflare, which **may also run the DNS for the domain**.

- Whoever controls that DNS, or a DNS token used to renew certificates, could get a certificate for the home name too. This is true even with no tunnel. GUESS from how DNS proof works.
- A CAA record cannot stop the company that serves the CAA record.
- This is a stolen-account risk, not a reason to panic. **The cheap defence:** two-step sign-in on that account, a DNS token limited to one domain, and the certificate alert emails. These help more than any choice of tunnel.

### 2.7 Small corrections

| Claim | Correction |
|---|---|
| Fly.io, $2.19 a month | That is for US East. London is marked up about 13% on the same page, so about $2.48, plus $2 for the address [11]. PROVEN |
| Fasthosts' page is "unclear about VAT" | Agreed: both "include" and "exclude" are in the page's text. IONOS is clear: £5 is £6 with VAT [12] |
| Raise the minimum Chrome version to 144 | The fix is dated November 2025, over a year ago. Only a laptop that no longer updates would be older. **Just read the version on each laptop.** The one user with the fault never confirmed the cause [13] |

## 3. What it missed

### 3.1 Three ways for parents to reach home without a public address

| Way | Who can read pictures | Money | Catch |
|---|---|---|---|
| **Tailscale, private** | Only our own devices. Its relays carry traffic that is already locked [14]. DOCUMENTED | £0 for up to 6 users | An account and an app on each phone. No `ts.net` web address is needed if one device at home passes on our one address |
| **A router's own remote access**, where it has one | Depends on the maker. Check | £0 | Needs a router that offers it, and may fail behind shared addresses |
| **Cloudflare's private network** | Cloudflare carries it, but our own lock stays on **while its "TLS decryption" is off**. That must be turned on, and needs a certificate added to each phone [15]. DOCUMENTED. The conclusion is a GUESS | £0 for up to 50 users [16] | One switch in the wrong place undoes it. More to set up than the others |

The third row corrects a broader impression. "Cloudflare can read it" is true of a **public web name**. It is not true of every use of Cloudflare. It does not help the children's laptops, which would need an Android app.

**Try them in this order:** router WireGuard if home has a public address, then the router's own remote access, then Tailscale. The first two need no further company.

**Whichever is used, let phones reach Leftajar's one address only, not the whole house.** It also lowers the chance of a clash with another house's Wi-Fi: many homes use `192.168.0.x`. GUESS. Test on such a network.

### 3.2 The child's own page away from home

Once a picture is sent, the laptop deletes its copy. The away door in section 6 carries only heartbeats, pictures, gaps and later rules. So a child away from home would lose sight of each picture **as soon as it was sent**. PROVEN from `send.ts` and `day.ts`, given that design.

Today they can see what is waiting. **The away door would make the child's view worse and the parents' view better.** That breaks a founding promise. `end-to-end-pictures/research.md` found this; this research does not mention it.

Before release, do one of these:
- keep a day's sent pictures on the laptop (simplest), or
- let the child's own page through, locked both ways.

### 3.3 The locked door would take parcels from anyone

The laptop's token is inside the parcel, so the server must open a parcel before it knows who sent it. Any stranger could post 17 MB of rubbish, over and over. The research has no limit for this.

If built: a size limit, a small queue, one parcel opened at a time, and a separate random "door word" outside the lock. Cloudflare could read the door word, but it would only let someone post rubbish. It must never be the laptop's real token.

### 3.4 Updates wait too

"Build nothing" also means that a broken extension cannot be mended until the laptop is home. The project accepted that. But `DEPLOY-PLAN.md` proposes a public tunnel for updates only. The research corrects one step of that plan without noticing that the two documents disagree.

**Settle it before the first release,** because that release fixes the update address for good. An updates-only tunnel is a sound use of Cloudflare: the package is signed and holds no pictures. My advice is to **choose the public-capable name now, and leave the tunnel off** until a parent says yes. Check that a private DNS answer for that name works at home first.

### 3.5 The other notes disagree, and nobody has chosen

| File | Order for laptops away from home |
|---|---|
| `topics/security-privacy.md` | Funnel, with Cloudflare as the spare |
| `topics/backend-options.md` | Funnel |
| `future/end-to-end-pictures` | Queue, Funnel, then Cloudflare with locking |
| `future/tunnel-privacy` | Queue, then Cloudflare with locking |

This research is the odd one out, and its main reason was 2.1. **Use the third row.**

A fifth way is in `travel-and-offline`: a travel router carrying a link home. It covers a rare long trip with no change to Leftajar.

## 4. Claims I tried to break and could not

| Claim | Result |
|---|---|
| Cloudflare decrypts ordinary web traffic at its edge | Holds. DOCUMENTED [17] |
| Its free certificate stops one level down, and deeper costs $10 a month | Holds. A newer note says deeper names are free on "partial" zones. That setup needs the Business plan, so it does not help. DOCUMENTED [18] |
| Bot Fight Mode cannot be skipped by a rule | Holds, and it is a useful find. DOCUMENTED [19] |
| Traffic cannot pass Cloudflare unopened on the Free plan | Holds. DOCUMENTED [20] |
| Funnel's relay does not decrypt | Holds. DOCUMENTED |
| Certificates fall to 64 days on 10 February 2027 | Holds. I found no delay. DOCUMENTED [21] |
| Do not put the parent page through Cloudflare's public web tunnel, even with locking | Holds. The best paragraph in the file |
| Volumes, about 1 GB a month | The sums hold. Real picture sizes are still unmeasured |

## 5. Changes to make in research.md

1. **Section 1, point 5.** Replace with: "Tailscale Funnel is private. In October, new or renamed public names were slow or failed to appear. Allow for that at set-up, and never rename it."
2. **Section 1, point 2, and step B.** Add: "If home has no public address, use the router's own remote access or Tailscale's private network."
3. **"For D, my choice is".** Replace with: "Test Funnel for 14 days. If it fails, choose between a relay and Cloudflare with locking."
4. **Section 5.** Open with: "This cannot happen while home and away use different names."
5. **Section 6.** Add 3.2 and 3.3 as conditions of release.
6. **Section 7, item 1.** Replace with: "Read the Chrome version on each laptop."
7. **Section 7, item 4.** Name both `TypeError` and `TimeoutError`, and use a 3-second check.

## 6. What to measure later

| # | Question | How | Decides |
|---|---|---|---|
| 1 | Does Funnel's name appear, and stay? | Set up one harmless page **through the Kubernetes operator**. Ask two public DNS services every 5 minutes for 14 days. Restart its pod on day 3 and restart the node on day 7. Pass: appears within 15 minutes, no gap over 6 hours, survives both | Funnel or not |
| 2 | How long does a laptop wait for home when away? | VM on three networks: one with nothing at the home address, one using other numbers, one that refuses. Time the heartbeat 20 times on each | Whether 3 seconds is right |
| 3 | Which way in works for the parents' phones? | Mobile data, then a guest Wi-Fi that also uses `192.168.0.x`. Open the parent page 10 times on each. Pass: 20 of 20, and nothing else at home answers | Step B |
| 4 | Can a child away still see today's pictures? | Only if an away door is built. Send 10 minutes, then open the child's page off the home network. Pass: all 10 show | Release of the away door |

## 7. Not worth doing

- Writing the locking code before Funnel has been tried.
- Moving DNS away from Cloudflare because of 2.6.
- A second away door as a spare. The queue is the spare.

## 8. Not settled

- Whether a given router has remote access of its own.
- Whether school or café filters block `ts.net`. The research also found nothing. A block delays pictures, but in 0.2 it would also delay rules.
- Why the November Kubernetes report closed itself.

## Links

All opened 22 December 2026 unless marked.

1. Tailscale, 27 to 29 October: https://status.tailscale.com/incidents/01M5YVH12FKFH765E1J7PGW4B5 . Earlier, 24 to 26 October: https://status.tailscale.com/incidents/01M5QF0RTE57V3E47CK2HQREK0
2. Issue 21502, engineer's reply 31 October 2026: https://github.com/tailscale/tailscale/issues/21502
3. Issue 21698, 7 to 31 October 2026: https://github.com/tailscale/tailscale/issues/21698 . Issue 22020, 28 October: https://github.com/tailscale/tailscale/issues/22020
4. Issue 22314, 10 November 2026: https://github.com/tailscale/tailscale/issues/22314
5. Issue 22808, 2 to 20 December 2026: https://github.com/tailscale/tailscale/issues/22808
6. Tokyo, 22 December 2026: https://status.tailscale.com/incidents/01MAENVNSYTGNPEHFTQEHD63NB . The others are in https://status.tailscale.com/history.rss
7. Cloudflare incident feed: https://www.cloudflarestatus.com/history.rss
8. Search summary only: https://pulsetic.com/status/cloudflare/incidents/5977/
9. https://chromium.googlesource.com/chromium/src/+/main/components/policy/resources/templates/policy_definitions/Miscellaneous/DnsOverHttpsMode.yaml
10. https://chromium.googlesource.com/chromium/src/+/main/components/policy/resources/templates/policy_definitions/Network/DnsOverHttpsExcludedDomains.yaml
11. https://fly.io/docs/about/pricing/ (London's markup is in the page's data)
12. https://www.fasthosts.co.uk/virtual-private-servers and https://www.ionos.co.uk/servers/vps
13. https://groups.google.com/a/chromium.org/g/chromium-extensions/c/pUDh8RiTjJk (6 to 10 November 2025)
14. https://tailscale.com/docs/concepts/tailscale-encryption . Passing on one home address: https://tailscale.com/docs/features/subnet-routers
15. Updated 18 December 2026: https://developers.cloudflare.com/cloudflare-one/traffic-policies/http-policies/tls-decryption/ . Private networks, updated 17 April 2026: https://developers.cloudflare.com/cloudflare-one/networks/connectors/cloudflare-tunnel/private-net/cloudflared/
16. https://www.cloudflare.com/plans/zero-trust-services/
17. https://developers.cloudflare.com/data-localization/regional-services/http-requests/
18. Updated 9 October 2026: https://developers.cloudflare.com/ssl/edge-certificates/universal-ssl/limitations/ . Updated 4 December 2026: https://developers.cloudflare.com/ssl/edge-certificates/advanced-certificate-manager/ . Partial zones: https://developers.cloudflare.com/dns/zone-setups/partial-setup/
19. Updated 3 August 2026: https://developers.cloudflare.com/bots/get-started/bot-fight-mode/
20. Updated 16 December 2026: https://developers.cloudflare.com/spectrum/protocols-per-plan/
21. https://letsencrypt.org/2025/12/02/from-90-to-45
