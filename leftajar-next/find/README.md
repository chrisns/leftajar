# find

> **Warning: unfinished. Do not use this with a real child, and do not put it on the internet.** It lacks protections that [0.1](../../leftajar/README.md) has, against requests from other websites and against guessing passphrases. Some tests of these parts fail: see [the README one level up](../README.md).

Copies the messages shown on a page, reads the words in its picture, lists messages first, and guesses at school work. No AI and no hosted service. It sends no alert, and nothing it says can move a minute.

**Tried only on invented pages, on a desktop computer.** Not on a Chromebook, a home server or a real signed-in Google document.

| Import | Runs in | Does |
|---|---|---|
| `@leftajar-next/find` | Anywhere | `findInDay`, `seenBefore`, `searchWords`, `suggestedWords` |
| `.../copy` | The extension's worker | `copyWords` for one picture, `inMessages` to split what is sent |
| `.../ocr` | Node, with `tesseract` and its English data | `openPictureReader`, which throws if either is missing, and `readPictures` |

```sh
npx vitest run find                        # from leftajar-next
npm run typecheck -- find
node find/scripts/browser.ts               # copying, in a real Chromium with a real extension
nice -n 19 node find/scripts/measure.ts    # reads 277 pictures on one core. --from-saved skips the reading
```

## Rules it keeps

- **One judge.** `copyWords` is given 0.1's `lookAt()` and asks it before and after. A help site, bank, sign-in or password box gives nothing, and so does a page that moved on. It never says why.
- **It only looks.** It opens no panel, unfolds no reply, moves no cursor, and never copies the box being typed in.
- **Not read is said.** A document, Classroom, Google Chat or Gmail page whose words we do not have is listed with the number of pictures to look at.
- **Order is by kind, then time.** A marked word moves nothing. Words read from pictures are never marked.
- **Help services.** A line in a picture that names one is thrown away as it is read. A page title that names one is shown in our rows as "a page". A message that names one stays in the list.
- **Nothing to ask, nothing said.** Homework pages, searches and games get no suggestion unless the child pressed a button there.

## How well it does

Small, invented sets, so read them as **how it fails**, not as accuracy. `scripts/measure.ts` prints every miss.

**Messages in 85 drawn scenes (98 messages)**

| | Listed exactly | Missed, but the page is marked "not read" | Missed with NO warning |
|---|---|---|---|
| Copied from the page, in Chromium | 76 | 5 | **17** |
| Copying failed, read from the picture | 66 | 15 | **17** |

- **The 17 are chat in games and other sites that show no times.** One is a stranger asking a child's age and school. Nothing tells the parent there was chat: only the picture has it.
- **I changed the rule after the first run, on this same set.** At first only Google's own pages were read from the picture, and 28 messages were missed with no warning. Now any site is. That added three garbled lines here and no false ones, but a real news or sport page with times on it may put false rows near the top.
- **The copier, on 41 drawn documents:** comments exactly right in 23. In 17 the panel was open and empty, and it says shut. In 1 the comments had new names, and it says shut too: only the picture still shows them, so **if Google renames its comments and pictures are not being read, nothing tells you.** All 8 open chats were "unreadable", because we have not seen how Google marks a chat.
- Reading loses what matters most: "y0u ar3 a l0s3r" and "s t u p i d" come out garbled.

**Word list.** It marked 5 of 17 unkind pictures, 1 of 2 where a stranger asks for secrets, and 2 harmless ones. In an earlier set it marked 12 of 12 blunt pages, **0 of 12** unkind ones in ordinary words, 0 of 18 where only several pages together are unkind, and **5 of 12 friendly ones**. Whoever wrote the list had read that set, so it flatters it. Of messages a model wrote afterwards it marked 7 of 25 unkind and 1 of 36 friendly. So the list of messages is the feature, and the marks are a small help.

**For school, or own interest**

| | Right | Cannot tell, or nothing said | Wrong |
|---|---|---|---|
| 18 drawn sessions | 4 | 13 | 1 |
| 26 written evenings | 7 | 16 | 3 |

- Two mistakes go **against an honest child**: fractions games that never say "fractions", and a Pompeii page for a volcano poster.
- One calls play school work, because each page had "space" in its name.
- The one wrong session was one minute of fractions, then nine of karts, all called own interest.
- An Egypt project gets "can't tell" where the answer sheet expected school work.

**Reading:** about 0.23 s a picture here, 2.4 s at worst, on one core at low priority, on a busy desktop computer. About 49 MB of memory. Tesseract 5.5.3: another version may read differently.

## To join it to 0.1

Beyond the list in `SEAMS.md`:

- **Laptop:** in `minute.ts`, call `copyWords` after a picture is kept, with `lookAt()` as the check. Keep the words by picture until `sendPageWords` answers, and drop them if the picture is dropped.
- **Server:** save what is read as sealed text that goes with its picture. Read one at a time after the minute is saved, never while a laptop waits. If tesseract is missing, take pictures anyway and pass `reading: false`.
- **`could-not-read` also covers a timeout.** A busy server may want a second try.

## Not real, or not settled

- **Search has no call in the contract**, and whether to have it is for a parent to choose. It throws unless told they have agreed. Each search must be recorded where the child can see it.
- "Opened from Classroom" is never given: 0.1 does not say which page opened another.
- Two YouTube videos are told apart by title only.
- With no rules saved, rows still say "Nobody has said what this was for" and "your homework list", though no button was offered.
- The child's own messages are listed with the others. A document shows Google's names, and we cannot be sure which is the child.
- Classroom, Gmail and chat sites are never copied, only read from pictures.
- Topics are one list for every child, as in the contract.
- The word list is a starting point for the parents. No words about a child's own distress are in it.
