# Job 22: what to delete

23 December 2026. Code read and cut in a scratch copy of `leftajar-next/trial` (0.2 and 0.3). Marks: **PROVEN** = run, or a line or search anyone can repeat. **DOCUMENTED** = a page or project file. **GUESS** = reasoning.

## The answer

0.2 has not had a release, so nothing below is in front of a child, and deleting it now is free. **Cut five things, and nothing from 0.1.**

| | Delete | The child gets | The parents lose |
|---|---|---|---|
| D1 | The copier that reads comments out of the child's open Google Doc | Nothing of ours copies the words in their document. The laptop stores no names or comments as text | Names beside listed lines. 10 of 98 invented messages drop off the list, and 7 more junk lines appear |
| D2 | "Ask for more time" and "Ask for a site" | No button that waits for an answer that may never come | A written question on their page |
| D3 | "School / Own interest / Not sure", "Give N back" and "take minutes" | No verdict written under their own picture strip | Exact give-back sums |
| D4 | The word list, word marks, and homework guesses | No "bad words" list matched against them. No guess that they were playing | Highlighting of blunt insults |
| D5 | The flag code that no screen can reach | Nothing changes | A half-built "Someone was horrible" button |

**Keep:** a picture a minute, self-updating, the day strips, My pictures, "For school" and "Just finding out" (and `decide()`, untouched), Give, Stop fun, Fun until, Open a site, warnings, help sites, and for 0.3 the server reading pictures, one message list and search.

Done in the copy: the shipping TypeScript of six packages went from **10,836 to 9,390 lines, 1,446 fewer (13%)** (PROVEN: `wc -l` over `*/src` of contract, rules, find, extension, server, parent). Release, proof and tests are not counted.

**How far this is proven**

- Before cutting, the tree was green: types and 574 tests.
- After cutting, the shipping code of contract, rules, find, extension, server, parent and release **type-checks clean** (PROVEN).
- Four test files for things we keep (the 0.1 picture loop, server pictures, shutting, counting): **65 of 66 pass**. The one failure expects the deleted "Ask" button on the cover (`shutting.test.ts:19`).
- **Not done:** the other test files were not run. Many still name deleted things and do not type-check, as do `proof/` and some scripts. No browser or Chromebook run.

## D1. Delete the comment copier

**Now** (PROVEN, read): after each picture of a Google Doc, Sheet or Slides, `extension/src/minute.ts:103` runs `find/src/in-docs.ts` inside the page and keeps names and comments. Its own header says it was "NOT TRIED on a real signed-in Doc with real comments" and relies on class names Google can change.

**After:** the laptop takes pictures only. The server reads the words in them, as it already does, and lists lines found under a time.

**Evidence** (PROVEN, run for this note with `findInDay` over the 98 invented messages in `find/test`; "copier deleted" is `words: null` on every sight)

| | Listed | Missed, warned | Missed, silent | Listed but not a message |
|---|---|---|---|---|
| As built: copy and read | 76 | 5 | 17 | 4 |
| Copier deleted, pictures read | 66 | 15 | 17 | 11 |
| Copier kept, pictures not read | 42 | 26 | 30 | 0 |

- Reading pictures does most of the work, and works on any site. The copier works only on Docs, Sheets and Slides (`find/src/day.ts:62`).
- The price is 10 messages and 7 more lines of junk. These are invented pages, not real Google ones.
- knowledge/18 has the same 66, 15, 17 from another agent.

**Gone:** `copy.ts`, `in-docs.ts`, the `sendPageWords` route, the laptop's words queue, the server's intake. The finder still has branches for copied words that can now go (not done).

**Given up, said plainly**
- A listed line says "nobody knows who wrote it". The name is in the picture, one tap on "See it".
- "Later it was not showing" and "a name not seen before" go.
- Word marks only ever looked at copied messages (`marks.ts:12-13`), so they go too (D4).
- **One thing must change with it** (PROVEN by reading, not yet done). With no copied words, `find/src/messages.ts:30` counts every Docs, Sheets, Slides, Classroom, Chat and Gmail picture as "not read". The parents would be told to look at all of their homework, and the warning would mean nothing. Keep "not read" for pictures the server failed to read, and print one fixed line on the list: "Some messages will not be listed. Look at the pictures." Then most of the 15 "warned" above are warned only by that line, not picture by picture.
- If a real Google page defeats the picture reader, there is no second route. Neither route has met a real page. Test: two made-up accounts, one Doc, five comments, count lines listed.

## D2. Delete the ask buttons

**Now:** the child picks minutes or a site, writes why, and waits.

**Evidence**
- Nothing rings a parent. No notification or push code in `parent/src` or `server/src` (PROVEN by search).
- The parent page is on the home network only, with no tunnel (DOCUMENTED, a project decision). So an ask reaches a parent who is at home and happens to open the page. GUESS that no other way in exists.
- The child's page then says: "Your grown-ups have it. No answer yet? Go and ask them." (PROVEN, `parent/src/child-now.ts:181`). The button is a detour to the thing it tells them to do.

**After:** covers and My time say "Go and ask a grown-up". The parent presses Give or Open a site, which already exist. A site set to "ask first" still shuts and still needs a parent's yes.

**Given up:** a child who finds asking aloud hard has no written way. A parent in another room with the page open would have seen the ask. The parent now types the site's address. No record of what was asked for. Once a tunnel exists (planned for later), an ask could reach a parent at work, and this is worth a second look.

## D3. Delete verdicts and minute corrections

**Now:** a parent taps a strip, picks School, Own interest or Not sure, may give minutes back or take them, and the child reads "Mum said own interest".

**Evidence** (PROVEN, read)
- Of the three answers only "school" changes any total: `server/src/control/used.ts:20` stops counting free-button minutes said to be school. "Own interest" and "Not sure" move nothing.
- Taking minutes is off by default (`parent/src/saving.ts:42`, `mayTakeMinutes: false`). So out of the box two of the three answers only put a label on the strip.
- "School" moves no fun minutes (`answers.ts:18`). Giving those back is a second choice and a second record.
- Give already adds 1 to 240 minutes for today (`orders.ts:39`). A give-back for a past day never lands on that day either: it goes to today or the next day with play (`rules/src/correct.ts`).

**After:** the strip shows the pictures, the child's words and what was counted. The parent presses **Give**. No "What was it?" for parents. The child's own "What was it?" stays.

**Given up:** the refund of free-button minutes (the 30 a day); giving for tomorrow when fun has already closed; the server's cap "no more than was used"; a written "this was school". "Put this site on the homework list" was inside that sheet: it is now one step away, under Sites. If the context design needs parents' verdicts as evidence, add one "school" tick then.

## D4. Delete the word list, marks and guesses

**Evidence**
- On unkind pages in ordinary words the list marked **0 of 12**; it wrongly marked **5 of 12** friendly ones (DOCUMENTED, knowledge/18, RUN there). In its favour: 12 of 12 blunt insults. A mark never moves a row up.
- The decision is to drop guesses of "own interest" (STATE, default decisions). `find/src/suggest.ts:100` still makes them (PROVEN). Deleting the file, not half of it, settles that. Software *may* suggest; nothing requires it to.

**After:** the list of messages and "new site" rows stay. No marks, no "this may be their own interest".

## D5. Delete the flag code nobody can reach

`raiseFlag`, `flagPicture` and `sawFlag` have **no caller** in `extension/src` or `parent/src` (PROVEN by search). knowledge/18 already says the button does not exist. design-v3 promises it, so this needs a parent's yes.

**Instead:** one sentence on My pictures, beside the Childline lines: "If someone was horrible to you, come and get one of us. You will not be in trouble." (Not added in the copy.) A button that rings nobody can leave a child waiting. The contract's own note on a flag says "Until a parent opens it, tell the child to go and find someone" (`contract/src/words.ts:118`).

**Given up:** a way to tell without speaking. If a parent wants that, build the button and the ring together.

## What I would not delete

- **Anything in 0.1.** Pictures, updating, My pictures and the record of looks are each a promise or the main job. Nothing there is worth the churn.
- **"For school", "Just finding out" and the 30 free minutes.** What counts as school work is being designed. Removing the buttons would quietly pick "unlisted is fun".
- **Reading pictures, the message list and search.** This is 0.3, which is wanted. Five minutes of looking will not find one unkind comment in about 1,680 pictures a week (knowledge/16). Say this to them: it keeps a sealed copy of the words on every screen for 7 days, and `copyMessages`, the off switch, is still not built.
- **The school calendar, delayed Stop, warnings.** Small, and they spare a child an unfair shut.

## How to prove it, and what it costs

1. Copy the tree with `cp -Rc`. Delete `find/src/{copy,in-docs,suggest,word-list}.ts`, `find/scripts/browser.ts`, `server/src/control/{asks,answers,flags}.ts`, `contract/src/asks.ts`, `rules/src/correct.ts`, `parent/src/sheets/{session,words}.ts`. Then follow the type errors.
2. `node scripts/typecheck.mjs`, then one test file at a time. Restore nothing that only the old tests want.
3. See on a phone: no Ask buttons, no "What was it?" for parents, Give still works, a cover reads "Go and ask".
4. Diff `rules/src/case.ts` and `decide.ts`: unchanged. `extension/src/page.ts` (help sites and private pages): unchanged.

**Cost:** the shipping code is cut in the copy. Tests are the larger part: about 40 files under `test/` match a wide search for deleted things (some are false hits), and the 0.2 and 0.3 wire and stored samples must be remade. About 2 more agent hours (GUESS). The database tables are left empty rather than editing migrations.

## Ask a parent

1. Is "go and ask" enough, or do you want asks on your page? (D2)
2. Do you want to record "that was school", or just give time? (D3)
3. Should the child have a silent way to say someone was horrible? (D5)
