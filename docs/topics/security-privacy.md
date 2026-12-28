# Security and privacy: keeping the children's record safe at home

Date: 22 December 2026. Design only. Nothing here has run on a Chromebook, a phone or a live tunnel, and no account was touched.

Labels: **[S#]** a page I opened today (list at the end). **[ran]** I ran it, in-process. **[choice]** my judgement. **[test]** must be proved on the real kit.

## 1. The answer

1. **Hold very little.** Text record for 14 days. A picture only when a parent asks, held in memory, never on disk. This does more than any encryption.
2. **Two doors.** A small one the laptops use from anywhere. A separate one for parents that is never on the public internet.
3. **Use Tailscale for both.** Its Funnel feature gives the laptops a public address, and Tailscale says its relays cannot decrypt the traffic. [S1] With Cloudflare Tunnel, Cloudflare sits in the middle and can read it. [S5] Keep Cloudflare as the spare.
4. **Do not put a VPN on the laptops.** On a Chromebook, Tailscale is an Android app [S2], and we want Android off.
5. **Parents sign in with passkeys.** No passwords, no "forgot password" email. Recovery is a command typed at the home server.
6. **Each laptop gets its own random key** when a parent approves it. It can be cancelled in one tap.
7. **Two things never touch the server:** the key that signs the extension, and any Google admin login. With either, a hacked server becomes a hacked laptop, or a hacked family Google account.
8. **The laptop distrusts the server.** It accepts a short list of settings, within limits. No code. It never lets the server block or record a help site.
9. **UK data protection law very likely does not apply** to this at home. Laws on messages and on indecent images still do, and they are the best reasons not to collect messages or timed pictures.

**Decide first (section 11):** which Google domain the children join. It is the largest security choice here, and it is made before any code.

## 2. What we are protecting, and from whom

| Who | What they might do | Main answer |
|---|---|---|
| A child | Use a parent's unlocked phone, watch a PIN, forge "all fine", reset the laptop | Fresh passkey for big changes, a key per laptop, loud re-joining |
| A sibling | Look at the other's record | Each laptop sees only its own child |
| Someone on the internet | Scan the public door | Only two things there work without a laptop key: joining (normally shut) and the update file. Nothing for parents |
| Someone who gets into the home server | Read the record, watch, push rules or code | Short retention, no signing key, no Google login, limits checked on the laptop |
| A burglar | Take the server or a backup | Encrypted disk, encrypted backup, no pictures in either |
| A site the child visits | Put a hostile page title into the parent's screen | Titles are treated as untrusted text |
| A service in the middle | Read what passes | TLS ends at home. Seal pictures if it does not |
| Us | Collect more over time, because we can | Fixed limits, and the child's page changes before the collection does |

Not covered: a skilled attacker aimed at one family, or Google itself. The children's accounts live at Google whatever we build.

## 3. The shape

~~~
 LAPTOP, anywhere                                 PARENT PHONES, anywhere
 our extension                                    private network (Tailscale)
      | HTTPS                                           | HTTPS, passkey
      v                                                 v
 [ public address, relayed ]                      [ private address ]
      |  still encrypted                                |
 =====|============ home: no router ports opened =======|=====
      v                                                 v
   LAPTOP DOOR                                     PARENT DOOR
   join, send, collect rules,                      Today, answers, look,
   receive, update file                            rules, devices
            \                                     /
             one small program, one database, encrypted disk

 KEPT AWAY FROM ALL OF THIS
   extension signing key: password manager, plus one offline copy
   Google admin login:    parents only, by hand
~~~

One program with two listeners is enough. Splitting it further is more to look after for little gain. [choice] Neither Kubernetes nor a home automation system is needed. A single container on any always-on box will do.

## 4. Reaching home

| Route | Who can read the traffic | Works on a managed Chromebook? | Verdict |
|---|---|---|---|
| **Tailscale Funnel** | Only home. TLS ends on our own machine [S1] | It should. To the laptop it is an ordinary web address [test] | **First choice for laptops** |
| **Tailscale, private** | Only our own devices | Not needed there | **First choice for parents** |
| **Cloudflare Tunnel** | Cloudflare too: visitors connect to a certificate Cloudflare presents, and Cloudflare makes a second connection to us [S5] | It should [test] | **Spare.** Mature, own domain name. Seal pictures if used |
| **Open port 443 on the router** | Only home | It should | Works. Shows the home address and invites scanning. Last resort |
| **VPN on the laptop** | Only home | Tailscale needs Android there, with no alternative if Android is blocked [S2]. ChromeOS policy can describe a built-in WireGuard link [S3], but that needs an open port at home | No |

**What to know about Funnel** [S1]
- It is still labelled beta, with bandwidth limits you cannot change. Our traffic is small, but it must be tried. [test]
- The name must be under `ts.net`. School or café filters may refuse it. [test] The laptop keeps its last rules, so a blocked name costs us live updates, not limits.
- **Put two addresses in the laptop's managed settings,** main and spare, so that moving to Cloudflare needs no new extension.
- Certificate names are public for ever. [S4] Call the machine something dull. No child's name, no surname.
- The free plan covers 6 users and is for home use. Signing up with a custom domain starts a business trial, which can be switched to the free plan. [S6]

**Settings that matter**
- A new Tailscale network lets every device reach every other. [S7] Change that. The laptop door may start no connections to anything else, and only the parents' phones may reach the parent door.
- By default any member may switch Funnel on. [S1] Limit it to the one machine.
- Use two Tailscale nodes with different names, so the public and private doors cannot be confused.
- Device sign-ins last 180 days by default. [S8] Turn expiry off for the server, or it will vanish one morning. Phones will ask again twice a year.
- Protect the account that owns the network with a passkey. Whoever has it can add devices.

**If a parent finds the private network a nuisance,** put the parent door on a second Funnel address, with passkeys doing all the work. That is still sound. It just gives strangers a login page to look at. Home Wi-Fi is not a safe zone either: the children are on it.

## 5. Laptops: joining, keys, leaving

### Joining

1. A parent opens "Add a laptop" in their app. The door for new laptops opens for ten minutes and is otherwise shut.
2. The new laptop makes its own random 256-bit key and shows a six-figure code.
3. The parent sees the same code, picks the child and taps Approve.
4. The server stores only a hash of the key. A stolen database does not contain anything that can pose as a laptop.

One use, ten minutes, no more than three waiting. A wrong code cancels the attempt. [ran]

**This differs from one other note.** `findings/platform-apis.md` suggests putting a joining secret in managed settings. Do not. Chrome's docs say loaded policies can be checked at `chrome://policy` [S9], so assume the child can read them. It would also let a wiped laptop rejoin in silence, which `bypass.md` rightly warns about. Managed settings may carry the server addresses and a household tag. The tag filters out strangers' noise. It is not a secret and proves nothing.

**A wiped or unknown laptop** runs on built-in safe rules, shows "ask a grown-up to reconnect me", and both parents get one message a day at most.

### Using the key

- Send it in a header over HTTPS. A plain random key is enough while TLS ends at home.
- It allows five things: send my record, fetch my rules, send a requested picture, ask for more time, read my own child's page. It cannot read another child, edit history or change a rule.
- Every request has a size limit and a rate limit. Unknown addresses get an empty 404.
- **Cancel** is one tap and works at the next contact. A device proves itself with its own secret, never with an ID alone.

**Hardware-held keys: not yet.** ChromeOS offers them to policy-installed extensions, but each key may sign only once unless a further policy allows more, and the stronger "this is a genuine managed laptop" check fails unless both laptop and user are managed. [S10] Look again if the laptops are enrolled.

### On the laptop

- ChromeOS encrypts each user's files. [S11] Do not add home-made encryption with the key stored beside it. The old build did.
- Delete each entry once the server confirms it. Never keep a copy of a picture.

## 6. Parents: signing in

**Passkeys built into our own app, using a maintained library.** Not a separate login server.

| Option | For | Against |
|---|---|---|
| **Passkeys in our app** | No password to watch or guess. Works offline from any provider. A fresh check for big changes is easy | We must write recovery |
| Tailscale's identity headers | Almost free. Serve removes forged copies, and Funnel never sends them [S12] | Proves the phone, not the person. Useful as an extra, not alone |
| Cloudflare Access | Free for small teams. Service tokens for laptops are on the free plan, client certificates are not [S13] | Ties us to the option that can read traffic |
| Authelia, Authentik and similar | Good if already running | Another service to patch, bigger than our app |
| A home automation system's login | Already there, if a household has one | Ties us to it, and it should know very little |

**Rules**
- Two passkeys per parent. Require the fingerprint, face or phone PIN every time a passkey is used.
- Stay signed in for 30 days. Ask for the passkey again before: looking at a picture, changing a standing rule, adding a laptop or passkey, exporting. Not for "give 15 minutes".
- **First sign-in is made at the server:** a command prints a link that works once, for 15 minutes. Never make whoever signs in first the administrator.
- **Lost phone:** the other parent removes it. Lost both: run the command again. No email reset.
- The passkey belongs to the web address. Changing address means registering again, so settle the name before both parents enrol.
- Session cookie: host-only, HTTPS only, not readable by scripts, same-site. Check where each change request came from.

**Two household holes no library fixes**
- A phone's PIN can stand in for the fingerprint. If a child knows the PIN, they are the parent.
- Passkeys may sync to every device on the same Apple or Google account. A family tablet signed in as a parent then holds the parent's key. Check this before launch.

**Hostile text.** Page titles are written by strangers and shown on a parent's phone. Always print them as text. Block inline scripts and all outside content with a strict content security policy. Do not fetch site icons: that would tell a third party what the child visits. The server never opens a web address a laptop sends it.

**A home automation system,** if a household has one and chooses to link it, gets its own key that can do two things: read "minutes left" and add 15 minutes. No sites, titles or pictures.

## 7. Storage, encryption and deletion

### What to keep

These are the periods in `oversight.md`. I agree with them. The last two rows are additions.

| Data | Kept | Where |
|---|---|---|
| Visits, titles, searches, videos | 14 days | Database |
| Homework and play minutes per day | 90 days | Database |
| "Look now" picture | 24 hours | **Memory only** |
| "Closer look" pictures, if ever built | 7 days | Disk, sealed (below). Never backed up |
| Who looked, and when | 14 days | Database |
| Help sites | Nothing, anywhere | |
| Server error log | 7 days | No addresses, titles, bodies or keys |
| Changes to rules, laptops and passkeys | 1 year | Database. No browsing in it |

### Encryption, plainly

| Layer | Protects against | Do it? |
|---|---|---|
| HTTPS ending at home | People on the network and in the middle | Yes |
| Whole-disk encryption on the server | Theft, a discarded disk | Yes. Someone must unlock it after a power cut, or accept a weaker automatic unlock |
| Encrypted nightly backup of the database, 14 days | Loss, and theft of the backup | Yes. Key in the password manager |
| Kubernetes secrets encryption | Reading its store. Secrets are unencrypted there by default [S14] | If Kubernetes is used |
| A second database encryption, key on the same machine | Very little | No |
| **Sealing pictures on the laptop to the parents' phones** | A hacked server, and anything in the middle | **Only if pictures go to disk, or through Cloudflare** |

**Backups set the true limit.** 14 days plus a 14-day backup is 28 days. Tell the children 28. The child page's `{keep}` number must come from the real settings.

**Deleting.** Run hourly and at start-up. SQLite normally leaves deleted text in the file until it is overwritten, so turn on `secure_delete` [S15]. Its full-text search index can still leave traces, so do not build one. An SSD may keep old blocks, which is why the disk is encrypted. Show "oldest item held" on the parent page.

### Sealing, if it is needed

The laptop locks each picture with a fresh key, then locks that key separately to each parent's phone. The server stores something it cannot open.

- **Who chooses the phones?** Not the server, or a hacked one would add its own. Put the fingerprints of the allowed phone keys in the Google managed settings. The extension ignores any other. [ran]
- The child is meant to see the same picture for 24 hours, so the laptop's own key is one of the recipients.
- A lost phone loses at most a week of pictures. So no key recovery is needed, which removes the hardest part.
- **Its limit:** the server also delivers the parent web page. A hacked server could wait for a parent to open a picture and take it then. Sealing protects the past, not that moment.
- Before real use, replace my test code with a reviewed library for the standard scheme, RFC 9180.

Cost: about 0.4 KB a picture, and 0.7 ms on a desktop computer. [ran] A Chromebook will be slower. The real cost is an extra step for each new phone.

## 8. Help sites: a security rule, not a filter setting

One function on the laptop decides, before anything is stored or sent. The security requirements are:

- The built-in list ships inside the signed extension. The server can **add** to it and can never remove from it, or block anything on it. [ran]
- Match the exact site and its subdomains. `childline.org.uk.evil.example` must not pass, and a capital letter or trailing dot must not break it. [ran]
- For pictures, check **every visible window**, before and after. If anything changed, throw it away. [ran against a pretend browser; test on a real one]
- Ordinary records keep the site and path only. `oversight.md` allows two exceptions: search words and video IDs.
- A failure to send must not log the address. Error logs are the usual leak.
- Our server cannot erase what Google, Chrome, a school or the home network keeps. So say "we do not keep it", never "nobody can know".

## 9. Shipping updates to the extension

The extension can read every page the child opens. **Its signing key is the most dangerous thing in the project.**

| | Host it ourselves | Chrome Web Store, private or unlisted |
|---|---|---|
| Who can ship code | Whoever holds our key. An update must be signed with the same private key [S16] | Whoever holds the store account, unless "Verified CRX Uploads" is on, which also demands our key [S17] |
| Speed | We publish when we like | A review each time |
| Outsiders | Can download it if they find it. It holds no secrets | Private: hidden. Unlisted: anyone with the link |

**Choose self-hosting,** because the server can then *carry* updates without being able to *make* one. If the store is used, turn on Verified CRX Uploads. The Cyberhaven attack of December 2024 phished a store login and pushed a hostile update that passed review. [S18]

**Rules**
1. Sign on a parent's own computer, by hand. Never on the server, in automated builds, or anywhere an AI coding agent can reach.
2. Keep two copies of the key: password manager, and one offline. Lose it and every laptop needs a new extension ID.
3. No outside code inside the extension. Pin the versions of the build tools. All scripts ship in the package.
4. Before signing, compare permissions with the last release. A new permission needs a reason.
5. Ask for few: tabs, storage, alarms, the block-rule engine, and access to sites. Leave out cookies, debugger, downloads and history. `oversight.md` wants history, to remove help pages from Chrome's own list. That is a fair trade if it is proved to work.
6. In Google policy use `force_installed`, our update address, `override_update_url`, and raise `minimum_version_required` after a security fix. [S19] Whether that minimum also holds for a forced extension is a [test].
7. **An always-busy extension may never update.** Chrome waits until it is idle, or the browser restarts. [S20] An open live connection could hold off a fix for days. Listen for "update ready", then reload at a quiet moment.
8. Show each laptop's version on the parent page.

If the key leaks: publish under a new ID, change the policy, remove the old ID. Chrome uninstalls a forced extension when it leaves the list. [S21]

## 10. If something is broken into

| What falls | They get | They do not get | First move |
|---|---|---|---|
| **Home server** | The record as it happens, plus 14 days back (28 with a readable backup), 90 days of minutes, pictures from the last 24 hours. Can change rules, grant time, ask for a look, and tamper with the parent page | Code on the laptops, the children's Google accounts, passwords, help visits, sealed pictures from before | Unplug it. Laptops keep their last rules. Rebuild from clean media, rejoin laptops, new passkeys |
| **Extension signing key alone** | The ability to sign a fake | A way to deliver it, without the server or Google policy too | New ID, as above |
| **Server and signing key** | **Everything the children do in Chrome**, including signed-in accounts | Other programs | Remove the extension in Google policy, then change the children's passwords |
| **Google super admin** | **Everything**: any extension on any laptop, every account in that domain | | Google recovery. This is why it gets the strongest login |
| **A parent's phone, unlocked** | The text record, small time grants | Pictures, standing rules and new devices, without the PIN or face | Other parent removes it |
| **One laptop** | That child's own page and local queue | The other child, the parent side | Cancel its key |
| **Tailscale account** | Can add devices to the private network | The record itself, because the parent door still asks for a passkey | Remove devices, change login |
| **A backup** | Nothing useful without its key | Pictures | Change the key |

**Limits the laptop enforces, even against our own server**
- Only known fields. An unknown field, script, wildcard or old version is refused. [ran]
- No more than 240 minutes of play in any setting. [ran]
- Permission to look lasts five minutes at most, then must be asked for again. [ran] Pictures no closer than 30 seconds apart, as in `oversight.md`. [not yet written]
- **The banner and the toolbar eye are drawn by the laptop.** The server cannot ask for a silent look. The fairness rule and the security rule are the same rule. [not yet written]
- A floor in Google policy (adult sites, no Incognito, SafeSearch) that our server has no power to change.

A hijacked server *could* still unblock ordinary sites or call everything homework. The floor remains.

**On the home server:** its own namespace or container, not root, no access to any other service's secrets, and no outgoing connections except to phone notification services. On Kubernetes a network rule does this only if the network plugin supports it. [S22] Turn on automatic security updates, and check a restore once a term.

## 11. Google accounts: the biggest single risk

**Keep every Google credential off our server.** The tempting ones are the Policy API ("change settings from our app") and the device list ("was the laptop busy while we heard nothing?"). A service account can be given a limited admin role directly, or "domain-wide delegation" to act on users' behalf. [S23] Never the second. If the device check ever proves necessary, use a read-only custom role on the children's unit alone. [test] Version one does without.

**Which domain?** For the parents to choose. It is a real choice only if a family already has a Google domain.

| | A domain the family already uses | A separate free one, on a spare domain name |
|---|---|---|
| If our side goes wrong | Children and adults share one administrator and one set of sharing defaults | The damage stops at the children |
| Documents | Google's table gives Cloud Identity Free users no storage of their own, but says they can use the domain's Workspace pool [S24] | None unless paid for. **Probably rules it out for homework** |
| Law | If the domain is used for business, the "purely household" position is less tidy | Cleaner |

**Where a family already has a domain and wants one place for documents,** it can use it, with a separate "Children" unit. Then:
- A separate super admin account, not the daily one, with a security key. Google advises both, and more than one super admin. [S25]
- Sharing defaults: a link open to "anyone in the organisation" would now include the children. Check for old ones.
- Children cannot approve outside apps, or change their recovery details. [choice]
- Turn off extra Google services, as `findings/platform-enrolment.md` lists.

Whatever the domain, keep our record on the home server, never in work or business systems.

## 12. UK law for one household

A reading of the sources by a non-lawyer. Not legal advice.

| Law | What it says | What we do |
|---|---|---|
| **UK GDPR** | Does not apply to an individual's processing "in the course of a purely personal or household activity". [S26] The ICO adds: with no professional or commercial connection. [S27] | Probably outside it. Stay there: family only, no other families, nothing in work systems, share nothing |
| **Its edge** | For home CCTV, the ICO says the law does apply once a camera records beyond your boundary. [S28] A screen is not a camera, but a video call shows other people's children in their own homes | No pictures of calls, messages, mail or school platforms |
| **Investigatory Powers Act 2016** | Interception includes making a message's *content* available while it is sent or stored in the system. [S29] Someone with the right to control a private system escapes the *offence* [S30], but the sender or recipient may still be able to sue. [S31] Consent under section 44 needs both sides. [S32] Whether a family laptop fits, above all away from home, is unclear to me | Record addresses and time. Never typing, page text, mail or chat |
| **Computer Misuse Act 1990** | Covers knowingly unauthorised access. [S33] | It is our laptop and our managed account. Never collect a child's passwords or cookies, or use them elsewhere |
| **Protection of Children Act 1978** | An offence to take, make, show or distribute an indecent photo of a child. [S34] Prosecutors note "making" is read widely and can include storing an image or opening an attachment. [S35] | No timed pictures. Short life, no backups, no forwarding, no AI service |
| **Children's code (ICO)** | For online services: tell the child, with an obvious sign while watching is on. [S36] | Not binding here as I read it. Follow it anyway |

**If an indecent picture of a child turns up,** in our system or on the laptop: do not copy, print, forward or go looking further. Government guidance for schools tells staff never to do those things, that it is illegal, and to ask the local police if it has already happened. [S37] Ask the police before wiping anything. [choice] The child is not in trouble. Under-18s can use Report Remove, from Childline and the Internet Watch Foundation, to get an image of themselves taken down. [S38]

**If any other family ever uses this,** section 12 no longer holds. Start again.

**As they grow,** the case for watching weakens. Review each birthday, and write down what was loosened.

## 13. What to build, in order

**Before the first child uses it**
1. Tailscale with both doors, access rules tightened, a dull name.
2. Joining by code, a key per laptop, cancel button.
3. Passkeys for both parents, with the server command for recovery.
4. The record function with the help rule, and the deletion job.
5. Signing key made, stored twice, used by hand. Update tested once.
6. Encrypted disk and backup. One restore tried.

**Only with "Look now":** pictures in memory, laptop-drawn banner, before-and-after window check.

**Only with "Closer look", or a move to Cloudflare:** sealing.

**Not building:** login server, roles, single sign-on, key escrow, hardware attestation, certificate pinning, a second database encryption, audit dashboards, a compliance pack.

## 14. Tests

### Run today

A small model of the logic was run with `node --test`. 8 tests pass on Node 26. They cover help-site matching, the double check around a picture, joining, refusal of hostile settings, and sealing.

They ran in Node, using standard web functions that browsers also provide. They prove the logic. They say nothing about Chrome, a network or a phone.

### On the real kit

| # | Try | Pass |
|---|---|---|
| 1 | Laptop on home Wi-Fi, a phone hotspot, and a café or school network | Reaches the laptop door on the first two. Note the third |
| 2 | Open the parent address from a phone outside the private network, and from the laptop | No answer |
| 3 | Scan the public address for other pages | Empty 404 everywhere |
| 4 | Join a laptop. Repeat with the window shut and with a wrong code | Works once, then refused |
| 5 | Cancel the laptop while it is in use | Next contact refused, last rules still hold |
| 6 | Visit help sites in one and two windows, on and off line. Search the database, logs, memory and backups for the name | Nothing |
| 7 | Set a page title to HTML with a script in it, and view it as a parent | Shown as plain text |
| 8 | Publish an update signed with the **wrong** key, then with the right one | First refused, second installed within a day without a restart |
| 9 | Offer an **older** signed version | Refused |
| 10 | Move the clock 15 days on. Search the disk and backups | Record gone, except from backups inside their 14 days |
| 11 | Restart the server after a power cut, with nobody at home | You know what happens, and accept it |
| 12 | Each parent uses it for a week, in and out of the house | Never had to think about the VPN |

## 15. Not settled

- Funnel on real networks: beta label, limits, and whether filters block it.
- Self-hosted, policy-installed extensions on ChromeOS. Chrome's public hosting page covers Linux only [S16]; the case for ChromeOS rests on source code read in `findings/platform-enrolment.md`.
- Storage for Cloud Identity Free users inside a Workspace domain. The table says yes. Try it with one account.
- What phones parents use, and whether they will keep a VPN on.
- How the Investigatory Powers Act treats a parent's monitoring of a family laptop. I found no guidance aimed at families.
- Several Google Help pages refused automated reading today. I did not get round that. Policy details come from Chromium's own files instead.

## Sources

All opened 22 December 2026. Policy files are under https://raw.githubusercontent.com/chromium/chromium/main/components/policy/resources/templates/policy_definitions/

- S1 Funnel: https://tailscale.com/kb/1223/funnel (last validated 20 January 2026)
- S2 Tailscale on Chromebook: https://tailscale.com/kb/1267/install-chromebook
- S3 ChromeOS network policy format, WireGuard: https://raw.githubusercontent.com/chromium/chromium/main/components/onc/docs/onc_spec.md
- S4 Certificate names are public: https://tailscale.com/kb/1153/enabling-https
- S5 Cloudflare edge certificates and origin pull: https://developers.cloudflare.com/ssl/edge-certificates/ and https://developers.cloudflare.com/ssl/concepts/ . "Can read it" is my inference from where the certificate sits
- S6 Tailscale plans: https://tailscale.com/pricing
- S7 Default access rules: https://tailscale.com/kb/1018/acls
- S8 Key expiry: https://tailscale.com/kb/1028/key-expiry
- S9 Managed settings: https://developer.chrome.com/docs/extensions/reference/manifest/storage
- S10 Hardware keys: https://developer.chrome.com/docs/extensions/reference/api/enterprise/platformKeys
- S11 ChromeOS user data encryption: https://www.chromium.org/chromium-os/chromiumos-design-docs/protecting-cached-user-data/
- S12 Identity headers: https://tailscale.com/kb/1312/serve
- S13 Cloudflare Access plans: https://www.cloudflare.com/plans/zero-trust-services/ ; client certificates not on the free plan, service tokens suggested instead: https://developers.cloudflare.com/cloudflare-one/access-controls/service-credentials/mutual-tls-authentication/
- S14 https://kubernetes.io/docs/concepts/configuration/secret/
- S15 https://www.sqlite.org/pragma.html (secure_delete, including its limits)
- S16 Self-hosting and updates: https://developer.chrome.com/docs/extensions/how-to/distribute/host-on-linux
- S17 Verified CRX Uploads: https://developer.chrome.com/docs/webstore/update
- S18 Cyberhaven, quoting the company: https://securityaffairs.com/172491/hacking/chrome-browser-extensions-compromise.html
- S19 Extensions/ExtensionSettings.yaml
- S20 Update timing: https://developer.chrome.com/docs/extensions/develop/concepts/extensions-update-lifecycle
- S21 Extensions/ExtensionInstallForcelist.yaml
- S22 https://kubernetes.io/docs/concepts/services-networking/network-policies/
- S23 https://developers.google.com/workspace/guides/create-credentials ; limiting a role to one unit: https://knowledge.workspace.google.com/admin/users/assign-specific-admin-roles
- S24 https://docs.cloud.google.com/identity/docs/editions
- S25 https://knowledge.workspace.google.com/admin/users/security-best-practices-for-administrator-accounts
- S26 UK GDPR, Article 2: https://www.legislation.gov.uk/eur/2016/679/article/2
- S27 https://ico.org.uk/for-organisations/uk-gdpr-guidance-and-resources/exemptions/a-guide-to-the-data-protection-exemptions/
- S28 https://ico.org.uk/for-the-public/home-cctv-systems/ (marked as under review)
- S29 https://www.legislation.gov.uk/ukpga/2016/25/section/4
- S30 https://www.legislation.gov.uk/ukpga/2016/25/section/3
- S31 https://www.legislation.gov.uk/ukpga/2016/25/section/8
- S32 https://www.legislation.gov.uk/ukpga/2016/25/section/44
- S33 https://www.legislation.gov.uk/ukpga/1990/18/section/1
- S34 https://www.legislation.gov.uk/ukpga/1978/37/section/1
- S35 https://www.cps.gov.uk/prosecution-guidance/indecent-and-prohibited-images-children
- S36 https://ico.org.uk/for-organisations/uk-gdpr-guidance-and-resources/childrens-information/childrens-code-guidance-and-resources/age-appropriate-design-a-code-of-practice-for-online-services/11-parental-controls/
- S37 https://www.gov.uk/government/publications/sharing-nudes-and-semi-nudes-advice-for-education-settings-working-with-children-and-young-people/sharing-nudes-and-semi-nudes-advice-for-education-settings-working-with-children-and-young-people
- S38 https://www.iwf.org.uk/our-technology/report-remove/

**Read, not repeated:** findings on enrolment, platform APIs, OSM, the old pipeline and why the old build failed; designs for oversight, bypasses, parent, child, homework and AI. Statements about the earlier project come from those findings, not from my own reading of the code.
