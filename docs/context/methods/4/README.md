# Method 4: match what is on screen to a task somebody wrote down

23 December 2026. **PROVEN**: run here, on invented sessions only. **DOCUMENTED**: a source says so. **GUESS**: nobody has checked.

## In short

A parent types one line: "Volcano poster, due Friday". The program looks for that task on the screen and says "school" where it finds it. A task seen on the child's own class page counts as a line too. Everything else is "cannot tell". **It has no way to say "not school"**, because homework nobody wrote down looks exactly like that.

**My view: worth keeping as a small helper, not as the judge.** Mostly right when it speaks, usually silent. Show parents the fact ("also in *Volcano poster*"), not a verdict. Do not build it until two weeks of notes on paper show that parents will write them.

## Run it

```
node match.ts ../../sessions/1.json          # answers, as JSON
node match.ts ../../sessions/1.json --live   # each minute judged with nothing after it
node check.ts                                # promises that must always hold
node score.ts [--live] [--list]              # odd files only
node score.ts --even                         # for whoever marks this, once. Do not tune afterwards
```

Node 24 or later, no packages. The one place to replace is `judge()`.

## How it decides

1. **Make a card from each line.** Keep the telling words (volcano), any exact piece ("Set 9", "List 12"), and times tables. Drop ordinary words (page, due, Friday).
2. **Find the task.** The task page, a file later handed in for it, the exact piece, a document that mentions it, the page opened straight from it, or the program it names.
3. **Join short look-ups.** Up to six minutes between two sights of the task count if they are related, or are a one or two minute search.
4. **Stop at the end.** Once it is handed in or marked, more on the same subject gets nothing. So do shops, games, chat, two windows side by side, and a screen unchanged for five minutes.
5. **Each answer gives its reason**, and a new task starts a new row.

It ignores the child's own answer, the "picture" text in the test files and the child's habits. It uses the clock once: a test named for today counts as over if the session starts at 15:00 or later, which can only make it quieter.

## How well it does (PROVEN, on invented files)

**These rules were tuned on these same 160 sessions, so take the figures as the best case.** The scripts here read only the odd files unless `--even` is passed, and it has not been passed by me.

| Minutes called school | A parent typed a line (54 sessions) | No line (106 sessions) |
|---|---|---|
| School | **355 of 516** | 102 of 1,013 |
| Own interest | 17 of 228 | 0 of 441 |
| Play | 9 of 372 | 0 of 247 |
| Worthwhile other | 4 of 112 | 0 of 314 |
| Truly unclear | 17 of 108 | 1 of 259 |

- **When it says "school" it is right for 457 of 505 minutes (90%).** Eleven of the other 48 have "school" as a fair second answer in the truth file.
- **It finds only 457 of 1,529 school minutes (30%).** It finds 69% where a line was typed and 10% where none was.
- **It fails the pass mark in EVIDENCE.md**, which was no session wrongly called school. Three have a stretch that is mostly wrong (11-8, 35-6, 39-07), and others have a few wrong minutes.
- **Judged live** it finds 403 school minutes, not 457. The proof often comes later.

| What it may see | School minutes found | Of all minutes called school, right |
|---|---|---|
| Everything | 457 | 90% |
| Typed lines, but no words from class pages | 303 | 79% |
| No words from any page (titles, and whether they typed) | 278 | 79% |
| Titles and sites only | 251 | 78% |
| Class pages, but no typed line | 203 | 99% |

Without the words it cannot see "Handed in", so it carries on saying "school" after the work is done. **A task seen on the class page is the safest clue. A typed line finds more, and makes nearly all the mistakes.**

## How it feels to the child

- Nothing pops up, asks or stops.
- They see the same line as their parent: "16:20 to 16:41, a document that mentions *volcano*, which is also in *Volcano poster*". They can see the list of tasks and ask for one to be added.
- With no match they see: "Nothing here ties to what was set. That is not a mark against it."
- An answer can arrive late: "cannot tell" at 16:05 may be "school" by 16:30. Never charge fun time on the live answer. In these files, looking back only ever added school minutes.
- **Unfair part:** a child whose parent forgets to write things down gets less credit for the same work. "Cannot tell" must therefore cost nothing by itself.
- It can be fooled by naming a file "Volcano poster". That is for a chat, not an arms race.

## Taps for a parent

- **Typing: one line for each task**, about ten seconds. (GUESS) "Spellings list 12, test Friday" is ideal. "Topic work" is useless.
- **None**, if the task shows on a class page the child opens.
- **None to read the result.** One tap should correct a stretch. That tap is not built here.
- **One to mark a task finished**, if it was done on paper or on a site that never says so. Otherwise the same subject keeps matching. The program accepts this as a `status` such as "handed in". The page needs the button, and old tasks should drop off after their due date.
- **The weak point is the parent.** In these invented files 67% of school minutes had no line at all (EVIDENCE.md, PROVEN there). Whether real parents do better is a GUESS.

## What it costs and what leaves the home

- **Money: nothing.** No model, no service. Under a third of a thousandth of a second a session on a desktop computer. (PROVEN)
- **Leaves the home: nothing.** It reads one file and prints an answer. There is no network code.
- **Kept that was not kept before:** the parents' list of tasks. No score, no profile, nothing learned.
- **The real cost is reading words from pictures.** Google Docs draws its text, so an extension cannot simply read it (DOCUMENTED, [Google, May 2021](https://workspaceupdates.googleblog.com/2021/05/Google-Docs-Canvas-Based-Rendering-Update.html)). The home server would read the picture, as 0.3 already plans for message search. The test files have perfect words. Misread ones will do worse. (GUESS)

## Where it fails

- **Same subject, different purpose.** 39-07: the task is one page of a class book, but five friends are making a private one of their own. 23-4: an Egypt building video, watched for fun, matches "Ancient Egypt poster". **It proves "same topic", never "for school".**
- **The set program, used for fun.** 21-2: four races were set and the child kept racing. It cannot count.
- **Work that shares no word with the note.** "Untitled presentation", a tune under another name, a science video before the write-up.
- **Vague lines.** "Finish your topic work" leaves nothing to look for.
- **Working things out in chat** with a friend is always "cannot tell".
- **A second child on the laptop** looks the same as the first.
- **English word lists** were written by hand and lean towards these files. New games and class sites need adding.

## If it is ever used

1. Show the fact, not "school". Never show "not school", a percentage or a count of misses.
2. Let it give time back or suggest it, never take it.
3. Start with tasks seen on the class page, the part that was nearly always right. Check first on a real laptop that Classroom shows the task and "Handed in" as text.
4. Join it to a wider method. Its "cannot tell" is most of the evening.
