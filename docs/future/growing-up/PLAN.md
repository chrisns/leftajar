# Plan: handing over privacy as a child grows up

**Verdict: wait. Build no "growing up" feature. Agree dates on paper now, and add one switch before 0.3 touches real messages.**

Written 22 December 2026. This file is enough to do the work. Nothing was run.

| Part | Verdict | When |
|---|---|---|
| A page of dates the parents agree | **Do it,** no code | Once 0.2 has settled |
| "Messages off", for each child | **Build** | Before 0.3 is used on real messages |
| The child sees who looked | **Build,** if the parents agree | By Year 6, as in the dates table |
| Pictures stop, for one child | **Wait** | Spring before that child's Year 9 |
| Days kept for each child. Levels, badges, trust scores, readiness quizzes, automatic promotion, signed agreements, blurred or fewer pictures | **Never** | |

**PROVEN**: read in our code, not run. **DOCUMENTED**: the source says so, as reported on 22 December and not reopened by me. **GUESS**: judgement.
Code paths are under `leftajar/`. The code is moving, so find things by name.

## Background
- Leftajar is a family's Chrome extension and home server. It pictures each child's Chrome windows once a minute. Parents and child see the same pictures, kept 7 days.
- 0.2 adds time limits. 0.3 copies comments and chat from Google documents, reads the words in pictures, and can search them.
- A picture a minute is defensible for a young child if the child knows. It gets harder to defend each year. GUESS
- **No study tested anything like this, and none gives an age to stop.** Stopping at the start of Year 9 is a choice, because a known end is fairer than an open one. Never call it evidence-based.
- **The best case against:** sexual blackmail climbs just afterwards. Confirmed under-18 reports went from 151 (2024) to 394 (2025), then 462 by the end of June 2026, mostly boys of 14 to 17. DOCUMENTED ([IWF, 9 October 2026][1]). Do not quote "up 34%": that was a share. Much of it is probably on phones, which we do not picture (GUESS), so teach instead.

## The dates
Use school years, not birthdays. In England every child is 13 by the first day of Year 9. All rows are a GUESS for the parents to change.

| When | Pictures | Who opens them | Messages (0.3) |
|---|---|---|---|
| To Year 5 | On, 7 days | Either parent | Off until legal advice is taken (`future/uk-law/PLAN.md`) |
| Year 6 | On, 7 days | Either parent. The child sees who looked | On only for a named worry |
| Years 7 and 8 | On, **8 days for every child** | Weekly, together. Alone only for a reason told the same day | Off |
| **First day of Year 9** | **Off** | Nobody | Off |
| Going back, never past 16 | Four weeks at most, child told first | With the child, unless someone is in danger | Off |

- **For now it is 7 days and two looks a week for every child** (project decision, 22 December 2026). 8 is a later change that the parents must all choose, told to each child first.
- **Why 8:** a weekly look a day late then loses nothing. Three days, as first proposed, deletes half the week before anyone sits down.
- **The pictures stop on the day, whatever else is unfinished.** Other changes go one at a time, a month apart: planning their own fun time first, then more open sites, then looser limits. Bedtime goes last. Nothing changes in the first half term of a new school.
- Help sites are never pictured or logged, at any age. A sign always shows while pictures are on.
- Never tie privacy to marks or behaviour. Finding a way round a limit is a reason to ask, not to go back.
- If telling the child could put them in danger, get advice from the NSPCC or police. Do not watch in secret.
- Where there is more than one child, each stops at the same school stage. Tell them so.
- **Teach in Year 7, and again before Year 9:** you are not in trouble; stop replying and do not pay; Report Remove can help take a picture down.

## Smallest useful version
Part A alone: one page, a few calendar entries and one spoken sentence. **Part B is needed before the merged 0.2 and 0.3 code reaches a real child, even if only its limits are used,** because that code copies comments with no off switch. (Project decision, 22 December 2026, from `../uk-law/PLAN.md`, Part C.) If neither parent opens the pictures for a month, stop them early and skip the rest.

## Prove first
| What | How | If not |
|---|---|---|
| Every parent accepts that the pictures end | Ask (below). Everything follows from this | Do Part B anyway. Drop the rest |
| Does the child share documents at all? | Ask. In Drive, open "Shared with me" together | Leave messages off for good |
| Part B is still missing | Search for `copyMessages` | Found: add only what is missing below |
| Each parent signs in under their own name | Check the server's parent names (`future/passkeys-and-access/PLAN.md`). One shared name is not enough | Fix that before Part C, or "who looked" means nothing |

## Part A. On paper (parents, 30 minutes)
1. Change the table together. Write three examples of a "named worry" while nobody is upset.
2. For each child, put in every parent's calendar: start of Year 6; after the first half term of Year 7; spring of Year 8; first day of Year 9; start of Year 11.
3. **Only once the parents agree,** tell the child: "This is for now. The pictures stop on your first day of Year 9." It is a promise. Then add "This is for now" to `notice` in `parent/src/words.ts`.
4. Each September ask: "Did a picture change anything we did this year?" If no, stop then.
5. When weekly looks start: fix the known fault NC4 (above 7 days an answered request can come back), tell each child, **wait seven days**, then set `keptDays` to 8.

## Part B. "Messages off", for each child
**The fault.** The laptop copies comments whenever it pictures a Google document, and the server saves them. `LEFTAJAR_SEARCH` stops only searching. PROVEN: `extension/src/minute.ts`, `find/src/copy.ts`, `savePageWords` in `server/src/control/flags.ts`.
The UK law work designs the same switch, `copyMessages`. **Build it once, with that name.** That design misses two things. PROVEN by reading:
- **Comments still get listed.** The server reads the words in every picture (`keepReading`), and `linesIn` in `find/src/messages.ts` lists comments it finds there. So off must stop reading and search too.
- **It would look broken.** With nothing copied, `failed()` calls every Google document "could not be copied".

One writer, contract first, each test first:
1. **`contract/src`:** add `copyMessages: z.boolean().optional()` to `HeartbeatReply` and `DayView`, `messagesOff: z.boolean().optional()` to `DayNotes`, and `messagesOff?: boolean` to `FindInput`. Optional, so old and new still talk.
2. **`server/src/household.ts`:** `copyMessages: boolean` for each child. Missing means false. Anything but true or false is refused. `object()` demands exact keys, so give it a list of optional ones.
3. **`server/src/handlers.ts`, `day-view.ts`:** always send this child's value.
4. **`extension/src/state.ts`:** `copyMessages: z.boolean().nullable().catch(null)`. `heartbeat()` in `send.ts` saves `reply.copyMessages ?? null`. Joining as a different child sets null.
5. **`extension/src/minute.ts`:** add `copyMessages: boolean` to `Tools`. `worker.ts` passes `state.data.copyMessages === true`. Call `copyWords` only then.
6. **`server/src/control/flags.ts`, `savePageWords`:** if off, save nothing and return as normal. The laptop then clears what it was holding, with no new code there. `pageWordsBetween` returns nothing.
7. **`reading.ts`:** `keepReading` picks pictures only of children who are on. If none are, it waits. **`search.ts`:** refuse for a child who is off.
8. **`notes.ts`:** if off, give `findInDay` no words, `reading: false` and `messagesOff: true`, and put `messagesOff` in the reply. `seenBefore` must not return null merely because no words were copied, or new sites stop being marked.
9. **`find/src/index.ts`:** with `messagesOff`, use `[]` in place of `gatherMessages(...)`. The documents then fall into the ordinary rows, so no picture is hidden.
10. **`control/clean-up.ts`:** for each child who is off, delete their `page_words` and `picture_words`. It runs at start, before anyone is answered.
11. **Words.** `readingWords` in `parent/src/look.ts`, if off: "Messages are not copied or read, as agreed. Look at the pictures." `notice` takes the setting as well as `keptDays`: it drops the "copies the comments" and "reads the words" lines only for a certain false. **Unknown means tell the child, and copy nothing.**

**Cost of off:** homework hints lose words read from pictures and use page names only. **Turning on:** tell the child first, then change `household.json` and restart (changing the household).

## Part C. The child sees who looked
Use the fix already designed, as written: names only, "Alex looked at this day", no times and no counts. The server already keeps the record for 90 days. Do not design it again. Whether to show "last looked at" too is not settled, so a parent chooses.

## Part D. The pictures stop (decide in spring of Year 8)
**Try first: take Leftajar off that child's account altogether.** No code to write or trust. Practise on the pretend child first.
1. Open every unread call for help. Check that the laptop has nothing waiting.
2. Tell the child the day. Set any site blocks you still want in the new Google unit. Then move the account to a unit without the Leftajar row. Chrome removes it, with any unsent pictures. DOCUMENTED, not proven here.
3. Check `chrome://extensions`. Run `node admin.mjs laptops`, then `remove-laptop <id>`. Leave the child in the household file: old pictures go within `keptDays`, the record in 90 days.
4. **This ends our time limits too.** Agree a house bedtime for laptops, parents included.

**Only if the parents still want our limits,** plan a `pictures` switch then. It must stop at the laptop, not just hide; also stop copying, reading and search; show "Pictures are off, as agreed", not a fault; keep the last known setting through restarts, updates and restores; and come back on only with an end date, after the child has seen the notice.
**At the end of school:** a personal account, then a full download. Never delete the old accounts.

## Tests that fail today
Children are made up: Juniper off, Rowan on.

| File | Test | Today |
|---|---|---|
| new `server/test/household.test.ts` | `copyMessages` true, false and missing are read. "yes" is refused | The key is refused |
| `extension/test/words.test.ts` | Reply says false, says nothing, or never came: pictures arrive, no words on shelf or server. True: they arrive | Copied every time |
| `server/test/control/notes.test.ts` | Both send one comment. Juniper: none stored, "as agreed" shown, no "could not be copied", each document still listed. Rowan: listed | Both stored |
| `server/test/control/reading.test.ts` | With a reader, only Rowan's pictures are read. A search for Juniper is refused, for Rowan it works | Both read |
| same | On, then restart with off: Juniper's words are gone, the pictures stay | Words stay |
| `parent/test/pages.test.ts`, or beside it | Notice: false has neither line. True or unknown has both | Always both |

Existing 0.3 tests need `copyMessages: true` in their made-up households and in the extension's pretend server.
**By eye, pretend child, real Chromebook:** off, a test document with one comment open for five minutes. Pass: five pictures, and that comment nowhere in messages. Also try an old laptop with a new server, and the reverse.

## Parent decisions
1. **Which school year is each child in?** It sets every date.
2. Do the pictures end at all, and on the first day of Year 9? *Suggested: yes.*
3. Messages: off until legal advice is taken? *Suggested: yes.*
4. May the child see who looked? *Suggested: yes, from the start.*
5. What are your three named worries?
6. In Year 9: Leftajar right off, or limits kept? *Suggested: off. Decide in Year 8.*

## Running cost
£0. No new service or power. Off saves some picture reading; 8 days instead of 7 adds about a seventh to picture storage. The real costs are five minutes a week, and things parents will no longer see.

## Privacy
Every part collects less or tells the child more, except 8 days, which keeps pictures a day longer. A comment can still be read in the picture itself: "messages off" stops lists and search, not looking. We make no backup of pictures or words (`../backup-restore/PLAN.md`), but a backup of the whole server computer would still copy them. Check for one before telling a child it is all gone. (Project decision, 22 December 2026.)
Do not turn the weekly look into questioning. In one US diary study, asking and watching apps had about the same small next-day effect ([29 October 2026][2]). Let the child talk first. A signed plan is not worth building: a trial with 1,520 pairs found no measurable difference ([April 2021][3]). DOCUMENTED.

## Undo
- **Part B:** set `copyMessages` to true and restart. Copied words that were deleted do not return; pictures still held are read again. **Before going back to an older server, take the key out of `household.json`, or it will not start.** PROVEN.
- **8 days:** going back to 7 deletes the eighth day at the next restart, for good.
- **Part D:** move the account back and join again with a new code, four weeks at most. Deleted pictures do not return.
- **A date told to a child** cannot be undone fairly. Agree it before saying it.

## When to stop
- After four weeks of use, the parents run `node admin.mjs record`. Count **different days opened**, not rows, because refreshes add rows. Fewer than one day in seven: agree two set days a week. None in a month: stop the pictures. GUESS
- A child is anxious about it, or did not look something up because of it: stop for a week and talk.
- Part B grows past one switch, or needs its own screen: stop. Leave 0.3 unused instead.
- Reread this when the government's advice for ages 5 to 18 appears (due "in the New Year"), and at each calendar entry. Otherwise leave it alone.

[1]: https://www.iwf.org.uk/news-media/news/record-number-of-uk-under-18s-facing-sextortion-online-as-experts-say-no-time-to-lose-on-nudity-blockers-for-teens-phones/
[2]: https://pmc.ncbi.nlm.nih.gov/articles/PMC13726872
[3]: https://doi.org/10.1001/jamapediatrics.2020.5629
