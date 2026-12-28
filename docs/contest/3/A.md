# Unkind messages in shared documents

23 December 2026. **PROVEN**: run or read in our own files. **DOCUMENTED**: the maker's page says so. **GUESS**: nobody has checked. Web pages read 22 or 23 December. Nothing here has met a real signed-in Google Doc.

## 1. The answer

**Build nothing. Ship no detector. A parent looks at the document pictures 0.1 already takes, and once a week opens each shared document's comments with the child.** One Google setting removes document chat where we manage the account.

This will not find everything. A comment that is deleted before anyone opens the document, and was not on screen at a minute tick, is gone. Nothing in this answer pretends otherwise.

## 2. Exact behaviour

### Each evening, or at least every few days (parent, parent page)

1. For each child, press **Show earlier strips** until the button goes. Only four strips show at first (`parent/src/day.ts`).
2. Find every group of pictures headed by a document (`... - Google Docs`, Sheets, Slides). Where a strip holds several sites, the `docs.google.com` button jumps to it.
3. **Also open every picture marked "2 windows" or more, and tap each window.** A heading and the site button follow only the window the child last used (`parent/src/strips.ts`, `main`). A document left open beside a video or game has no heading of its own (PROVEN, read; close to known faults: `FIX-QUEUE.md` P2 and `redteam/5.md`).
4. Open the first picture and press **Later** through the group. Read the right-hand side and the page. Do not skip pictures that look alike: in our own test, two pictures of one document with different comments were all but identical to a program (`docs/topics/screens-triage.md` section 3).
5. Pictures go after the household's `keptDays` (7 in the example). To keep one, photograph the screen.

### Once a week (parent and child together, on the child's laptop)

1. In each account the child uses, any school one included, open Drive: **Recent** and **Shared with me**.
2. In **every** shared document, not only this week's (a new comment may not move a file up Recent: GUESS): **Show all comments**, all types, open and resolved. Read what is new.
3. Only if something is wrong: open **Version history** to see who typed words in the page itself. It needs edit rights.

### Once (parent, Admin console)

Turn Google Chat off for the children's unit. Path: **Apps > Google Workspace > Google Chat > Service status > Both turned off**. Google says this also removes chat inside Docs, Sheets and Slides, and that it is off anyway for users under their country's age limit (DOCUMENTED). So it may already be off in any Family Link account (GUESS). Whether a free account's console shows the switch is a GUESS. The switch does nothing for a school or Family Link account.

### Said to each child, before the first picture

"We look at the pictures of your documents, and once a week we read the comments with you. If someone writes something nasty, leave it there and tell us. You are not in trouble."

### Software

No word list, score, mark, alert, ranking, message list, picture reading or email. It never says anything is unkind, and it never touches time.

## 3. What finds what, and what is lost

| What happens | Found by | Lost when |
|---|---|---|
| Comment or reply left in place | Weekly look. Also a picture if on screen | The document is not opened in the weekly look, or access is withdrawn |
| Resolved | Weekly look (resolved ones stay, DOCUMENTED) | As above |
| Posted from a friend's laptop or a phone while the child is away | Weekly look | Deleted before the look |
| Deleted while visible to the child | A picture, with chance about seconds visible / 60: 17% at 10 s, 50% at 30 s, expected at 60 s or more if the laptop is in use; a picture can still be refused or fail, and then the strip shows a gap | Otherwise. Nothing else holds the words |
| Deleted while the comments were shut or scrolled away | Nothing | Always |
| Typed into the page itself | Picture of the visible part; version history | Below the fold and since erased: history may merge close edits, and an owner with a personal account can delete old versions (DOCUMENTED) |
| Suggestion | Picture; comment panel while pending (GUESS) | Once accepted or rejected (GUESS) |
| Chat, managed account | Switched off | The talk may move somewhere we do not see |
| Chat, school or Family Link account (if it is offered at all: age rules may turn it off) | Picture only, while the panel is open | Chat is not saved (DOCUMENTED) |
| Unkind file name | The page title is recorded with the picture | Never opened on the laptop |

Everything in the last column is a real loss. The child telling you is the only other cover.

## 4. Why no software finds or lists messages

**The one run on real ChromeOS.** A scripted evening in a virtual machine, on made-up document pages, with the prototype extension (`docs/screens-vm-run.md`, "Unkind messages"; script `prototypes/screens/fixtures/set/evening.ts`). Seven unkind messages: six written in the shared document (three comments, three chat), one in a game. Of the six in the document:

| | Count |
|---|---|
| Held by at least one picture | 4 |
| Shown on the software's message list | 2 |
| On the list but in no picture | 0 |

So the list gained nothing over the pictures. Be fair to it: on comments it showed everything the pictures held, 2 of 2, and also said one had gone. What it dropped was two pictured chat lines, both marked serious in the script ("who thinks nell should leave the group" was pictured six times), and this answer turns chat off where it can. `docs/swarm/tune/11.md` has a patch for those dropped lines, tried on made-up pages only and never on the run's own chat pictures. The word list marked none of the seven. `docs/screens-shots/04-comment-up-35-seconds-1616.webp` shows the screen beside our picture: names, times and comments are easy to read. The two misses in the document: a comment up for 12 seconds then removed, and a chat line sent and removed while chat was shut. **The weekly look would have recovered neither.** Its value is for comments that stay, which this run did not test.

This compares a person who looks at every document picture with the list. Whether a tired parent really notices is not proven: test 4.

**Crying wolf.**

- A word list caught 0 of 12 unkind messages written in ordinary words, in our own test (`screens-triage.md` section 3, PROVEN on a small made-up set).
- It marked 5 of 12 friendly pages in an earlier set (`leftajar-next/find/README.md`).
- With two real episodes a month and even 1% of harmless strips marked, about one alert in five is right (`screens-triage.md` section 5, sums on guessed inputs).
- Software that stays silent cannot raise a false alarm. A parent still can: a display name can be anything, so open the document before you accuse anyone.

**The message copier is not yet worth its promise.** It finds comments by class names taken from a signed-out sample document (`find/src/in-docs.ts`, its own first lines). Its test pages are drawn with those same names (`find/test/docs-pages.ts`), so passing them says nothing about a real Doc (PROVEN, read).

**Not shipping it saves** about 350 lines (`messages`, `in-docs`, `copy`, `ocr`, `search`, `word-list`), a picture reader on the home server, and a new store of the words on the children's screens.

## 5. What it costs

| | |
|---|---|
| Money | £0 |
| New code | None. 0.1 as planned |
| Server, storage, battery | Nothing beyond 0.1 |
| Parent, evenings | About one picture for each minute spent in documents. At 2 seconds each, 30 minutes of documents is 1 minute a child. Both figures GUESS |
| Parent and child, weekly | About 10 minutes each child. GUESS |
| Child | Loses document chat on the managed account |

The real cost is that it depends on a habit. Put it in a calendar.

## 6. How to prove it

A parent does the sign-ins. Invented names, mild words. Tests 1 to 3 use the pretend child on a real Chromebook.

| # | Do | Pass | If it fails |
|---|---|---|---|
| 1 | Keep a real signed-in Doc with comments in front, in use, for 5 minutes | 5 pictures, comments readable on a computer | **Nothing else matters until this works.** Fix the picture gate. (0.1 already lets through the hidden sign-in frame: `contract/test/contract.test.ts`, read, not run) |
| 2 | From a second account while the child is away: post three comments, resolve one, delete one. Then do the weekly look | Two found, the resolved one among them. The deleted one absent | Write down what the panel shows and change section 3 |
| 3 | Turn Chat off, wait up to a day, open a document with a second person in it, then a classmate's | No chat in either | Say in section 3 that chat is picture only |
| 4 | Make 40 minutes of homework with 3 unkind comments, each up 90 seconds or more. Each parent reviews it alone, not told the number | Both find 3 of 3, in under 3 minutes | The first thing to build is a button showing only document pictures, not a detector |
| 5 | After four weeks, count evenings looked and weekly looks done | 4 evenings in 7, 3 weekly looks in 4 | Ask what stops you before building anything |
| 6 | In the same four weeks, write down every unkind thing a child or school reports that the looks missed, and where it was | None in a document | Build for the place it was. If it was deleted comments: test the message copier on a real Doc first |

## 7. What it gives up

- **Deleted words that no picture caught.** The sharpest loss.
- **No searchable text, no names in one list, no "no longer on the page".** A parent cannot ask "when did this start?" beyond the days still kept.
- **No help for a parent who does not look.** Silence means nothing and must never be read as good news.
- **Viewer-only and unopened documents.** What the weekly look shows there is unknown.
- **A school account,** if there is one, can be looked at with the child, but Chat off and our settings do not reach it. Trouble there goes to the school, which holds the records.
- **A child can delete words before the weekly look:** their own, and in a document they may edit, perhaps other people's (GUESS).
- **Gmail, games and chat apps** are a different job. Nothing here reads them.

## 8. Considered and left out

- **Google's comment emails to a parent.** It could keep a deleted comment's words. Left out because every link is unproven: no current page gives the default for comment emails (a 2015 post saying owners get all of them says its launch was paused); users report no email while the reader is in the document (GUESS); whether deleting cancels an unsent email is unknown; an under 13 Family Link account cannot forward mail (DOCUMENTED); a free managed account has no mailbox, so it needs a mail rule that nobody has tried; a classmate's file and the school account are not covered well or at all. Silencing it is one setting, per file. The fuller case against is `docs/future/google-docs-oversight/challenge.md`.
- **Drive or Docs API with a key at home.** A deleted comment comes back with no words (DOCUMENTED), and the key would be worth far more to a thief than pictures.
- **A model, hosted or local.** Price is not the point: false alarms are, and a hosted one sends the pictures out of the house.
- **A child's "someone was horrible" button.** Worth having in 0.3. Until then, the child tells a parent.

## Sources

- Comments, resolved and Show all comments: https://support.google.com/docs/answer/65129
- Version history: https://support.google.com/docs/answer/190843
- Turn off chat in Docs editors (page dated 17 December 2026): https://knowledge.workspace.google.com/admin/drive/turn-off-chat-in-docs-editors
- Chat in a file is not saved: https://support.google.com/docs/answer/2494891
- Gmail on a supervised child's account: https://support.google.com/families/answer/7100427
- Comment notification settings: https://support.google.com/docs/answer/91588
- Owners and notifications, August 2015, paused: https://workspaceupdates.googleblog.com/2015/08/new-owners-receive-all-notifications-in.html
- Drive comments, deleted ones have no content: https://developers.google.com/workspace/drive/api/reference/rest/v3/comments
