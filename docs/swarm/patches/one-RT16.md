# RT16: a bad release on a school night

22 December 2026. Base: the frozen 0.1 tree. Patch: `one-RT16.patch`, applied inside `leftajar/` with `patch -p1`.
PROVEN: run here. READ: follows from the code, not run. DOCUMENTED: see the links in `redteam/16.md`. GUESS: neither.

**Put `tune/23.md` (T23.1) in before this patch, or with it.** Without it, a server that refuses every picture is quieter than today: the laptop now keeps them, and the parent sees only "Still to arrive" grow. T23.1 turns that into a red line after ten minutes. It is its own row in the tuning queue, so it is not in this patch.

## What was wrong, and what changed

| From `16.md` | Where | Now |
|---|---|---|
| Change 2: when the server said `bad-request`, the laptop deleted that picture for good. A bad server could empty a queue in minutes | `extension/src/send.ts` | Five lines gone. The minute goes behind the others and is tried again until it is 7 days old. New pictures still go first |
| Change 3: if a bad version never starts, the child's sign said "Pictures are on" | `extension/static/manifest.json` | "Leftajar is starting. If this stays, tell a grown-up. It is not your fault." |
| Change 3: the red line said only "Try restarting the laptop" | `parent/src/parent-page.ts` | Adds: If it goes on, see "A bad version" in INSTALL.md |
| Change 5, the card, and rows B, D and E | `INSTALL.md` | New section, "A bad version": how to make one rare, and what to do |

The notes that said a laptop drops a refused minute are put right in both READMEs, `minutes.ts` and `family.ts`. Two other cases are as before: a refused **gap** is dropped, and so is a saved minute this version cannot read.

## Not in this patch

| | Why |
|---|---|
| Change 1, old code opens a newer queue | Already in the base. It is also E4 |
| The version line, "waiting. Chrome fetches it within about 5 hours" | M2, after S2 |
| "Run `npm run prove` before every release" | T22.1 |
| Changes 4 and 8 | 0.2 only |
| **Change 7, delete a picture early** (`admin.mjs forget`) | `16.md` puts it under "before 0.2 goes to a real child". **It is in neither queue, so somebody must add it.** Until then a picture that should not have been taken stays for its 7 days |

## Proof

Run with one worker.

**Before, the four finished tests on the base code** (cut short):

```
   × keeps what the server refuses, and is not held up by it 17ms
     AssertionError: expected [ Array(1) ] to deeply equal [ …(2) ]
   × loses nothing to a bad server, even what has waited three days 8ms
     AssertionError: expected [ …(2) ] to deeply equal ArrayContaining{…}
   × builds a package that says nothing about us 250ms
     AssertionError: expected 'Pictures are on. Click to see them.' not to match /pictures are on/i
   × failing pictures lead to the page about a bad version, and INSTALL.md has one 3ms
     AssertionError: expected undefined to be 'A bad version'
      Tests  4 failed | 51 passed (55)
```

In the first, one of two refused minutes had been deleted. In the second, all five from three days ago had.

**After, every unit test in all packages, and every type check:**

```
 Test Files  14 passed (14)
      Tests  198 passed (198)
contract, extension, server, parent, release, proof: ok
```

The first test replaces one that expected the picture to be dropped. Two refused minutes stay for 20 minutes while 20 new ones pass them. Once the server is mended, all arrive. The second is T7 of `16.md` in small: five minutes from three days ago, ten minutes of refusals, then nothing lost.

The patch applies to a fresh clone and gives the same files.

**Not run:** the browser tests, the ChromeOS VM, or an undo on a real laptop. Nobody has followed the new steps in INSTALL.md.

## How sure is each step in INSTALL.md?

| Step | |
|---|---|
| Undo, restage and status do what the section says | READ, and covered by the release tests |
| Chrome can fetch the undo at once after a bad version has installed | DOCUMENTED, and seen in the VM |
| Otherwise Chrome looks about every five hours, and soon after signing in | DOCUMENTED |
| Signing out and in cures a version that cannot start | GUESS until T2 and T3. INSTALL.md lists it as unproven |
| Locking the screen is quicker | READ. GUESS on a real laptop until T5. Listed as unproven |
| The old server refuses a newer database | READ |

## Risks

- A minute that can never be taken is sent again each minute for up to 7 days, at most two a minute, then shown as lost. The laptop checks each one before sending, so this should be rare. The note about it is written once, not once a minute: PROVEN.
- The new words on the sign may show for a moment each time Chrome starts. They are true then too.
- A parent on a phone cannot open INSTALL.md from the red line. It is on the release computer, which is also the only place an undo can be made.

## May clash with

Each patch in this folder at the time was tried alone on top of this one. Only two had a piece refused:

- **one-RT20,** the red line in `parent-page.ts`. Keep its words about a full laptop, then add the "A bad version" sentence. T23.2 changes the same line. A test here fails if the sentence is lost.
- **one-RT2,** one piece of `INSTALL.md`, near "Keep the old account". Keep both. RT2 also tells parents to shut the old account in Family Link. If they have, "The child uses their old account" in this section needs "open its limit again first".

By meaning, not by line: **RT12** makes `undo` ask for the key's passphrase, and says never to use it for a stolen key. Its line in the table already says so. T23.3's "A laptop has gone quiet" can sit just before "A bad version".

**0.2** (`leftajar-next/trial`) has the same lines in `send.ts` and `manifest.json`. It needs both changes too.
