# Plan: parent sign-in, a lock on the parent page, and passkeys

Written 22 December 2026 from a research note and a challenge to it. Where they disagree, the challenge wins, except where this says "my choice". Nothing was built and no phone was tried. The code is moving: find functions by name, not by line.

**PROVEN** = read in our code, not run. **DOCUMENTED** = the maker says so. **GUESS** = needs a test. The five web links were opened again for this plan on 22 December 2026. Platform claims with no link here have theirs in the research note or the challenge.

## Verdict: try first
- **0.1: build nothing.** Change phone PINs a child knows, and try each parent's phone for five minutes (step 1).
- **0.2: build a lock on the parent page** before phones can change limits, if step 1 shows it would stop anybody.
- **Passkeys: wait.** Build them only for a phone that hands over a saved passphrase without asking and cannot be set to ask, or on a trigger in step 4.
- **Never:** email or text recovery, a separate login server, app codes, security keys, a passkey for a child, or a shared passkey.

## Background
- Leftajar is a Chrome extension on a child's Chromebook. It sends a picture of the Chrome desktop each minute to a server at home. Parents look at a web page that answers only at home, where the child also lives.
- Sign-in is a name and a passphrase. It lasts 30 days with no second check. PROVEN, `identifyParent` in `server/src/sign-in.ts`. **So whoever opens a signed-in parent's phone is that parent.** In 0.2 they could also give time and open sites.
- A new passphrase and a restart sign that parent out everywhere. PROVEN.
- **Code drift.** `leftajar/` has a second cookie, `__Host-leftajar-known`, which counts wrong tries on a known phone apart from other people's, and `start()` also takes the request. The 0.2 trial copy had neither on 22 December. Build this on the merged tree.

| Who | Lock with passphrase | Lock with passkey |
|---|---|---|
| Child picks up an unlocked phone after 15 quiet minutes | Stopped **only if the phone asks before filling in** | Stopped |
| Same, within 15 minutes | Gets in | Gets in |
| Child knows the phone's PIN, or has a face or finger on it | Gets in. With only the PIN, an iPhone set to Always should stop them | The same |
| Child knows the passphrase | Gets in, from any device at home | Stopped, because it no longer works |

- iPhone: Stolen Device Protection on Always refuses the PIN for saved passwords and passkeys, even at home ([Apple](https://support.apple.com/en-gb/120340), 1 December 2026). DOCUMENTED. It does **not** close a page that is already signed in.
- Android: Chrome's code to ask for a face before filling in a password is off by default ([Chromium](https://chromium.googlesource.com/chromium/src/+/main/components/password_manager/core/browser/features/password_features.cc), no date). DOCUMENTED. A phone may still differ.
- A passkey can insist on a check, and the signed answer says one was made ([web.dev](https://web.dev/articles/webauthn-user-verification), no date). DOCUMENTED. It cannot say whether it was a face or the PIN.

## Smallest useful version: no code

### Step 1. Settings and one test (parents, about 15 minutes, now)
In this order. Always adds an hour's wait to later PIN and face changes.

1. Change any phone PIN a child knows. Remove a child's face or finger. This helps on both kinds of phone today.
2. Android: turn off Extend Unlock at home. iPhone: *then* set Stolen Device Protection to **Always**.
3. Two names and two made-up passphrases, one for each parent, so the record says who looked.
4. Never sign in on a child's laptop, or on a tablet a child uses. Sign out there if you have. A passphrase saved to an Apple account also reaches any iPad or Mac on that account, without the iPhone's protection.
5. **Fill test, on each phone, on the live page.** Save the passphrase, sign out, lock and unlock the phone, then tap to fill it in. Write down the phone, the browser, the password manager and the answers:

| Try | Write down | Means |
|---|---|---|
| Tap to fill in | Does it ask for a face, finger or PIN? | **No = fail.** A passphrase lock would not stop a child on this phone |
| Fail the face, then try the PIN | Is the PIN taken? | Yes = the PIN is the real lock. Keep it secret |
| If it failed: change the password manager's own setting, or keep this passphrase in one with its own lock, and remove the browser's copy | Does it ask now? | Yes = pass, and no passkey is needed |

6. iPhone on Always, still signed in: open the phone with the PIN and open Leftajar. Expect the pictures to show. This proves the lock is needed.

**Exact text to add.** For the list of accepted gaps: *"Whoever opens a parent's phone can see a child's pictures, and in 0.2 can change limits, until the page lock exists. Keep the PIN from a child. Do not hand over the phone with Leftajar signed in."* This also puts off the check before pictures that the design asked for. For a known passphrase or a lost phone, write the steps into the server's guide. Do not build: a sign-out-everyone command, a log of wrong tries, or sign-ins shown to parents. 

## Step 2. The lock (0.2, about 150 lines plus tests, GUESS)
**Rule:** the page locks after 15 minutes without a touch or a key, and one hour after the last sign-in whatever happens. The server decides. Signing in again is the unlock, so there is no second way in to guard.

**First:** 0.1 is finished and 0.2 is merged. Fixes S3, P9 and NP3 in the fix queue are in: NP3 stops an old reply drawing over the sign-in page. Every phone passes step 1.5, or step 3 is agreed for it.

| Where | Change |
|---|---|
| `server/src/db.ts` | A **new** migration step, never an edit: `ALTER TABLE sessions ADD COLUMN checked_at INTEGER NOT NULL DEFAULT 0`, the same for `open_until`, and `CREATE TABLE locked_gifts (child_id TEXT, day TEXT, order_id TEXT NOT NULL UNIQUE, PRIMARY KEY (child_id, day)) STRICT`. Old sign-ins are asked once |
| `server/src/settings.ts`, `family-main.ts` | `LEFTAJAR_LOCK_MINUTES`, 0 to 60, default 15. **0 turns the lock off.** Pass it through `openFamily` into `Core` |
| `server/src/sign-in.ts` | `start()` sets both times and deletes the session it replaces. `identifyParent()` returns null when `open_until` has passed. New `whoseSession(core, request)` gives the name of a locked or open one. It makes **every** check `identifyParent` makes (known, under 30 days, `proof` matches) except `open_until` |
| `contract/src/routes.ts`, `api.ts` | The calls below go in `added` in `routes.ts`, whose `route()` must also allow `anyone`. In `api.ts`, `signOut` changes from `parent` to `anyone`, so a locked phone can sign out. It uses only the cookie. PROVEN |
| `server/src/control/door.ts` (new) | `door`, `stillHere`, `lockNow`, `giveLocked`, listed in `control.ts`. **The server checks no caller for `anyone` calls**, so `door` and `giveLocked` must ask `whoseSession` themselves. With no session, `giveLocked` is `unauthorised` and `door` says `signed-out`, no children, `needsParent` false. `giveLocked` ends with `news.tell(childId)`, or the laptop hears late |
| `server/src/control/orders.ts` | Split the inside of `press()` from its transaction, so `giveLocked` can write the gift and its `locked_gifts` row together |
| `parent/src/parent-page.ts` | The locked page, a **Lock now** button, and the page's own clock |

```ts
/** All a locked phone may know. An open page may ask too. */
door: route('anyone', Nothing, z.object({
  state: z.enum(['signed-out', 'locked', 'open']), name: ShortText.nullable(), leftSeconds: Count.nullable(), // null: the lock is off
  needsParent: z.boolean(),   // an unseen flag or an unanswered ask. Never whose, or which
  children: z.array(z.object({ childId: Id, name: ShortText, canGive: z.boolean() })) })), // empty when signed out
/** Somebody touched the page. open_until = min(now + 15 minutes, checked_at + 1 hour) */
stillHere: route('parent', Nothing, z.object({ leftSeconds: Count.nullable() })),
/** open_until = now, for this session only. */
lockNow: route('parent', Nothing, Nothing),
/** 15 minutes, once for each child each day of play, whichever parent. The same id again is a success. */
giveLocked: route('anyone', z.object({ childId: Id, id: Id }), Nothing),
```

**Details that are easy to get wrong:**
- **No new error code** (my choice; the research note wanted `locked`). A locked session answers `unauthorised`. `parent-page.ts`, `control.ts` and `sender.ts` already go to `signIn()` on that. A refused picture only fails to show. PROVEN. A new code would read as "Cannot reach home" on a page left open, with the pictures still up. `signIn()` asks `door` first and draws the locked page if there is one. `not-found` from an older server means the plain form.
- **Do not count ordinary calls as use.** The page asks by itself every minute, and every 4 seconds after a press. Call `stillHere` only after a real touch or key (`event.isTrusted`), once a minute at most.
- **The page locks itself too,** in case home is out of reach. Use `Date.now()`, checked before anything is drawn on `visibilitychange` and `pageshow`: timers stop in a pocket. Locking calls the existing `stop()` and empties the page.
- Two minutes before the hour ends, say "This page locks in 2 minutes. Save what you are writing." Half-written words are then lost. The challenge wanted them kept. Mine is smaller: change it if a parent loses any.
- **The locked page shows** the parent's name, the passphrase box, "Something needs a parent. Unlock to see it" when true, one "Give 15" for each child, and Sign out. No picture, time, site or reason.
- `answerAsk` and `correct` can also hand out minutes. They are `parent` calls, so they lock by themselves. Keep it so.
- The gift's order carries the parent's name, as any gift does, so every parent sees it. A child could take this gift: 15 minutes a day is the price of a lock parents keep.
- Any public door made later (`tunnel-privacy/PLAN.md`) must refuse all four new calls.

**Order of work:** tests, server with the lock at 0, page, each parent reloads, then 15 minutes on a throwaway server with each parent's phone, then live. Update the server before the extension.

## Step 3. Passkeys, only for a phone that failed (about 250 lines plus tests, GUESS)
Settle the address first. A passkey belongs to the **exact** address, not the whole domain, so other sites under the same domain cannot ask for it. `tunnel-privacy/PLAN.md` keeps the parent page's name, so nothing should move it.

**The rule that makes it work: once a parent has a passkey, their passphrase stops working.** Otherwise the child taps the filled-in passphrase instead. There are no invitations (my choice): the way back is a command at the server.

| Where | Change |
|---|---|
| `server/src/db.ts` | New step: `passkeys (id TEXT PRIMARY KEY, parent TEXT, public_key BLOB, label TEXT, added_at INTEGER)` |
| `server/src/passkey.ts` (new) | `question(purpose)` and `check(answer, publicKey, origin, purpose)`, using `node:crypto` only. 32 random bytes, used once, five minutes, 1,000 held at most |
| `contract/src/api.ts` | `passkeyQuestion` and `passkeySignIn` (anyone), `passkeys` and `addPasskey` (parent), with handlers in `server/src/handlers.ts` |
| `server/src/sign-in.ts` | `passkeySignIn` ends in the same session code as `start()`. `start()` refuses a parent who has a passkey, with today's words and today's delay |
| `server/src/admin.ts` | `forget-passkeys <parent>`: deletes that parent's passkeys and sessions, so the passphrase works again |
| `parent/src/parent-page.ts` | "Use passkey" on the sign-in and locked pages. A short list with "Add one" |

- **Ask for:** `userVerification: 'required'`, `residentKey: 'required'`, `attestation: 'none'`, algorithm -7 only, no list of ids, so a stranger learns no names. Take the address from the request's own origin. `http.ts` builds that from `LEFTAJAR_ORIGIN`. PROVEN.
- **`check()` refuses unless** the question is ours, unused, fresh and for this purpose; the type is `webauthn.get`; the origin is exact; `crossOrigin` is not true; the hash of our name matches; "present" **and** "checked" are both on; and the P-256 signature over `authenticatorData` plus SHA-256 of `clientDataJSON` is good. Ignore the use counter: copied passkeys do not keep one reliably. GUESS.
- **Adding takes two taps:** make it, then try it. `getPublicKey()` gives a form Node reads, or null ([MDN](https://developer.mozilla.org/en-US/docs/Web/API/AuthenticatorAttestationResponse/getPublicKey), 22 June 2026). DOCUMENTED. If null, say it cannot be used. `addPasskey` carries the answer from the "try it" tap, so a passkey that does not work is never saved. It also needs the passphrase (first one) or an existing passkey **in the same call**. An open page is not enough. End that parent's other sessions. Show every parent "A passkey was added for ..." for 14 days. A child with one is hard to spot otherwise.
- A second person or agent must review `passkey.ts`. If nobody will, use SimpleWebAuthn (MIT) instead. Grey the button at the first tap. One request at a time: a 2025 report says quick taps can break passkeys in iPhone Home Screen apps until a restart ([WebKit](https://bugs.webkit.org/show_bug.cgi?id=291258), last changed 15 April 2025, unconfirmed). **Known limit:** a second device that does not share the first one's passkeys can join only by the QR code from the first, which needs the internet and Bluetooth.

**Prove first,** on a throwaway HTTPS server with a home-only name: it signs in with the internet unplugged; ten fast taps and an app switch, 20 times, never need a restart; each parent's own phone works from the browser **and** the Home Screen icon. **If a passphrase may be known, set the new one before `forget-passkeys`**, or the child is let back in. A lost phone and its replacement may hold the same copied passkey (GUESS): sign it out with a new passphrase and a restart (so `passkeySignIn` must store the same `proof` as `start()`), erase it with the maker's tool, and make a new passkey only if its PIN may be known.

## Step 4. Triggers and an optional extra
**Other triggers for step 3:** a child gets the passphrase twice; the parent page is to face the internet; or a parent asks for it. **Optional:** block the parent page on a child's laptop through `URLBlocklist`, with a leading dot. Our own calls should still pass, because the list checks page loads (GUESS). Pretend child only, with test V15 in the test plan plus "an update still arrives". Any doubt: leave it out.

## Tests that would fail today
By reading, not run. Use `npm run check`.

| File | Test |
|---|---|
| `server/test/access.test.ts` | 16 quiet minutes after sign-in, `overview`, `day` and a picture address all get 401. `overview` every minute does not keep it open. `stillHere` does, and stops at 60 minutes |
| same | Locked: `door` has no title, site, time or reason, `signOut` works, the right passphrase opens it, and the old session is gone |
| `server/test/control/door.test.ts` | Locked: `giveLocked` gives 15 once. The same id is a success with one order. A second gift from either parent is `conflict`. It works again after 04:00. `press`, `answerAsk`, `correct` and `saveRules` get 401. A child's flag makes `needsParent` true. Seen, it is false. No cookie, a laptop's token, a 31-day-old cookie, or one from before a new passphrase: `giveLocked` gets 401 and `door` says only `signed-out` |
| `server/test/control/migration.test.ts` | It now expects an old cookie to work at once. **Change that:** the old cookie is locked, one sign-in opens it, and all the data is there. With the lock at 0 the old cookie works. Do not weaken the lock to pass |
| `parent/test/control-browser.ts` | Server unreachable, clock moved 16 minutes, page shown again: no `img` and no title in the page. Also after Back. **By hand:** 16 minutes with the screen lit, and 16 in a pocket. A picture left in the app switcher is a gap to write down |
| `server/test/passkey.test.ts` (step 3) | The standard's worked example (WebAuthn level 3, section 16.2) is **refused**, because "checked" is off. A key made in the test, with "checked" on, passes. Then break each check in turn: all refused. With a passkey, the right passphrase gets 401. After `forget-passkeys` it works. `addPasskey` from an open page alone is refused |

## Parent decisions
1. **Which phone, browser and password manager does each parent use?** Does a child know a PIN, or have a face or finger on one? Everything waits on this.
2. May a locked page still give 15 minutes, once a day for each child? *Recommended: yes.* If no, leave out `giveLocked` and its table.
3. Is 15 quiet minutes right? *Recommended: try it for a week.* Count each parent's `signed-in` rows in `node admin.mjs record`. Over about five a day each (a guess, not a standard): try 30.
4. If every parent is locked out while whoever runs the server is away, is waiting all right? *Recommended: yes.* Pictures still arrive and laptops keep their rules, but those over 7 days old go.

## Running cost and privacy
- **Money:** £0. No account and no service of ours. **Work:** one small call a minute while a parent is touching the page. A passphrase check is about a tenth of a second, by our code's note. A passkey check should take far less. **Upkeep:** a few taps a day for each parent. That is the real cost. Passkeys add a second way to be locked out.
- **Privacy:** better for a child, above all from any brother or sister. Nothing new is recorded about a child. The record gains more `signed-in` rows, which say when a parent looked. Passkeys are copied between a parent's devices by Apple or Google, who then know the page's name. No face or finger reaches us.

## How to undo it
- **Lock:** set `LEFTAJAR_LOCK_MINUTES=0` and restart. **Do not go back to the old image:** an older server refuses a newer database.
- **Passkeys:** run `forget-passkeys` for each parent, then hide the button in the next version. Each parent deletes the passkey from their own phone. Leave the tables.

## When to stop
- A parent will not use the lock after two weeks at 30 minutes. Turn it off, keep the PINs secret and write the gap down.
- A child knows the PIN and it cannot be changed. No code here helps. Talk.
- Passkeys need a restart or fail from the Home Screen icon on either phone. Drop step 3 and keep that passphrase in a password manager that asks.
- The passkey work passes twice its guessed size. Stop and use the library, or drop it.
