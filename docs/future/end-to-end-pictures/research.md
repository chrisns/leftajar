# Pictures only the parents' devices can open

Research, 22 December 2026. Nothing here was built or run.

**Labels.** PROVEN: read in our own code or measured in our own evidence. DOCUMENTED: a page says so, link and date in section 12. GUESS: my reasoning or arithmetic. Web pages were read through a tool that summarises them, so check the wording before quoting any. Where a line has a source number and no label, read it as DOCUMENTED. Where it has neither, read it as GUESS. "Code" means the frozen 0.1 and 0.2/0.3 copies of 22 December.

Already covered elsewhere and not repeated: who might want the pictures, keeping and deleting, the law, what to do with a bad picture (all `topics/screens-custody.md`), parent sign-in (`topics/security-privacy.md`).

## 1. The answer

**Do not build "only the parents' phones can open them". Not now, and probably not ever for a server kept at home.** GUESS, but the evidence points one way:

1. **It does not stop the attacker it is meant for.** The parent page is code sent by the same server. Someone who controls the server can change the page and take the key the next time a parent looks. No browser has finished a cure for that (section 5).
2. **It breaks two things we have promised.** The child must see the same pictures, and the server reads the words for 0.3's message list. Both would have to move onto a child's laptop.
3. **It can lose the pictures.** Phone keys get wiped, and passkey keys currently give different answers on some pairs of Apple devices (section 6).
4. **Apple, with every reason to avoid it, still opens video at home.** HomeKit Secure Video is decrypted and analysed on the home hub, then locked for storage outside [S1]. Our server is that hub.

**Do these instead, in this order:**

| | Do | When | Stops |
|---|---|---|---|
| **1** | Move the picture key out of the machine it protects: the server seals with a public key, and the private key needs a passphrase after a restart. Designed in `screens-custody.md` section 3. **Not what the code does today** | Before relying on "a stolen server shows nothing" | Burglar, thrown-away disk, a copy of the whole machine |
| **2** | Away from home, keep queueing. Send when the laptop is back | Already built | Everybody in the middle, at no cost |
| **3** | If pictures must arrive from away, use a route where the lock ends at home (section 4) | Only if a parent asks | The company in the middle |
| **4** | Only if that route is Cloudflare: seal on the laptop to the **home** key, **and** keep every reply off the tunnel | Before the first picture goes that way | Cloudflare reading pictures |

Step 4 needs both halves. Sealing the upload alone leaves a hole that the existing notes miss: see section 4.

## 2. What is true today

- Pictures, small copies, addresses and titles are sealed with one AES-256-GCM key as they reach the server. Times, laptop names, gap reasons and picture ids are readable. PROVEN (`server/src/seal.ts`, `db.ts`, `server/README.md`)
- **The same key locks and unlocks, and it sits in a Kubernetes Secret on the same machine as the pictures.** `deploy/family.yaml` takes the key from a Secret and pins the data to one node, and the server README says the Secret is on that same machine. So it protects a copy of the data folder and nothing more. It is still the opposite of `screens-custody.md`, which says never to put it there. PROVEN
- Turning on k3s Secret encryption would not fix this. Its key is a file on the same server [S2]. DOCUMENTED, the conclusion is mine.
- There is no way to change the key yet. PROVEN (`server/README.md`)
- On the laptop, waiting pictures are plain inside the child's profile. They need to be: the child's page shows them when home does not answer (`extension/src/day.ts`). PROVEN
- The tunnel file carries **only** update files, and its comment says pictures must never go through it (`deploy/cloudflared-config.yaml`). The project has since chosen one address for everything and a tunnel later. **Those two do not fit together until somebody lists which paths the tunnel may carry.** PROVEN
- The laptop queue holds 3,000 pictures, 300 MB or 7 days (`extension/src/shelf.ts`). At 150 KB a picture, which is about 200 KB once encoded, that is roughly 1,500 pictures: about eight days at three hours a day. A week's holiday just fits, but anything older than 7 days is dropped. The code's own comment expects about three weeks, so real picture sizes need measuring. PROVEN for the limits, GUESS for the sizes

## 3. Three designs against the threats

- **A. Server seals** with a public key. Private key locked by a passphrase, held in memory once typed.
- **B. Laptop seals** to that same home key. The server still opens pictures to show them.
- **C. Parents only.** The server never has a key that opens anything.

| Threat | Today | A | B | C |
|---|---|---|---|---|
| Data folder copied by mistake | Safe | Safe | Safe | Safe |
| Whole server stolen | **Open** | Safe once unplugged | Safe once unplugged | Safe |
| Company in the middle reads uploads | **Open** | **Open** | Safe | Safe |
| Company in the middle reads what parents and child view | **Open** | **Open** | **Open** unless replies stay off that route | Pictures safe if it only listens. If it alters the page, open |
| Server hacked, reads quietly | **Open** | **Open** while unlocked | **Open** while unlocked | Safe |
| Server hacked, changes the parent page | **Open** | **Open** | **Open** | **Open** at the next look |
| Parent's unlocked phone in a child's hand | Open | Open | Open | Open |
| Pictures lost with a key | No | If the passphrase goes | If the passphrase goes | If the passphrase goes, and more easily if keys live only on phones |

The two "company in the middle" rows matter only if pictures ever go through one. Today they do not.

All GUESS, by reasoning. **C adds two things over B: it stops someone inside the server who only reads, and a company in the middle that only listens.** Neither may touch the page. That is a thin gain for the price in section 5.

**What really goes wrong elsewhere?** In a case reported on 30 April 2026, about 86,859 images from one phone, many of them screenshots of chats, were found open to anyone. The researcher thought the person running the spyware had set the storage up wrongly, not the vendor [S3]. That is a home-made set-up, like ours. A, B and C all help if the storage is exposed. None helps if the sign-in page is. So "who can reach the family address" deserves more care than a cleverer lock. DOCUMENTED for the case, GUESS for the lesson.

## 4. Pictures from away: the hole in "seal it on the laptop"

**Cloudflare can read ordinary tunnel traffic.** Visitors see Cloudflare's certificate, and a second connection runs from there to us [S4]. Its terms allow it to look at traffic on its network to provide or protect the service [S5]. DOCUMENTED. That does not mean it looks at ours.

Sealing uploads is not enough, because these would still cross in the clear:

| What crosses | Why it matters | Fix |
|---|---|---|
| **The laptop's token,** sent with every call (`contract/src/client.ts`) | Whoever sees it can ask for `myDay` and every picture of that child | The tunnel must refuse those paths |
| `myDay`, `day` and `GET /api/picture` replies | The pictures themselves, opened | Never on the tunnel |
| `signIn` | A parent's passphrase, then every child's pictures | Never on the tunnel |
| `pair` | Hands out a token, and maybe a key | Never on the tunnel |
| Picture size, count and time | Shows when a laptop is used, and roughly how busy the screen is | Accept it |

PROVEN that the code sends these. The rest is reasoning.

**So a Cloudflare route may carry only** `/update/`, `heartbeat`, `sendMinute` and `sendGaps`, each written out by name, everything else refused. Parents away from home use a private network.

**That breaks a promise to the child.** Once a picture has been sent, the laptop deletes it. Away from home they could then see neither the sent ones (refused) nor the waiting ones (gone). Either keep a day's copy on the laptop, or seal the replies to a key the laptop made when it joined at home. The first is smaller. PROVEN from `send.ts` and `day.ts`, choice is mine.

**Routes compared**

| Route | Who can read | Cost | Catch |
|---|---|---|---|
| **Queue until home** | Nobody | £0, nothing to build | Parents see it later. Updates wait too |
| **Tailscale Funnel** | Relay cannot decrypt. The lock ends on our device [S6] | £0 on the plan `security-privacy.md` looked at | Address must end in `ts.net`. Unstated speed limit. Ports 443, 8443 and 10000 only [S6]. Breaks the "one name" decision |
| **Open one port at home** | Nobody in the middle | £0 | Shows the home connection to the world. `security-privacy.md` chose against it |
| **Cloudflare tunnel plus B** | Cloudflare sees times and sizes, and with the token could send false pictures or a false "all well" | £0 | Everything above |
| Cloudflare without decrypting (Spectrum "passthrough") | Not Cloudflare [S7] | Paid plan | **Dead end** under "no paid accounts" |
| Raw TCP through the tunnel | GUESS: not Cloudflare | £0 | **Dead end.** The client must run `cloudflared` [S8], and an extension cannot |

**My order: queue, then Funnel, then Cloudflare with B.** All routes should still list allowed paths by name.

### How B would work, if it is ever needed

- **Key delivery decides whether B is real.** If the laptop learns the public key from the server through the tunnel, the middle can swap it. Put the public key in the extension's Google policy, beside `serverUrl` in `managed-schema.json`. Chrome makes that store read-only to the extension, and only the administrator sets it [S9]. If it is missing or not valid, keep queueing. **Never fall back to sending in the clear.** Google could swap it, but Google already runs the browser.
- **Format:** the age file format, through its TypeScript library. Version 0.4.0, 20 December 2026, BSD licence, about 99 KB unpacked, five small dependencies [S10, S11]. The chosen format has other tools that can open a kept picture if Leftajar is gone.
- **Two days old and breaking.** 0.4.0 makes new keys safe against future quantum computers by default, and refuses to mix old and new key types in one file [S10]. Pin a version, wait a few weeks.
- **A sealed box does not say who sent it.** The related standard, HPKE, is plain that its basic mode proves nothing about the sender, and that replays are our problem [S12]. The same holds for a file sealed to an age public key (GUESS). So keep the token, put laptop id, minute id and time **inside** the sealed part, and check them on opening.
- **Seal the whole minute as one file,** not each picture. Each quantum-safe recipient adds about 1.5 KB of header by my arithmetic (GUESS). Per small picture that would hurt. Per minute it is nothing.
- **What stays readable.** Child, laptop, time and ids must also travel outside the sealed part, or a locked server could not delete after 7 days or show gaps. They are readable in the database today. On opening, compare them with the copies inside.
- **The help-site check.** The server re-checks every page with `mayPicture()` on arrival (`contract/src/api.ts`). Under B it can do so only while unlocked. While locked, store the sealed minute unread, then check on unlock and before anyone sees it. PROVEN that the check exists, order is mine.
- **Old laptops.** The contract allows new optional fields only. Accept both forms until every laptop reports the new version, then refuse the old one on the tunnel. No re-locking of old pictures: they are gone in 7 days.

## 5. What "parents only" (C) would cost

The review tools are the rows from search down to the record of who looked. Most survive, because they can run on the parent's device. What suffers is everything the server does unasked.

| Must still work | Under C | Verdict |
|---|---|---|
| **Child sees the same pictures** | Every minute is sealed to the child's laptop as well. That key lives in the child's Chrome profile and must be made again when a laptop is reset, losing up to a week | Possible. So it is never "only the parents" |
| **Help sites never kept** | The server cannot check. Trust the laptop, or leave the address readable, which leaks browsing | Lose the second check |
| **Reading the words (0.3)** | Moves to the laptop, or a computer at home with a key, which is the server again | See below |
| **Search** | Easy, **once the words exist** | Possible |
| **Homework strips and suggestions** | `find/` is plain code that runs anywhere (its README), so the page can do it | Possible |
| **Message list, alerts** | The server knows nothing, so it can say nothing beyond "pictures stopped" | Lose it. Fine: we send no content alerts |
| **Keep, delete, 7 days** | Work on sealed files by id | Same as now |
| **Export for a school** | Made on the parent's device | Possible, more work |
| **"Lock this away"** | The server can refuse to hand the file out. Still a promise by the app | Same as now |
| **Record of who looked** | The server sees which file was fetched, not opened | Slightly weaker |

### The page is the weak point

- Cloudflare's own engineers call this the unsolved part: a compromised site can change its script and carry off the secrets, and web pages have no app-store style check [S13, 16 October 2025].
- The browser standard meant to fix it, WAICT, is a prototype behind a setting in Firefox Nightly, and Mozilla says it is unfinished [S14, 5 May 2026]. I found no Chrome or Safari date.
- WEBCAT, a Firefox add-on with the same aim, was heading for beta on 4 May 2026 [S15]. No help on a parent's phone, as far as I can tell.
- **The laptop side is far stronger.** The extension is a signed package, and the signing key is not on the server. So sealing on the laptop is trustworthy and opening on a web page is not.
- The honest way to do C is to open pictures in a **signed extension on a parent's computer**, not on a phone. That loses the phone, which is how parents will really look. GUESS.

### Search and reading

Sizes, by arithmetic (GUESS): for one child, three hours a day, 7 days is about 1,260 pictures, or 190 MB at 150 KB each.

| Where the words are read | Time for a week | Verdict |
|---|---|---|
| Home server: 0.23 s a picture, measured on a desktop computer (`find/README.md`) | About 5 minutes | Works. Slower home hardware not measured |
| Parent's phone, in a web page: 2 to 5 s a picture is what users report (weak source) | **40 to 105 minutes,** after fetching 190 MB | **Dead end** |
| Child's laptop, same speed | 6 to 15 minutes of work a day, while they do homework. Tesseract.js needs roughly 15 MB of code and data, and its authors warn each worker uses a lot of memory [S16] | Only after a test on the slowest laptop |

- **The words are small.** `find/src/search.ts` reads through everything and puts a week at "a few megabytes". So fetch the sealed words, open them on the device and search there. No index needed.
- **Do not use "searchable encryption".** Researchers keep recovering searches and contents from what such schemes leak, including the stronger ones [S17]. It solves a problem of millions of files. We have a few megabytes.
- **Ente, a photo service that cannot see its users' photos,** does it this way: devices make the index, lock it and sync it, and a strong desktop can do the work for a weak phone [S18]. But its smart search does **not** work on its website, only in installed apps, with about 300 MB of models [S19]. That is a warning about doing it in a web page.

### Rival products

- Truple says its screenshots can be opened only by the people chosen, on all platforms, kept 15 days [S20]. ScreenKin says the same once it is switched on, with checking done on the child's device, also 15 days [S21]. Neither page explains keys, recovery or lost phones.
- They need it: their server belongs to a stranger. **Ours does not.** That is the main reason not to copy them.

## 6. Where a parent's key could live

| Home for the key | Good | Bad | Verdict |
|---|---|---|---|
| **Long passphrase in each parent's password manager** | Works on any device. A lost phone costs nothing | Typed after each server restart | **Use this, for A and B** |
| **Unreadable key kept by the browser** | Page can use it but not copy it | The standard warns that users can clear it at any time and long-lived data may need another copy [S22]. Safari wipes a site's storage after 7 days without a visit. Home Screen apps are exempt [S23]. Library supports only the older key type this way, not quantum-safe [S11]. Browsers have the older type (Chrome 133, Firefox 130, Safari 17). The newer calls are in Chrome 155 only, with a Firefox preview and nothing in Safari [S32] | Convenience copy only |
| **Passkey (the "PRF" feature)** | Fingerprint, no typing | See below | **No** |
| **Hardware key** | Strong | Costs money, one each plus a spare, awkward on phones | No |
| **Paper copy** | Survives everything digital | Can be found. Must be tested | **Yes, one, sealed, with the household papers** |

**Why not passkeys**

- They cannot do the job alone. A passkey gives a secret for locking and unlocking with the passkey present. It has no public half for a laptop to seal to [S24]. It could only guard another key.
- **It is unreliable between Apple devices.** In an Apple forum thread from April to July 2026, one synced passkey gave different answers on different devices: made on iOS 26, used on iOS 18.6, wrong. Made on an iPhone, used on a Mac, wrong. An Apple engineer said they should match. No fix is recorded there [S25]. A wrong answer means a locked picture.
- Sources disagree on support. WebKit announced it for Safari 18 [S26]. Mozilla's compatibility data lists Chrome 116 but still marks part of it missing in Safari [S27].
- An identity specialist, Tim Cappalli, asks people to stop using passkeys to lock data, because deleting a passkey then destroys the data without warning [S28, 27 February 2026].
- **Passkeys for signing in are still right.** This is only about locking.

**Recovery, for A and B:** either parent's password manager, or the paper. If all three go, we lose at most a week, plus anything kept. Kept pictures are the only real loss, so export those while a matter is open. No key splitting, no recovery service. Try the paper copy once a term with a made-up picture.

**If the parents separate,** both hold the same passphrase. Turn pictures off, as `screens-custody.md` says. A new key protects only new pictures.

## 7. Costs

| | Money | Parts touched | New risk |
|---|---|---|---|
| **A** | £0 | `seal.ts`, start-up, one unlock call, parent page notice, clean change-over, deploy secret | Locked after a power cut until somebody types. **The child's own page is locked too,** because it opens the same sealed minutes. Reading of words waits. A day's copy on the laptop would keep the child's page working |
| **B** on top | £0 | Extension `send.ts`, contract, `managed-schema.json`, policy, server arrival check, tunnel path list, child's away view | A wrong key in policy means pictures nobody can open. Must be caught on the first minute |
| **C** on top | £0 in software | Nearly all of them, plus a signed viewer to make it honest | Lost pictures, slower laptop, no server-side check |

I give no days of effort: I have no basis for them.

**A changes one habit.** Today the server restarts by itself and everything works. After A, somebody must unlock it. Pictures still arrive meanwhile. If a parent would find that worse than a stolen server, stay as we are and say so honestly. A burglar is unlikely, and would mostly want the hardware. GUESS.

## 8. When to think again

Reopen C only if one of these becomes true:

1. The server leaves the home, or anyone outside the family runs it.
2. Browsers people use on phones ship a finished check on page code (WAICT or similar).
3. A parent no longer wants server-side reading of words or suggestions.
4. A child is old enough that **they** should hold a key. A teenager who must agree before a day is opened is a better use of this idea than hiding pictures from our own server.

Reopen B the day anyone proposes Cloudflare for anything but updates.

## 9. Dead ends

- Searchable encryption, or any computing on locked data: wrong size of problem.
- Passkeys as the only key: they can lose data today.
- Cloudflare Spectrum: paid. Raw TCP through the tunnel: needs a program on the laptop.
- k3s Secret encryption as the answer to theft: key on the same disk.
- Built-in HPKE in browsers: the draft for newer browser cryptography covers ML-KEM but I saw no HPKE in it (21 December 2026, long page, partly read) [S29]. A library exists, but its page says it has not been formally audited [S30]. No reason to prefer it to age.
- Writing our own sealing for the laptop: no. Use age.
- Changing keys every week so deleted pictures can never be opened: neat, but the old key has to be erased from the same kind of disk. No real gain at home.
- Group messaging encryption (used by Secluso, an open camera project whose relay cannot see video [S31]): made for changing groups of devices. A home has no need of that.

## 10. What to measure later, and how

Made-up pictures only.

| Question | How | Good enough |
|---|---|---|
| **A: does theft really show nothing?** | Copy the data folder **and** the cluster's own store to another machine. Try to open one picture | Fails without the passphrase |
| **A: power cut** | Restart the test server, send 60 minutes from a test laptop, then unlock | All 60 there. Words read afterwards |
| **B: cost on the slowest Chromebook** | In the packed extension, no developer tools, wrap the seal of a real-sized minute (one, then eight pictures) in `performance.now()`. 100 runs, on battery. Report middle and worst, and memory from Chrome's task manager | Worst under 500 ms |
| **B: wrong, missing or malformed key in policy** | Three runs in the ChromeOS test machine | Queues, tells the parent, sends nothing readable |
| **B: what does the middle see?** | Put a logging proxy with its own trusted certificate in the test route. Search its log for a known title, address and JPEG header | None found. Token cannot open `myDay` |
| **Reading words on the laptop** (only if C returns) | tesseract.js, fast English data, one reused worker, 50 pictures while a Doc is typed in | Under 5 s each, no visible typing lag |
| **Opening a day on a parent's phone** (only if C returns) | Page opens 180 small sealed pictures, on each parent's real phone, on mobile data | Under 3 s |
| **Do browser keys survive?** (only if C returns) | Save a test key in the tab and in the Home Screen app. Do not open either for 10 days while using Safari daily | Expect the tab to lose it |

## 11. Questions for a parent

1. **Do pictures need to reach you while a laptop is away?** *Recommended: no.* They arrive when it comes home. This removes most of this document.
2. **After a power cut, would one of you type a passphrase before pictures can be opened?** *Recommended: yes.* Then a stolen server gives up no pictures, titles or addresses. Times and laptop names stay readable. Until you type it, the child cannot see their sent pictures either, so do it the same day.
3. **If the tunnel comes, is "updates only" acceptable?** *Recommended: yes.*

**Not settled**

- Whether the laptop policy carries a longer value such as a quantum-safe key without trouble. It is about 2,000 characters (GUESS). Test it.
- Which phones a parent would use. It matters for section 6.
- I could not open TechCrunch's list of spyware leaks or some Apple threads. Not used.
- The 2 to 5 seconds for reading a picture in a browser is a forum-quality figure.

## 12. Sources

All opened 22 December 2026 unless marked. Date in brackets is the page's own. "None shown" means I saw no date.

- S1 Apple, HomeKit camera security (18 February 2021): https://support.apple.com/guide/security/camera-security-sec525461d19/web
- S2 k3s, secrets encryption (none shown): https://docs.k3s.io/security/secrets-encryption
- S3 SecurityBrief, spyware leak (30 April 2026): https://securitybrief.news/story/celebrity-stalkerware-leak-exposes-private-messages-online
- S4 Cloudflare, SSL concepts (17 April 2026): https://developers.cloudflare.com/ssl/concepts/
- S5 Cloudflare terms, section 2.5.5 (new version due 15 January 2027, so re-read): https://www.cloudflare.com/terms/
- S6 Tailscale Funnel (checked by them 20 January 2026): https://tailscale.com/kb/1223/funnel
- S7 Cloudflare Spectrum options (none shown): https://developers.cloudflare.com/spectrum/reference/configuration-options/ . Paid plans only is my reading. Check "Protocols per plan".
- S8 Cloudflare Tunnel protocols (none shown): https://developers.cloudflare.com/cloudflare-one/networks/connectors/cloudflare-tunnel/routing-to-tunnel/protocols/
- S9 Chrome, extension storage (none shown): https://developer.chrome.com/docs/extensions/reference/api/storage
- S10 age for TypeScript, releases (0.4.0, 20 December 2026): https://github.com/FiloSottile/typage/releases/tag/v0.4.0 , package details: https://registry.npmjs.org/age-encryption/latest
- S11 age for TypeScript, README (none shown): https://github.com/FiloSottile/typage/blob/main/README.md
- S12 RFC 9180, HPKE, sections 9.1, 9.7, 9.8 (February 2022): https://www.rfc-editor.org/rfc/rfc9180.html
- S13 Cloudflare, trustworthy JavaScript (16 October 2025, changed 15 July 2026): https://blog.cloudflare.com/improving-the-trustworthiness-of-javascript-on-the-web/
- S14 Mozilla, same subject (5 May 2026): https://hacks.mozilla.org/2026/05/trustworthy-javascript-for-the-open-web/
- S15 SecureDrop, WEBCAT (4 May 2026): https://securedrop.org/news/webcat-update-independent-evaluation-waict-and-a-growing-team/
- S16 Tesseract.js performance notes (none shown): https://github.com/naptha/tesseract.js/blob/master/docs/performance.md
- S17 Attacks on searchable encryption (September 2023, summary page only): https://arxiv.org/abs/2309.04697 . Seen in search results, not opened: https://eprint.iacr.org/2017/046
- S18 Ente, machine learning (none shown): https://ente.com/ml/
- S19 Ente, search questions (none shown): https://ente.com/help/photos/faq/search-and-discovery
- S20 Truple (none shown, seller's claims): https://truple.io/faq
- S21 ScreenKin (none shown, seller's claims): https://screenkin.com/
- S22 W3C, Web Cryptography (none noted, partly read): https://www.w3.org/TR/WebCryptoAPI/
- S23 WebKit, tracking prevention (none shown): https://webkit.org/tracking-prevention/ , and storage policy (10 August 2023): https://webkit.org/blog/14403/updates-to-storage-policy/
- S24 Filippo Valsorda, passkeys and age (14 July 2025): https://words.filippo.io/passkey-encryption/
- S25 Apple Developer Forums, same passkey, different answers (April to July 2026, users' reports): https://developer.apple.com/forums/thread/822523
- S26 WebKit, Safari 18.0 (16 September 2024): https://webkit.org/blog/15865/webkit-features-in-safari-18-0/
- S27 Mozilla compatibility data (live file): https://raw.githubusercontent.com/mdn/browser-compat-data/main/api/CredentialsContainer.json . WebKit marks the missing part fixed in its source in November 2025: https://bugs.webkit.org/show_bug.cgi?id=259934
- S28 Tim Cappalli (27 February 2026): https://blog.timcappalli.me/p/passkeys-prf-warning/
- S29 Draft for newer browser cryptography (21 December 2026): https://wicg.github.io/webcrypto-modern-algos/
- S30 hpke-js (none shown): https://github.com/dajiaji/hpke-js
- S32 Mozilla compatibility data for browser cryptography (live file): https://raw.githubusercontent.com/mdn/browser-compat-data/main/api/SubtleCrypto.json
- S31 Secluso white paper (none shown): https://github.com/secluso/core/blob/main/WHITE_PAPER.md
