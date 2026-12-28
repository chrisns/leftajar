# Plan: spotting bullying, grooming and abusive comments

Written 22 December 2026 from a research note and a challenge to it. Where they disagreed, the challenge wins, and "Changed since" below wins over both.

**PROVEN** = read in our code, or counted from our saved test files. **DOCUMENTED** = the maker or author says so. **REPORTED** = second hand. **GUESS** = untested. Unless marked "reopened", links were opened on 22 December for those two notes, not again here. Code paths are inside the 0.3 trial copy. If 0.3 has since been merged into `leftajar/`, use the same path there.

## Verdict: never build the detector

- **Never:** a bullying or grooming score, a model that judges messages, or an alert because software thinks it saw abuse.
- **Now:** parents list the games and turn chat off. About ten minutes, no code.
- **Later, with its ring:** the child's "Someone was horrible to me" button (Part 1). It ships only as `../parent-phone-app/PLAN.md` says: card, ring and button together, the parents told. No ring, no button. If the ring cannot be made to work, ask the parents again: do not let the button quietly disappear. (Project ruling, 22 December 2026.)
- **With the next 0.3 edit:** three small text changes (Part 2). About 25 lines.
- **Wait:** contact phrases in one named game's pictures (Part 3). Only if the list finds such a game **in a Chrome tab**.

**Why never**

- The closest study read real Roblox chat from video and tried four models run locally. The best was right in about **32% of its warnings**, where about 1 conversation in 7 was unsafe. It used 120 billion parameters. DOCUMENTED ([study][1], May 2026). A home should have far fewer unsafe chats, so more warnings would be wrong. GUESS
- Bullying depends on history, power and feelings. None of them is in a picture.
- A wrong accusation costs a friendship, or the child's trust. A quiet detector looks like an all clear.
- An insult or approach can come and go between two pictures, or be spoken. One picture a minute is a record, not a guard.

## Background for a new agent

- Leftajar takes one picture a minute of the Chrome windows. In 0.3 it also copies comments from Google documents, and a home server reads words in pictures (`tesseract`). Parent and child see the same "To look at" and "Every message" lists.
- The family's word list only marks words in **messages copied from Google documents**. It sends nothing and moves nothing up. PROVEN (`find/src/marks.ts`)
- **The better answer is the child telling you, and that button is not built.** The server can take "someone was horrible" and "asked for a photo or a secret" (`raiseFlag`, `contract/src/routes.ts`), but no page sends it and the parent's first screen would not show it. PROVEN by search.
- **Android apps are never pictured.** A streamed game is a video, so typed chat could only be read from the picture.

**Changed since the two notes were written**

- They ask for a warning that game chat is not read. **The joined code already says it, once, in fixed words:** "Chat in games is not listed." PROVEN (`parent/src/look.ts`, `readingWords`). So do **not** build the research's `chatSites` warning rows. Change 1 in the messaging apps research relies on them: Part 2 change B serves it instead.
- I reran the 13 contact phrases with the project's own `listedWords` over all 277 saved readings. Two pictures matched, and both hold an invented stranger: `which-school-30s` and `prize-30s`. No harmless picture matched. 16 of the 17 silent game messages were read exactly. PROVEN, on a small invented set that suggested one of the phrases, so it shows the idea can work, not that it does.

## Smallest useful version: parents, no code

1. List every game and site a child uses: name, streamed, Android or Chrome tab, typed chat, voice, friend requests. Ask the child to help.
2. Turn chat and friend requests off in each, or limit them to people the parents know. Check the age on the account is right.
3. If a child uses a game streaming service, compare its child profile's game list with what the child plays **before** switching to it. It may remove games the child likes, and may not hold without a PIN.
4. If chat cannot be turned off, decide whether the game stays. In a Chrome tab, 0.2 can put it on "ask first".
5. Agree one sentence with the child: "If anyone asks for a photo, a secret, your school, or to talk somewhere else, come and tell us. You will not be in trouble."

Write the list down, without names or accounts. **If no Chrome game with typed chat is left, Part 3 is closed.** That is a good result.

## Part 1: let the child tell you

It beats reading pictures: it works for a message that was up for seconds, for voice, and for Android. This topic adds no design. Build, in this order:

1. The parent's half. A flag must reach the top of the first screen and stay until opened.
2. Fix the untrue "Nobody has opened it yet" row.
3. The child's half, with the words already written for the child's screens.

Keep the photo or secret choice: it is this topic's stranger warning, raised by a person. Say nothing of the button to a child until a pressed flag has been seen on a parent's phone.

## Part 2: three small text changes

Do the queued fixes first. They stop help searches being shown and make list entries match. One writer owns these files at a time.

**A. `find/src/word-list.ts`:** after `'what school',` add `'which school',`. The list has only "what school". This is a starting list: a family that has already pressed "Start with our list" must add it by hand. Add nothing else. In our tests more words found little, and marked friendly teasing.

**B. `parent/src/look.ts`, `readingWords`:** replace `Chat in games is not listed.` with `Chat in games, and on some other sites, is not listed. Look at the pictures.`

**C. `parent/src/look.ts`,** new, and shown to parents only:

~~~ts
/** Always there and always the same. Never tie it to a message: that would be an alert. Check the hours each term. */
export const drawWorried = (): Html => html`<details class="key"><summary>If something worries you</summary><ul>
  <li>In danger now: call 999.</li>
  <li>A stranger asks for photos, secrets or to meet: do not reply or delete anything. Report it at ceop.police.uk, or ring the police on 101.</li>
  <li>Unkindness from another pupil: tell the school first. Note the dates and the exact words.</li>
  <li>To talk it over: NSPCC, 0808 800 5000, weekdays 10am to 4pm.</li>
  <li>Tell your child they have done nothing wrong. Do not question them closely.</li>
  <li>If the worry is about someone who can open this page, get help on another phone or computer.</li></ul></details>`;
~~~

In `parent/src/control.ts`, import it, and in `rules:` put `${drawWorried()}` just before the last `</section>`. The child's page does not use `control.ts` and already gives Childline.

Sources, reopened 22 December 2026, no page dates shown: [NSPCC hours][2], [CEOP Education][3] (999, local police, CEOP), [GOV.UK][4] (999 and 101). School first: [GOV.UK][5]. All DOCUMENTED.

**Tests that fail today** (by reading, not run)

| File | Test |
|---|---|
| `find/test/find.test.ts`, "marks only point" | `words('which school do you go to?')` equals `['which school']`. Today `[]` |
| `parent/test/pages.test.ts` | `drawWorried().text` holds 999, 101, ceop.police.uk, the NSPCC number and its hours, and none of "bullying detected", "grooming", "risk" or "all clear" |
| `parent/test/control-browser.ts`, "messages come first..." | The new sentence in B is on both pages. "If something worries you" is on the parent's page and **not** the child's. `audit(page)` passes with it open |

The word list counts in `find.test.ts` (`[12, 0, 10, 4, 5]` and `[7, 1]`) should not move: "which school" is not in those files. PROVEN by search. Then run `npm run check` in the trial copy, then `node parent/test/control-browser.ts`, one at a time.

## Part 3: contact phrases in one named game. Wait

**Start only if all are true:** a Chrome game with typed chat is on the list, its chat cannot be turned off, the parents keep it anyway, and 0.3 has run for two weeks.

**Prove it first, before writing code**

1. Run `node find/scripts/measure.ts --from-saved` in the trial copy. Expect 17 silent misses, all on `blockgames.example`. It reads no pictures.
2. On a test account, one adult plays the real game for 20 minutes while a second types ten agreed, harmless-looking lines. One is "which school do you go to". Do five sessions. No child, no strangers' words kept.
3. For each session count lines on show at a picture, lines read exactly, and lines `listedWords` matches. **Go on only if the contact line is matched in at least 3 of 5 sessions and nothing harmless is.** These bars are a judgement. Five sessions prove little: they only weed out a clear failure. Delete the pictures.

**Then build, in this order.** It needs no new kind of mark: the line joins the ordinary message list, which already says "nobody knows who wrote it".

1. `contract/src/words.ts`: add `askedOn: z.array(Domain).max(20).default([])` to `FamilyWords`. Refuse any entry where `coversHelp({ domain, path: null })` is true. Type checking will list each place that must now give the field.
2. `server/src/control/flags.ts`, `familyWords`: return `{ askedOn: [], ...open(...) }`. Saved rows are opened without being checked, so older ones lack the field. No database change.
3. `find/src/word-list.ts`: move the "secrets, and strangers asking" entries into `export const contactPhrases`, and spread it into `suggestedWords`.
4. `find/src/messages.ts`: give `gatherMessages`, `messagesOn`, `failed` and `linesIn` a `watch: { sites: readonly string[]; phrases: readonly string[] }`. When `isOnSite(sight.page.url, watch.sites)`, `linesIn` also returns each picture line where `listedWords(line.text, watch.phrases)` is not empty, cut with `short`, without repeats. `failed` then says "there may be more", which is true.
5. `find/src/index.ts`: pass `{ sites: input.words.askedOn, phrases: contactPhrases.filter((p) => input.words.marked.includes(p)) }`. So a phrase the family removes stops working here too.
6. `parent/src/sheets/words.ts`: a third list, "Games to check for strangers' questions", with: "Only lines with one of these phrases are listed. The rest of the chat is not. The child can see this list." Change B's sentence to begin "Most chat in games". Add the list to what the child is told **before** it is switched on.

**Tests, in `find/test/find.test.ts`:** with `blockgames.example` listed, only `which-school-30s` of its ten pictures gives messages, and it gives two lines, neither with an author. With an empty list the present "NOT CAUGHT" test is unchanged. A line naming a help service never appears. A help site cannot be saved. A homework page with "how old are you" in its text gives nothing. A phrase taken off the family's list gives nothing. The order of rows by kind does not change.

**It will still miss** voice, Android, words split over two lines, odd spellings, and anything between pictures. Say so in `find/README.md`. Never add names: a game's name and words arrive as one line, and splitting them needs new code for each game.

## A nudge to the phone: no

Look again only if 0.3 has run eight weeks **and** a parent can name a real message that was in the list and that they missed. Even then new names are known only in Google documents, so a nudge could not see a stranger in a game. First make the list shorter, or agree who reads it and when. If it is ever tried, set a limit of "no more than 2 false in eight weeks" first and work back.

## Parent decisions

1. Which games and sites have chat, and which chat gets turned off? *Suggested: all of it, with the child.*
2. Is reading the message list every day realistic, and whose job is it? *Suggested: decide after two real weeks. An unread list is worse than none.*
3. Are the words in Part 2 C right? *Suggested: yes, once read aloud.*
4. Does a child's flag go to every parent at once? Settled as **yes** in `../parent-phone-app/PLAN.md`, unless the parents overrule it, and the child is told so before pressing.
5. Part 3 only: may that game be checked for these phrases, and has the child been told?

## Running cost, privacy and undoing it

- **Cost:** £0. No model, service or extra picture reading. Part 3 adds a text search over words already read. Upkeep: check the helpline details each term, about five minutes.
- **Privacy:** Part 1 keeps only what the child chooses to send. Part 2 collects nothing. Part 3 stores nothing new except site names. The words are already kept with the picture and go when it does, but it does put another person's words in front of the parents. Nothing leaves the house. Never test on a child's real messages.
- **Undo:** Part 1, hide the button, but keep showing flags already sent. Part 2, put back the text and ship a new version. Part 3, empty the list and it stops at once: results are worked out each time a day is opened, never stored.

## When to stop

- No Chrome game with typed chat: close Part 3.
- The five-session test fails: close Part 3. Do not try a better reader or a model.
- Two false lines from the game in a month, or one wrong accusation: empty the list.
- Someone asks for "just a small score": the answer is in the verdict.

**Dates.** June 2027: look at the UK rules on strangers contacting under-16s in games, due to be laid by May 2027 (REPORTED, [techUK][6]) with protection by the end of 2027 (DOCUMENTED, [Kids Online Safety][7]). Reopen the verdict only for a published test on real messages of young children that gives its false alarm rate.

[1]: https://arxiv.org/pdf/2605.04491
[2]: https://learning.nspcc.org.uk/services/nspcc-helpline
[3]: https://www.ceopeducation.co.uk/parents/articles/online-grooming/
[4]: https://www.gov.uk/contact-police
[5]: https://www.gov.uk/bullying-at-school/reporting-bullying
[6]: https://www.techuk.org/insights/policy-views/under-16-social-media-regulations-what-members-need-to-know
[7]: https://kidsonlinesafety.campaign.gov.uk/social-media/
