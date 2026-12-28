# Backend options: what the laptops and the parent page talk to

Date: 22 December 2026. Design only. Nothing here has run on a Chromebook, on a home server, or across the internet. No account was touched.

Labels: **[n]** a page opened today, listed at the end. **[read]** read in a local file. **[ran]** run in-process. **[calc]** arithmetic shown. **[judgement]** mine. **[test]** must be proved on the real kit.

## 1. Recommendation

**Build one small Node/TypeScript program with one SQLite file, in one container, at home.** Laptops reach it through a public relay address. Parents reach it over a private network. That routing is the choice already made in `security-privacy.md`, and it suits this backend.

Why it wins:

1. **It is the only option that meets the brief as written.** Self-hosted, with neither Kubernetes nor a home automation system required.
2. **The same time rules can run on the laptop and the server.** `time-policy.md` asks for one function, the same code on both. TypeScript allows that. A home automation system written in another language would need the rules written twice.
3. **The children's record stays in one place that we can really delete from.**
4. **It is the least to learn, run and debug.** One program, one file, one log.

**Its real weakness:** if home broadband or the server is down, a parent cannot grant time remotely. The laptops carry on with their last rules. The changing parent code in `parent-ux.md` covers someone standing there; nothing covers a parent who is away. I think that is acceptable for a family. If the one-week trial says otherwise, **Cloudflare Durable Objects is the runner-up**, and section 8 says what would trigger the move.

**Home automation:** an optional extra, if a household has a system, never the core. **Firebase:** no.

## 2. What the backend has to do

It is a small job. The laptop enforces the rules by itself (`time-policy.md`, O3). The backend only has to:

- keep the current rules for each child, with a version number
- accept minutes and page records, including late and repeated ones
- take a parent's tap, store it, and get it to the laptop
- carry a requested picture, held briefly
- notify parents' phones
- serve the parent page and the extension's update file
- notice when a laptop has gone quiet.

**Load is tiny [calc].** Eight hours of use a day across a household, one record a minute, is 480 records a day, or 175,200 a year. SQLite's authors say sites under 100,000 hits a day should be fine [1]. No option will struggle, so scale should not influence the choice.

## 3. Pass or fail first

| Must have | Node + SQLite at home | Cloudflare Durable Objects | Home automation integration | Firebase |
|---|---|---|---|---|
| Self-hosted | Yes | **No** | Yes | **No** |
| Works without Kubernetes or home automation | Yes, plain Docker will do | Yes | **No** | Yes |
| Same rules code on laptop and server | Yes | Yes | **No**, another language | Yes |
| Titles and pictures kept out of home automation (`oversight.md`) | Yes | Yes | **No**, unless walled off inside it | Yes |
| Laptops work away from home | Yes, with a relay | Yes, built in | Yes, with remote access set up | Yes, built in |
| Laptop keeps its limits when the backend is down | Yes | Yes | Yes | Yes |

The last row is a property of our extension, not of any backend. It holds only if rules are stored on the laptop.

## 4. Side by side

| | Node + SQLite at home | Durable Objects | Home automation | Firebase |
|---|---|---|---|---|
| **Effort** [judgement] | Lowest overall. Web server, live channel, sign-in, a container | Similar code. Less hosting, but Cloudflare's own programming model, tools and local simulator to learn | Medium to high. Another language, the system's own structure, and our own login for laptops | Highest. Functions, database rules, sign-in, storage and hosting are separate parts that must agree |
| **Upkeep** | Ours: container updates, disk, backup, relay | Lowest. No server or disk to look after | Tied to its release cycle and its internal changes | No server, but runtimes, libraries, rules and a billing account |
| **Live commands** | Direct. No cold start | Direct. Brief wake after sleep | Direct. Stops when the home automation system restarts | Database listener, or a function with cold starts |
| **Away from home** | Needs home broadband and a relay | Best | Same as option 1 | Best |
| **Extra cost** | £0 | £0, or $5 a month | £0, or a fee if its paid remote service is used | Probably near £0, with a payment card on file |
| **Who can read the record** | Us only, if TLS ends at home | Cloudflare holds it | Us, plus whatever home automation and its backups copy | Google holds it |
| **Main failure** | Home power, broadband or server | Cloudflare fault, or a free limit reached | Anything that stops the home automation system | Parts out of step with each other |
| **Verdict** | **Choose** | **Runner-up** | Optional shortcut | Reject |

## 5. Live commands: the speed is mostly not the backend

I have **not measured** any of this. The reasoning matters because it is easy to pick a cloud for speed it does not add.

**The laptop end is the same for every option:**

| State of the laptop | How a command arrives | Notes |
|---|---|---|
| In use | An open WebSocket | Traffic keeps the extension's worker alive. Chrome's guide sends a message every 20 seconds, as the worker stops after 30 idle [2][3] |
| Extension worker asleep | Web push, or the next alarm | Silent push works from Chrome 121. In Chrome it always travels through Google's push service, **whichever backend we pick** [4]. Alarms can be late [5] |
| Lid shut | Nothing | Alarms do not wake the laptop [5]. It catches up on opening |

**What each backend adds:**
- **Home server:** the home upload link and one relay hop. I expect well under a second. **[test]**
- **Durable Objects:** no home link. Objects can sleep while connections stay open, then restart from storage when a message comes [6].
- **Home automation:** like the home server, plus every restart of that system.
- **Firebase:** functions can cold start unless some are kept warm [7]. A database listener avoids that, but I found nothing saying it keeps an extension worker alive. Chrome documents that only for WebSockets **[test]**.

**Design rule: the live message is only a nudge.** It says "ask me now" and carries nothing else. The laptop then makes its ordinary sync request:

> "I am laptop L. I have rules version 41. Here are my new minutes."
> "Here is version 42." or "Nothing new."

A lost nudge costs seconds, not the command. The next sync repairs it. This is OSM's better idea (compare wanted and actual state), without its fault of losing one-shot commands (`findings/osm.md`). It also means the nudge can move from WebSocket to push without touching the rules.

**After a restore from backup,** the server may hold version 12 while the laptop holds 14. So the server also sends an "era" that changes on restore, and the laptop accepts a lower version in a new era (`reliability.md`). My small check below did not include this.

**Order to build:** sync every 30 seconds first. (`reliability.md` has a one-minute health message. Make it part of this same request.) That alone gives about 15 seconds on average, 30 at worst while the worker runs on time [calc]. Add the WebSocket nudge next. Add push only if real use shows a gap.

**Two traps:**
- A browser WebSocket takes only an address and a sub-protocol list [8]. It cannot send our key in a header. So send the laptop key as the **first message**, and drop any connection that has not done so within a few seconds. Never put the key in the address, where it may be logged. Ordinary syncs still use a header, as `security-privacy.md` says.
- For the same reason, Cloudflare Access service tokens, which are sent as request headers [9], cannot simply guard that connection.

## 6. The options in detail

### 6.1 Node + SQLite at home (recommended)

**Shape**
- One TypeScript program, two listeners: laptop door and parent door. One SQLite file.
- **One copy only.** Run one, and stop the old one before starting the new one.
- **Keep the file on a local disk, not a network share.** SQLite's faster journal mode does not work over a network filesystem [10], and SQLite warns about network drives generally [11]. A local disk ties the program to that one machine. That is fine here. If that machine dies, restore from backup elsewhere.
- Few dependencies: a WebSocket library, a [web push library](https://github.com/web-push-libs/web-push), and a passkey library. No ORM, message queue, Redis or separate front-end build.
- Node 24 or 26. Both are long-term support today [13].
- Node now has SQLite built in, marked "release candidate" [14]. That avoids a compiled add-on. Keep all SQL in one file so it can be swapped. Newer docs rename `DatabaseSync` to `Database`, and the old name is deprecated [14].

**Getting in from outside**

`security-privacy.md` chose Tailscale: its public Funnel address for laptops, its private network for parents. I agree. From the backend's side:

| Route | For | Against |
|---|---|---|
| **Tailscale Funnel** (laptops) | No router port. The relay does not decrypt traffic [15] | Still beta, fixed bandwidth limits, `ts.net` names only [15] |
| **Cloudflare Tunnel** (spare) | On all plans, no router port, own domain [16] | Cloudflare is in the path. It may drop WebSockets when it restarts servers or they sit idle [17]. Assumes a domain managed there |
| **Open router port** (last resort) | No third party | Exposes the home address. Needs a real public address, which some providers do not give |

- Use **the same public address at home and away**. Do not add a second home-only route. Chrome's team says it has no current plans to restrict extensions reaching local addresses [18], so a local route is possible later, but it is one more thing to break.
- The relay joins our failure list. If it is down, live control stops even when everyone is at home.
- Put both the main and spare address in the laptop's settings from day one.

**What I ran [ran].** A 57-line throwaway in-process check, not published here, using Node 26.8.2 on a desktop computer. No network ports.

| Check | Result |
|---|---|
| Parent's tap sent twice | Counted once |
| Reply to the laptop lost | Next sync delivers it again |
| Tap made while the laptop is away, server restarted before it returns | Delivered on return |
| Same 30 minutes uploaded twice | Stored once |
| The other child | Unaffected |
| A year of minute records (175,200) | About 20 MB |
| Backup while the program runs, then integrity check | Passed |

It proves the logic and the size. It says **nothing about speed** on a home server: that computer's disk behaves differently, and there was no network.

**Upkeep, honestly**
- A nightly backup using SQLite's own backup function, not a copy of the live file [19]. Encrypt it and keep it no longer than `security-privacy.md` allows.
- Try a restore once a term.
- Automatic base-image updates, a disk-space warning, and an outside check that complains when the server goes quiet.
- A home server may restart without warning. Short restarts must therefore be a non-event: laptops reconnect, waiting between tries.

### 6.2 Cloudflare Durable Objects (runner-up)

A Durable Object is a small program with its own SQLite database, run by Cloudflare. One object for the household would do.

**For**
- No home server, relay or disk. It works when home broadband is down. This is a real advantage, not a small one.
- SQLite-backed objects are on the free plan [20].

**Cost [calc]**

| Item | Our use a day | Free a day [20] |
|---|---|---|
| Requests | About 1,000 to 2,000 | 100,000 |
| Rows written | About 480, perhaps 2,000 with indexes and edits | 100,000 |
| Running time | Little if it sleeps between messages. If never allowed to sleep: 0.128 GB × 86,400 s = about 11,060 GB-s | 13,000 GB-s |

- So one household object fits even if badly written. Two that never sleep would not.
- Over the free limit, operations **fail** until midnight UTC [20]. There is no surprise bill, but a runaway loop could switch off live control for the day.
- The paid plan has a $5 a month minimum [21]. Even then it is cheap.

**Against**
- It is not self-hosted. The children's page history would sit with a company in readable form, unless we also encrypt it ourselves. That adds keys to every parent phone.
- **Deletion is not quite deletion.** Objects can be restored to any point in the past 30 days [22]. Added to a 14-day page record, that is about 44 days in all, against 28 for our own backups kept 14 days (`oversight.md`). I found no way to shorten it in the page I read.
- Cloudflare has bad days too. On 18 November 2025 its network failed from 11:20 UTC, was largely back by 14:30 and fully by 17:06, and Access logins were hit [23]. Laptops would keep their last rules, as at home.
- Free plan code gets 10 ms of processor time per request [24]. Enough for a sync. Passkey checks or picture handling need a try. **[test]**

**A half-and-half design** (Cloudflare passes sealed messages, home stores) sounds attractive. Do not start there. It has both sets of parts and both sets of faults.

### 6.3 Home automation custom integration

**For:** if a household has a system, it is already running, may have phone apps with action buttons, and can store data and open its own web addresses and WebSocket commands.

**Against**
- It becomes required, which the brief rules out.
- **Rules in one language there and another on the laptop.** Two versions of "how many minutes are left" will disagree one day, in front of a child.
- **Laptop login needs care.** A long-lived token in such a system can stay valid for years and work like any access token for that user. Never put one on a child's laptop. We would write our own laptop login inside it, which removes much of the benefit.
- **It copies things.** Its history recorder may keep every value for days by default. Anything we expose as an entity ends up there and in backups. Keep titles and sites out.
- **Shared fate.** A restart, bad update or unrelated faulty add-on stops laptop control. Our bug could also upset other things the house relies on.
- It moves: frequent releases, with changes and removals that integration authors must follow.

**Good use of it:** a thin optional helper with its own limited key. It can read "minutes left" and send "give 15". If it is off, nothing is lost. That matches `parent-ux.md`.

### 6.4 Firebase, as before

**What happened last time [read].** This is evidence about a project, not proof that Firebase cannot work:
- Functions were never recorded as deployed. The automated build deployed only the website (`findings/old-extension-pipeline.md`).
- Two different Firebase projects were wired into one extension.
- Parents could not save time limits, because the database rules had no entry for that path and refused by default. Separately, the function that approved a laptop looked for parent fields the website never wrote.

The common cause was joins, and Firebase has many: browser code, functions, database rules, storage rules, indexes and two sets of settings.

**It still costs setup even when usage is free**
- Functions need the pay-as-you-go plan [25]. So does file storage [26].
- Our traffic should sit inside the free allowances, for example 20,000 database writes a day [27] against roughly 480.
- Ordinary budget alerts do not stop spending. Automatic caps exist, but only for a short list of services that does not include the database or file storage [28].
- Free storage allowance on new buckets applies only in three US regions [27].

**Against it here:** not self-hosted, Google would hold the children's record, and it is the hardest to test as a whole. **Its one unavoidable piece, Google's push service, is available to every option anyway** [4].

## 7. When things break

"Limits hold" assumes the extension design works as intended. **[test]**

| What breaks | Node at home | Durable Objects | Home automation | Firebase |
|---|---|---|---|---|
| Home broadband down, child at home | Limits hold. No remote grants. Parent code works | Laptop also has no internet, so the same | Same as Node | Same as Durable Objects |
| Home broadband down, child elsewhere | Limits hold. No remote grants or view | **Still works** | Same as Node | **Still works** |
| Home server or power down | Limits hold. No live control | **Still works** | Same as Node | **Still works** |
| Relay down | Limits hold. No live control. Try spare address | No relay | Same as Node | No relay |
| Cloud company down | Only matters if it is our relay | Limits hold. No live control | Only if it is our relay | Limits hold. No live control |
| Bad release from us | Go back to the last container. Database changes must be additive | Roll back code. Database may need care | Go back, and restart the home automation system | Several parts to roll back together |
| Disk lost | Restore last night's backup. Laptops send recent minutes again; a day of parents' taps may be lost | Cloudflare's job | Restore the home automation system's backup | Google's job |
| Google push down | Slower commands to a sleeping worker. No phone alerts | Same | Same for web push | Same |

**Two rules that make this table true:**
1. Backend silence never locks a laptop and never unlocks it.
2. The parent page says "waiting" until the laptop confirms the new version. It never shows "done" for a tap that has only reached the server.

## 8. When to change our minds

Move to Durable Objects if any of these happens in the trial:
- live control is missing for more than an hour on two or more school days in a week, because of home, not our bugs
- both Funnel and the Cloudflare spare fail on networks the children actually use
- looking after the server becomes a chore nobody wants.

**Keep the move cheap without building for it.** Put rules and decisions in plain functions that know nothing about the web server or database. Keep SQL in one file. Use standard web request and response shapes. Do not write a "database adapter" or support two backends. Both options use SQLite with direct, synchronous calls, so most SQL should carry over. That is my reading, not a tested claim.

## 9. First slice, and what counts as proof

**Build only:** one child, one laptop, the parents' phones. A laptop joins, syncs its minutes, and a parent's "give 15" arrives and is confirmed.

| Test on the real laptop | Pass |
|---|---|
| "Give 15" on home Wi-Fi, 20 times | All confirmed. 19 of 20 within 5 seconds with the live nudge on |
| The same with the laptop on a phone hotspot | Same |
| The same on a school or café network, if possible | Works, or uses the spare address |
| Lid shut when the tap is sent, opened 10 minutes later | Applied within 60 seconds of getting a connection |
| Restart the server in the middle of a tap | Counted once |
| Turn the server off for an evening | Limits hold, homework stays open, minutes arrive later |
| Leave the laptop idle for 10 minutes, then send | Arrives without touching the laptop's keyboard, if the screen is still on |
| Restore last night's backup on another machine | Parent page shows yesterday, and laptops accept new rules |

The 5-second and 60-second figures are targets I chose. Stop and rethink if the first two rows fail. Do not add features on top.

## 10. Assumptions and gaps

**Assumed**
- The extension can be force-installed, so it can be trusted to run. Not a backend question, but everything depends on it.
- A home server is always on, with a local disk and a spare 200 MB of memory. The check used about 94 MB.
- Someone in the house is content to look after one container.
- Page records are kept for 14 days. A "look now" picture lasts 24 hours, in memory only, so a server restart loses it. Any later "closer look" pictures would be sealed files, never backed up (`security-privacy.md`).

**Not tested or not known**
- Any delay figure, on any option.
- Funnel: WebSockets that stay open for hours, its actual bandwidth limit, or whether school filters allow `ts.net`.
- Whether an open WebSocket really keeps the extension alive all evening on the laptops to be used.
- Silent push on a managed Chromebook, and how late it arrives.
- Cloudflare's exact idle limit for WebSockets. The page read today gives no figure.
- Whether a home automation token can be narrowed. The permissions page I tried returned "not found".
- Real Firebase or Cloudflare bills. Costs are from price pages and our estimated use.
- Effort is a ranking by judgement. I built none of the four.

## Sources

Opened 22 December 2026. Addresses are where the pages now live.

1. https://www.sqlite.org/whentouse.html
2. https://developer.chrome.com/docs/extensions/how-to/web-platform/websockets (updated 2023-07-04)
3. https://developer.chrome.com/docs/extensions/develop/concepts/service-workers/lifecycle
4. https://developer.chrome.com/docs/extensions/how-to/integrate/web-push (updated 2024-02-05)
5. https://developer.chrome.com/docs/extensions/reference/api/alarms
6. https://developers.cloudflare.com/durable-objects/best-practices/websockets/
7. https://firebase.google.com/docs/functions/manage-functions
8. https://developer.mozilla.org/en-US/docs/Web/API/WebSocket/WebSocket
9. https://developers.cloudflare.com/cloudflare-one/access-controls/service-credentials/service-tokens/
10. https://www.sqlite.org/wal.html
11. https://www.sqlite.org/useovernet.html
12. Not used.
13. https://nodejs.org/en/about/previous-releases
14. https://nodejs.org/api/sqlite.html
15. https://tailscale.com/docs/features/tailscale-funnel
16. https://developers.cloudflare.com/tunnel/
17. https://developers.cloudflare.com/network/websockets/
18. Chrome's Local Network Access guide: https://docs.google.com/document/d/1QQkqehw8umtAgz5z0um7THx-aoU251p705FbIQjDuGs/
19. https://www.sqlite.org/backup.html
20. https://developers.cloudflare.com/durable-objects/platform/pricing/
21. https://developers.cloudflare.com/workers/platform/pricing/
22. https://developers.cloudflare.com/durable-objects/api/sqlite-storage-api/
23. https://blog.cloudflare.com/18-november-2025-outage/
24. https://developers.cloudflare.com/workers/platform/limits/
25. https://firebase.google.com/docs/functions/get-started
26. https://firebase.google.com/docs/storage/faqs-storage-changes-announced-sept-2024
27. https://firebase.google.com/pricing
28. https://firebase.google.com/docs/projects/billing/avoid-surprise-bills

Local: `oversight.md`, `time-policy.md`, `parent-ux.md`, `bypass.md`, `security-privacy.md`, `reliability.md`; `findings/osm.md`, `platform-apis.md`, `platform-apis-verify.md`, `old-extension-pipeline.md`, `old-extension-pipeline-verify.md`.
