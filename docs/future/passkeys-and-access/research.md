# Parent sign-in: passkeys, two parents, a lost phone, a child who knows the passphrase

Researched 22 December 2026. Reading and searching, plus one small calculation. Nothing was built, installed, signed up for or changed.

**PROVEN** = read in our code, or run by me today. **DOCUMENTED** = the maker or standard says so. **GUESS** = my inference, or a source I could not check. Numbers in brackets are the links at the end.

## 1. The answer

1. **Do not build passkeys for 0.1.** The page is reachable only at home. A long made-up passphrase, one for each parent and filled in by the phone, covers most of what a passkey would.
2. **The likely hole is not the passphrase. It is an unlocked parent phone.** Signing in lasts 30 days, with no second check (PROVEN, `sign-in.ts`). A child who picks up that phone is a parent. No kind of sign-in fixes that by itself.
3. **A passkey does not beat a child who knows the phone's PIN.** The PIN normally stands in for the face or finger, and our server cannot tell which was used.
4. **On an iPhone, one free setting does beat it.** Set Stolen Device Protection to **Always**. Saved passwords and passkeys then need Face ID or Touch ID, and the PIN is refused [1]. The other choice relaxes in familiar places, and home is where the child is. **It protects a saved passphrase exactly as well as a passkey.**
5. **Android has no match that I could find.** Identity Check is strict away from trusted places, and home is Google's own example of one [2]. There, the answer is a PIN the child does not know.
6. **Before 0.2 lets the phone change limits, make the page lock itself after 15 minutes.** This needs no passkey: the saved passphrase and a face will do.
7. **Then add passkeys only if a trigger in section 8 happens.** They are now a finished standard, cost nothing and need about 100 lines of checking code. The hard part is adding, removing and recovering them safely.

## 2. Who gets past what

"At home" matters: the child lives where the page answers.

| The child... | Passphrase today | Passkey | Page locks after 15 minutes | Phone set as in section 3 |
|---|---|---|---|---|
| Watched a parent type the passphrase | **Gets in**, from any device at home | Stopped, **only if the passphrase no longer works** | Gets in | Helps: it is filled in, not typed |
| Guesses it | Stopped if made-up, ten tries | Stopped | No change | No change |
| Picks up an unlocked phone, page used today | **Gets in** | **Gets in** | Stopped after 15 minutes | Partly |
| Knows the phone's PIN | **Gets in** | **Gets in** | **Gets in** | iPhone set to Always: stopped. Android: only a new PIN helps |
| Has their own face or finger on the phone | **Gets in** | **Gets in** | **Gets in** | Take it off the phone |
| Uses a tablet signed in with a parent's Apple or Google account | Gets in if the passphrase is saved there | Gets in if they can unlock it | Same | Do not share the account |
| Finds a parent still signed in on the child's laptop | **Gets in** for up to 30 days | Same | Stopped after 15 minutes | Never sign in there |

These follow from the sources below and our code. Nobody has tried them on a family's own phones.

### Evidence

- **The PIN stands in.** WebKit says the check falls back to the device passcode after several failed tries [3]. DOCUMENTED, 2020; a user on a forum describes the same on iOS 17. Google says anyone who can unlock the device can use its passkey, and says not to make one on a shared device [4]. DOCUMENTED.
- **We cannot tell.** The standard says the check gives no firm identity, and that several people may enrol fingers or know one PIN [5]. DOCUMENTED, 25 August 2026.
- **Faces and children.** Apple gives less than 1 in 1,000,000 for a false match, but says it is more likely for under-13s and for siblings who look alike [6]. That is mostly a warning about a *child's* phone. For a child opening a *parent's* phone, Apple gives no figure.
- **Sleeping parents.** Face ID looks for open eyes [6]. Finger readers do not: in 2016 a six-year-old used a sleeping parent's thumb to shop [7]. One news story, not a rate.
- **How often do children learn a parent's PIN?** I found no recent UK figure. Ofcom's May 2026 report says 16% of teenagers know how to get round controls and age checks, and 6% of those questioned did so in the past year [8]. That is 13 to 17, not primary age, and not about PINs. Seen in a search summary only.
- **Passkeys can make a family intruder harder to remove.** This is the best evidence against the obvious answer. A 2025 study of 19 services found that somebody with brief access can **add a passkey of their own**, keep access unseen, or remove the owner's [9]. In a 2026 follow-up, most of 31 people could not find the intruder's passkey, remove it and sign out the other devices unaided [10]. I read the abstracts and news reports, not the full papers. It concerns abusive partners, but the method suits a child with a known passphrase.
- **The UK's NCSC agrees on the limit.** Its April 2026 paper rates passkeys as strong against phishing and guessing, but vulnerable to a stolen device with a weak PIN. It names household members as a separate kind of attacker [11].

## 3. Do now: settings, no code

**Both parents**

- A made-up passphrase each, and a name each. Four or more random words, made and kept by a password manager. Our minimum is 12 characters. NIST now says 15 when a password is the only check [12], a guideline and not a duty for us.
- Do not type it where a child can see. The page is already marked so phones can offer to fill it in (PROVEN, `parent-page.ts`).
- **Never sign in on a child's laptop**, and never add a parent's Google account there. Google's password manager carries passkeys to Chromebooks from ChromeOS 129 [13].
- Check whose face and fingers are on each parent's phone. Change any PIN a child knows.
- Do not put the Leftajar passphrase or passkey in a shared family password group. Somebody removed from a group may still have what was shared [14].

**iPhone:** Settings, Face ID & Passcode, Stolen Device Protection on, and require the extra checks **Always**. Apple says it "may be turned on by default" [1]. Press reports say iOS 26.4 turned it on for everyone in spring 2026 [15]. On by default is not the same as Always. It needs Significant Locations on. The cost: if the face or finger reader breaks, saved passwords cannot be opened with the PIN.

**Android:** turn Identity Check on if offered, for thieves. Do not count on it at home. Even with it on, Google says a PIN still works for passwords filled in by Chrome [2].

**Handing over a phone:** Guided Access on an iPhone [16] or app pinning on Android [17] keeps the child in one app. Free, and it closes the likeliest hole today.

## 4. Passkeys: what is true today

- **Finished standard.** WebAuthn Level 3 became a W3C Recommendation on 25 August 2026 [5]. DOCUMENTED.
- **Works with a home-only address.** It needs HTTPS and a real name, not a bare number. The design has both. The standard's ordinary sign-in steps have no call to an outside service. GUESS until tried: I found no maker who says "works on a private address" in so many words. Making and syncing the passkey does use Apple or Google.
- **Signing in on another computer by QR code needs the internet and Bluetooth**, because it goes through a relay. DOCUMENTED by third parties only [18]. It would also leave a 30-day sign-in on that computer.
- **They are copied between a person's own devices.** Apple encrypts them end to end and allows ten tries at recovery before destroying the copy [19]. Google uses the phone's screen lock or a separate PIN [13].
- **They can now be moved between password managers** on iPhone and Android [20]. Useful if a parent changes phone type. It is also a way to copy one from an unlocked phone. Search summary only.
- **A Home Screen icon has its own cookies.** Safari's are copied once, when the icon is made [21]. So the icon and Safari start with the *same* sign-in, and signing out in one should end both. GUESS from our code. A later sign-in is separate. Since iOS 26 every added site opens this way by default [22].
- **A worrying iPhone fault.** A report from April 2025 says that tapping a passkey button quickly and switching apps can show the prompt in the wrong web app, then stop passkeys in every Home Screen app until a restart [23]. Still marked NEW, iOS 18, unconfirmed by Apple in what I read. So: grey the button out at the first tap, allow one request at a time, and test this.
- **Safari's 7-day cookie limit should not touch us.** It covers cookies written by scripts, and servers whose number differs from the main page's [24]. Our page and server are the same machine and the server sets the cookie. GUESS: check a sign-in still works on day 8.

### The code is smaller than expected

PROVEN today: I took the standard's own worked example (section 16.2) and checked its signature using only Node's built-in tools. The good one passed. The same one with a single character added was refused. It took under 0.1 ms on a desktop computer.

- The browser can hand over the public key in a form Node reads directly [5], so no special decoder is needed if we do not ask which make of device it is. We should not ask.
- That worked example has the "person was checked" mark **off**. It is a ready-made test: our server must refuse it.

| | Our own checker | SimpleWebAuthn 14.2.1 |
|---|---|---|
| Size | About 100 lines, plus tests. GUESS | One package, ten direct dependencies |
| Licence | Ours | MIT |
| Needs | Node 22 | Node 22 or newer |
| For | Little to update. Suits "from scratch" | Many users, wider checks |
| Against | A mistake is ours alone | Much of it handles device certificates, which we do not want |

Version details from the package register [25]. `security-privacy.md` asks for a maintained library. **I would now use our own checker with the standard's examples as tests, reviewed by a second person.** If nobody will review it, use the library.

It must refuse unless all of these hold: our random challenge, used once and under five minutes old; the right kind of request; our exact address; the hash of our name; "present" and "checked" marks both on; a passkey still on our list; a good signature. Ignore the use counter: copied passkeys do not keep one reliably. GUESS, to be confirmed in tests.

### Which name to tie it to

A passkey belongs to a name. Use the **exact address**, not the shorter domain. The shorter one would survive a change of address, but any other program on that domain could then ask for the passkey, or overwrite it. The server would refuse such a sign-in, but it is a needless risk.

The cost is one new passkey on each device after a rename. The standard's way round that, "related origins", works in Chrome and Safari. Sources differ on Firefox: "still considering" in January 2026 [26], supported from version 152 by September [27]. **Not worth it for so few people.** The tunnel plan keeps the parent page private anyway, so its name need not change.

## 5. Two parents

- **Two names, equal powers.** With one shared name the record cannot say who looked. (Known: `redteam/8.md`.) No "main parent".
- **Each parent has their own passkeys.** Never share one. Two people behind one passkey look like one person.
- **The second passkey must live somewhere else.** Two devices on one Apple account hold copies of *one* passkey, so losing that account loses both. A real spare is a different password manager or a small security key.
- **If only one parent can reach the server, that is the weak point.** If that parent is away and the other is locked out, nobody else can type the recovery command. Hence "invite" in section 6.
- **Neither can quietly remove the other.** Either may sign the other's lost phone out, because signing in again undoes it. Deleting the other's *passkey* should need the server command. This is narrower than `security-privacy.md`, which lets the other parent remove it. The reason is the lock-out found in [9].
- If parents ever separate, this design does not settle who should see what. Say so, and build nothing.

## 6. A lost phone

**With copied passkeys you cannot "remove the lost phone".** The lost phone and its replacement hold the same passkey. Delete it and the new phone is locked out as well. GUESS from how syncing works, but it changes the instructions:

| What happened | Do |
|---|---|
| Phone lost, PIN not known to anyone | Sign that phone out of Leftajar. Mark it lost or erase it with Apple's or Google's tool. **Keep the passkey** |
| Phone lost, PIN may be known | The same, then delete the passkey and make a new one |
| New phone, same Apple or Google account | The passkey should come back. Nothing to do |
| New phone, new account, or no spare | The other parent makes an invitation |
| Both locked out | The person at the server types a command |
| Both locked out, and that person is away | **Wait.** Pictures still arrive, and in 0.2 the laptop keeps its last rules. Only pictures more than seven days old are lost |

Waiting is cheap, so do **not** build email recovery, text codes or secret questions. NCSC notes that attackers go for recovery [11]. A printed code in a drawer is possible, but a drawer is where a child may look.

**Today's gap:** signing out a lost phone means changing the passphrase and restarting, or editing the database. `redteam/8.md` has the small patch, `sign-out-everyone`. That is enough for 0.1.

**Invitation:** a link that works once, for 15 minutes, for one named parent. It is made after a fresh check by the other parent, or by a server command. Show both parents when it is made and when it is used.

## 7. A child who knows the passphrase

Today, in this order:

1. Change it at the server, then restart. Everyone using the old one is signed out (PROVEN: each sign-in is tied to the passphrase, `identifyParent`). Doing it in the other order leaves the child in.
2. Read `admin.mjs record` for sign-ins nobody remembers.
3. Look at the list of laptops for one nobody added.
4. Talk about it. A young child finding out a passphrase is curiosity, not a crime.

**If passkeys come, four rules stop the child keeping a way in:**

- **The passphrase stops working for a parent once their two passkeys work.** Otherwise the weak door stays open and passkeys gain nothing.
- **An open page is not enough to add a passkey.** Ask for an existing passkey there and then, or an invitation.
- **Both parents see every added or removed passkey** on the front page for 14 days: who, when, which kind of phone.
- **A reset removes everything for that parent:** passkeys, sign-ins and unused invitations. A passphrase change alone would leave an added passkey working.

**Keep the parent page off the children's laptops.** Google policy can block one exact address by putting a dot before it [28]. It is only half a fix, since any other device at home still works. **Risk:** our updates and the extension's own calls use the same address. The policy page does not say they are exempt. A mistake could stop updates or pictures. Try it on the pretend child only, and leave it out if there is any doubt.

## 8. What to build, and when

| Step | When | What | Size (GUESS) |
|---|---|---|---|
| A | Now | Section 3 settings. `sign-out-everyone` and "wrong tries written down" from `redteam/8.md` | Settings, plus a few lines |
| B | Before a phone can change limits (0.2) | **Page locks 15 minutes after the last check.** Sign-ins shown to both parents | About 80 lines, plus tests |
| C | Only on a trigger | Passkeys, invitation, list, removal, reset | About 400 lines, plus tests and a phone trial |

**Triggers for C, any one:** a child gets the passphrase; a parent keeps typing it because filling in does not work; the page is ever to be reachable from the internet; or a parent asks for it.

### Step B, precisely

- Add `checked_at` to `sessions`, set at sign-in. Existing rows get 0, so everyone is asked once.
- The server refuses every parent call and picture when `checked_at` is over 15 minutes old, with a new answer, `locked`. The sign-in itself still lasts 30 days. Only "sign out" and "unlock" work while locked.
- "Unlock" takes the passphrase, or later a passkey, for the parent already signed in. Count its wrong tries apart from sign-in, or a child could lock a parent out.
- Count from the last check, **not** the last activity. The page asks for news every minute by itself (PROVEN, `everyMinute`), so an activity clock would never run out.
- On `locked`, the page removes pictures and names from the screen, and shows one button. Add **Lock now** beside Sign out.
- Lock "give 15 minutes" too. `security-privacy.md` leaves it out, but one rule is easier to explain, and extra time is just what a child would want. If parents find it tiresome in the trial, exempt that one button.

NIST suggests re-checking after an hour idle for stronger sign-ins [29]. Our 15 minutes is a project choice from `screens-custody.md`, not a standard.

## 9. Costs

| Item | Cost |
|---|---|
| Passkeys, settings, lock, code | £0. No account, no yearly fee |
| Security key as a true spare, optional | £30 each including VAT, before postage. Two are £60. Price seen 22 December 2026 [30] |
| Running cost | Next to nothing: one check is under 0.1 ms, against about 100 ms for a passphrase, by our code's own note |

I would not buy security keys. They add a thing to lose, and waiting is an acceptable fallback here.

## 10. Dead ends

- **Asking for "face only, never PIN" from our page.** The standard says only that somebody was checked. The phone's owner has to set it.
- **Locking only the Leftajar icon on an iPhone.** iOS can lock apps, and refuses the PIN when Stolen Device Protection applies [31]. I found nothing saying a Home Screen website can be locked. Try it. Locking Safari would not cover the icon. GUESS.
- **A separate login server,** such as Pocket ID, which is passkey-only and now at version 3.3.0 [32]. A good program, but another thing to run and update, for two people. Reconsider only if a home already uses one.
- **Cloudflare Access.** The page is not going through Cloudflare. See `tunnel-privacy/research.md`.
- **Passkeys that unlock the pictures.** Support varies on iPhones, and losing the passkey would lose the pictures. See `end-to-end-pictures/research.md`.
- **Naming the password manager beside each passkey.** The public list for that is being emptied on 6 January 2027 [33]. Let the parent type a name.
- **Telling phones to forget deleted passkeys.** Safari 26 and Chrome 132 can. Harmless, but not needed: the server's list decides.
- **A second code from an app.** A child with the unlocked phone has that as well.
- **Different powers for each parent, a children's sign-in, or a visitor's sign-in.** Nobody has asked.

## 11. To test later

With made-up people and a throwaway server.

| | Do | Pass |
|---|---|---|
| 1 | Each parent's own phone: save the passphrase, sign out, then try to fill it in using the **PIN only**, at home. Repeat on iPhone with Always on | Always on: PIN refused. Write down what Android does |
| 2 | Step B on a phone: open the page, wait 16 minutes, pick it up | No picture or name can be reached, even by going back, from the app switcher or by asking the server directly |
| 3 | Step B: leave the page open and lit for 16 minutes | It locks despite asking every minute |
| 4 | Sign in from the Home Screen icon and wait 8 days | Still signed in, only locked |
| 5 | On an iPhone, try "Require Face ID" on the Leftajar icon | Write down whether it is offered |
| 6 | Passkey test page at a home-only name, phone's mobile data off and the internet unplugged | Sign-in works. Making a new one may not |
| 7 | Same page as a Home Screen icon: tap ten times fast and switch apps, 20 times | Never prompts in another app, never needs a restart |
| 8 | Checker against the standard's ES256 examples, with each check broken in turn | Every broken one refused, including "person not checked" |
| 9 | Child's play: signed in, page locked, try to add a passkey, make an invitation, or reuse an old one | All refused, and both parents see the wrong tries |
| 10 | The other parent recovers a locked-out parent, alone, from written steps | Done in five minutes without help |
| 11 | Pretend child only: block the exact address by policy | Parent page shut, **and** pictures, the child's page and an update all still work |

## 12. For a parent to decide

1. **Which phone does each parent have, and does a child know a PIN or have a finger or face on one?** This matters more than anything we could build.
2. **Will each parent set Stolen Device Protection to Always,** or change the PIN on Android? *Recommended: yes.*
3. **Is a face check every 15 minutes acceptable, even to give extra time?** *Recommended: yes, try it for two weeks.*
4. **Is waiting acceptable if both parents are locked out?** *Recommended: yes.*

## 13. Not settled

- Which phone each parent uses. All phone advice depends on it.
- Whether Identity Check can be set up with no trusted places. Google's page does not say.
- Whether the other password managers follow Stolen Device Protection. Apple's page names only its own. Check the manager's setting for falling back to the PIN.
- How passkeys behave in a Home Screen icon on iOS 27. The fault report shows them being used on iOS 18.
- Full text of both Cornell papers.

## Links

All opened 22 December 2026 unless marked. "No date" means the page shows none.

1. Apple, Stolen Device Protection, 1 December 2026: https://support.apple.com/en-gb/120340
2. Google, Identity Check, no date: https://support.google.com/android/answer/15146908 . Launch post, 23 January 2025: https://blog.google/security/android-theft-protection-identity-check-expanded-features/
3. WebKit, Face ID and Touch ID for the web, 19 October 2020: https://webkit.org/blog/11312/meet-face-id-and-touch-id-for-the-web/ . Forum, search summary: https://forums.macrumors.com/threads/is-the-change-apple-id-password-with-stolen-passcode-issue-fixed-in-ios-17.2391927/page-6
4. Google, passkeys on your account, no date: https://support.google.com/accounts/answer/13548313
5. W3C, WebAuthn Level 3, 25 August 2026 (terms in section 4, public key in 5.2.1.1, examples in 16): https://www.w3.org/TR/2026/REC-webauthn-3-20260825/ . History: https://www.w3.org/standards/history/webauthn-3/
6. Apple, Face ID, 1 October 2026: https://support.apple.com/en-gb/102381
7. Search summary: https://wsvn.com/news/us-world/6-year-old-uses-sleeping-moms-finger-to-unlock-phone-goes-on-shopping-spree/
8. Ofcom, 21 May 2026, search summary: https://www.ofcom.org.uk/media-use-and-attitudes/media-habits-children/childrens
9. USENIX Security 2025, abstract: https://www.usenix.org/conference/usenixsecurity25/presentation/daffalla . Cornell, 21 August 2025: https://news.cornell.edu/stories/2025/08/researchers-uncover-hidden-risks-passkeys-abusive-relationships
10. News report, 17 August 2026: https://www.fingerlakes1.com/2026/08/17/cornell-study-finds-passkey-interfaces-leave-users-vulnerable-to-account-abuse/ . Paper, unread: https://www.usenix.org/system/files/usenixsecurity26-daffalla.pdf
11. NCSC, 23 April 2026: https://www.ncsc.gov.uk/paper/traditional-user-and-fido2-credentials-personal-use
12. NIST SP 800-63B-4, no date on page: https://pages.nist.gov/800-63-4/sp800-63b/authenticators
13. Google, passkeys in Chrome, no date: https://support.google.com/chrome/answer/13168025
14. Apple, shared passwords and passkeys, October 2025: https://support.apple.com/en-gb/guide/personal-safety/ips3ce9f6e15/web
15. Search summary, 20 March 2026: https://9to5mac.com/2026/03/20/ios-26-4-will-activate-key-theft-prevention-feature-on-all-iphones/
16. Apple, Guided Access, 28 July 2026: https://support.apple.com/en-gb/111795
17. Google, app pinning, no date: https://support.google.com/android/answer/9455138
18. Search summary: https://www.corbado.com/blog/webauthn-passkey-qr-code
19. Apple, passkey security, 26 September 2024: https://support.apple.com/en-gb/102195
20. Search summary, July 2026: https://bitwarden.com/resources/july-2026-spotlight-your-passkeys-can-now-move-freely-heres-how/
21. WebKit, Safari 17.2, 11 December 2023: https://webkit.org/blog/14787/webkit-features-in-safari-17-2/
22. WebKit, Safari 26.0, 15 September 2025: https://webkit.org/blog/17333/webkit-features-in-safari-26-0/
23. WebKit bug 291258, last changed 15 April 2025: https://bugs.webkit.org/show_bug.cgi?id=291258
24. WebKit, tracking prevention, no date: https://webkit.org/tracking-prevention/ . The rule on numbers, merged 21 October 2022: https://github.com/WebKit/WebKit/pull/5347
25. https://registry.npmjs.org/@simplewebauthn/server/latest . Releases (14.2.1 on 15 December, 14.0.0 on 2 September): https://github.com/MasterKale/SimpleWebAuthn/releases
26. web.dev, related origins: https://web.dev/articles/webauthn-related-origin-requests
27. passkeys.dev, device support, 21 September 2026: https://passkeys.dev/device-support/
28. Google, blocking by address, no date: https://support.google.com/chrome/a/answer/9942583?hl=en . Policy text: https://chromium.googlesource.com/chromium/src/+/main/components/policy/resources/templates/policy_definitions/Miscellaneous/URLBlocklist.yaml
29. NIST, sign-in levels, no date on page: https://pages.nist.gov/800-63-4/sp800-63b/aal
30. Yubico UK shop, Security Key NFC: https://www.yubico.com/gb/store/
31. MacRumors, locking apps in iOS 18, 23 September 2024: https://www.macrumors.com/how-to/ios-18-how-to-lock-and-hide-iphone-apps/
32. Pocket ID, version 3.3.0: https://pocket-id.org/docs/introduction
33. Provider list, marked as ending: https://github.com/passkeydeveloper/passkey-authenticator-aaguids

In docs/ and the code: `topics/security-privacy.md` section 6, `topics/screens-custody.md` section 4, `swarm/redteam/8.md`, `swarm/redteam/3.md` trick 10, and in the frozen 0.1 copy `server/src/sign-in.ts`, `server/src/secrets.ts` and `parent/src/parent-page.ts`.
