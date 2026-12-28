# T14.1. The "If something worries you" panel, and the untrue messages

**Built (what was left).** Patch: `late-T14_1.patch`. In a clone of the late base: `patch -p1 < late-T14_1.patch`, or `git apply`. **It does not go onto `leftajar/` as it stands** (tried without writing: six of the seven files are refused in part). Seven files. No contract, server or database change. 23 December 2026.

## Already in the base

| Part of the row (`tune/14.md` section 4) | State |
|---|---|
| A failed sign out hides the pictures (P9) | Built (`one-P9.md`), with its own checks |
| An opened panel stays open (P8, `open` half) | Built (`one-P8.md`), `parent/src/html.ts` |
| "on its way" becomes "not the newest" | Built |
| "Picture lost" | Already reworded truthfully. Left alone |
| "Outside Chrome", "video calls" in "Not pictured" | Newer than 14.md. Kept |

**Do not apply the patch in `tune/14.md`.**

## What was wrong, and the change

- The page could show a parent something bad and then said nothing about what to do. New closed panel under "What the gaps mean", words as in 14.md. It prints the family's own number of days.
- "No word" named neither a shut lid, a signed-out laptop nor our server being off. It now also says "not on the home Wi-Fi", which covers both being away and the Wi-Fi dropping at home. 14.md says only "away from home", and INSTALL.md has a parent turn the Wi-Fi off at home and see "No word".
- "Not pictured" left out a page still opening.
- "Cannot reach home" did not say the page works only at home (INSTALL.md says so).
- Sign in: "Wait a few minutes", but home counts over ten. Now "Too many tries. Wait ten minutes, then try again." (14.md says "wrong tries"; the same code also covers a full sign-in queue, so "wrong" is dropped.)
- "Whole screen" is now "All together": only Chrome windows are pictured.
- Joining, the thing the queue asked to check: **the server no longer limits wrong joining codes** (`pair()` in `server/src/laptops.ts`, PROVEN by reading; nothing else answers `too-many` to joining). So the "Too many wrong codes" line could never show from our server. Removed, not reworded.
- Joining when a web page answers in place of our server (a mistyped address, say) showed the parser's own words. Now "Something answered, but it does not look like our server."

## Checked by a second agent, 23 December

Changed in the patch:

- "No word", as above. The first version dropped a true cause, the internet being off at home.
- The panel's "stays open" check waited only for home's answer, not for the page to be drawn again, so it could have looked too soon. It now waits for a new picture to be drawn.
- One test comment and its sample page.

Tried and found right: nothing answers `too-many` to joining, and no late patch adds a limit there. A page still opening is missed (`settled` in `extension/src/page.ts`). Ten minutes is the server's own window.

## Proof (PROVEN on a desktop computer)

New tests on old code:

```
× says so plainly when a web page answers in place of our server
× a gap does not name fewer causes than there are
      Tests  2 failed | 105 passed (107)

FAIL  too many tries says how long to wait
FAIL  two windows sit where they were                (0 !== 1, no "All together")
FAIL  what to do if something worries them, and it stays open: phone
FAIL  what to do if something worries them, and it stays open: small phone and very big text
FAIL  home is out of reach from the start
5 FAILED (68 ok)
```

The patch in, but the line in `html.ts` that keeps a panel open broken on purpose: 4 fail with "it shut by itself", both new panel checks among them.

The patch on a fresh clone:

```
npm run typecheck                                       all 11 settings files ok
npx vitest run extension/test/worker.test.ts parent/test/pages.test.ts   107 passed
node parent/test/browser.ts                             73 ok, All passed
```

The first builder ran the whole suite (397 passed) on their version. It was not run again after the small changes above. Both panel screenshots, phone and small phone with very big text, were looked at: nothing cut off.

Not run: `with-server.ts`, `prove.ts`, the extension browser check. Not tried on a real phone. The parents' six questions (14.md section 8) are still to do.

## Risks

- **"Keep this" and "Lock this away" make two rows of the panel out of date.** `late-KEEP.patch` builds both, so change the rows when the two are joined. The words are below.
- 101 and 0808 800 5000 are from 14.md (GOV.UK for the police numbers). A parent should check both by hand before release. I opened no web page.
- The panel shows only once a day of pictures has been read, as the gaps panel does.
- The gap words are also what the child reads.

## Joining with the other late patches

Each tried alone with this one, applying only, no tests run together. T10_1, T12_2, T13_1, T20_3, TODAY and TS4 go on first with no refusal. Two need one line by hand:

**ZOOM**, `words.ts`. Take both changes:

> Some pages are never pictured, such as new tabs, sign-in pages, banks, Meet and Teams calls and help sites. A page still opening is missed too. Nobody is told which it was.

**KEEP**, `parent-page.ts`, in `home()`. KEEP changes the line above. Keep its line, and end the next one with `${drawKey()}${worried(shown.keptDays)}`. Then change two rows of `worried` (words not yet tried on a page or with a parent):

> **If it may show anyone under 18 undressed.** Press "Lock this away" on it. Do not save it, copy it or send it to anybody, not even the other parent. Ring the police on 101 the same day.

> **If you may need it later.** It is deleted here 7 days after it was taken. Press "Keep this" on it before then. Your child and the other parent will see that you did. If the worry is about someone at home, do not press it: ring the NSPCC. Do not reply on the page or delete anything there.

Keep `${count(keptDays, 'day')}` for the "7 days". The panel's check still matches these words.
