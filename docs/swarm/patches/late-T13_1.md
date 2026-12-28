# T13.1. The list read aloud to a child

**Built, then checked and mended by a second agent.** Patch: `late-T13_1.patch`, against `factory/late/base`. In `leftajar/`: `patch -p1 < late-T13_1.patch`. Two files: `parent/src/words.ts` and a new `parent/test/notice.test.ts`.

**ZOOM and KEEP change the same list. Read "Joining with ZOOM and KEEP" first.**

## What was wrong

The list had no length limit, and four sentences were over 12 words. It was not already built.

## The change

- 146 words for 7 days, and for a number not known. Longest sentence 12. Limit 160.
- New: pictures go on when our sign is hidden; neither camera nor microphone is turned on; how to open the pictures; grown-ups might not look at them all.
- Gone: "It does not look at you" (a page can show the child's own camera), "Pictures miss a lot", "all that is on the page".
- The fault message is `13.md`'s kinder one. It still starts "This page has gone wrong".
- The test counts `notice()` only. The child's page adds one more line ("A gap does not mean you did anything wrong."), not read on the setup page.

## What the second check found, and mended

| First version said | Fault |
|---|---|
| "It takes none while a password box is showing" | **Untrue, PROVEN by reading `minute.ts`.** Each window is judged alone, so another window beside it is still pictured. Now "It leaves out ... password pages" |
| "We keep each page's name and address too" | Read as every page. Nothing is kept of a page left out. Now "The page's name and address are kept too", about the pictures |
| "If a page shows your face, the picture does too" | Untrue for Meet, Teams and Zoom. Now "can too" |
| "Your grown-ups do not look at them all" | True only if the parents say so (A9). Now "might not", true either way |
| Notes: only ZOOM touches the list | KEEP adds a 23 word line. With it, the joined list in the first notes comes to 181 |

`13.md` 3 has the first, second and fourth faults too: do not copy its list.

## Proof (PROVEN on a desktop computer, on a fresh clone with the patch applied)

| Words in `notice()` | `notice.test.ts` |
|---|---|
| Old list | Fails: the four long sentences |
| New list with one 14 word sentence, total under 160 | Fails on that sentence |
| New list padded to 161, none over 12 | Fails: "expected 161 to be less than or equal to 160" |
| New list | Passes |

With the new list: `notice`, `pages` and `extension/test/setup` tests 40 passed; `npm run typecheck` ok for every package; `node parent/test/browser.ts` "All passed".

Read in the code: the extension asks for no camera, microphone or screen permission and never calls for them; clicking the sign opens the pictures once joined.

Not run: `extension/scripts/browser.ts` (it looks for "kept for 7 days", still there), `parent/test/with-server.ts`, a Chromebook, a child.

## Joining with ZOOM and KEEP

Apply `late-ZOOM.patch` then `late-KEEP.patch`: both went on cleanly together. Then add `notice.test.ts` and the `pageBroke` line by hand, and put this list in place of theirs:

```ts
export const notice = (keptDays: number | null): string[] => [
  'Once a minute, this laptop takes a picture of your Chrome windows. It does this while you use it, homework too. It does this even when our sign is hidden.',
  'The pictures show what you type, and what your friends type. The page\'s name and address are kept too.',
  'It never turns on the camera or the microphone. Zoom calls are in the pictures too. They show everyone, and you if your camera is on.',
  'Your grown-ups can see the pictures. So can you. Click the Leftajar sign.',
  'It leaves out banks, password pages, and help pages like Childline. Nobody is told which page was left out.',
  'It leaves out a search for a help service by name. Other searches are pictured.',
  'Your grown-ups might not look at them all. If something is wrong or upsets you, tell a grown-up.',
  keptDays === null ? 'The pictures are kept for a while.' : `The pictures are kept for ${count(keptDays, 'day')}.`,
  'A grown-up can keep some for longer. You can see why.',
];
```

158 words for both cases, longest 12. Tried on a throwaway clone with both patches: with their own words the new test fails (five long sentences); with this list `notice` and `pages` tests, 41 passed.

- ZOOM without KEEP: leave out the last line, and put back "Then they go." and "and then go". Do not put back "all of them" once "Lock this away" is in: the child cannot see a locked picture.
- KEEP's line is shorter than the one its notes ask a parent to confirm (its item 13).
- Two words are left. A new line must push an old one out.
- `late-T14_1.patch` still goes on after this one (dry run). `late-T12_2.patch` does not touch `notice()`.

## Risks

- Whether a child understands it is unknown until the questions in `13.md` 6 (M7.1) are asked.
- "Password pages" rests on our finding the box.
- 0.3's limit in `13.md` is 260, and this test says 160.
