# find

Turns pictures and page text into a messages list, marks, homework suggestions, a ranked list and a search. No hosted service and no AI. Nothing is stored.

**Built and tested on a desktop computer, on invented pages only.** Not run on a Chromebook, on a home server, on a real Google Doc or with a child.

## Using it

```ts
import { findInDay, suggestedWordList } from '../find/index.ts';            // safe in a browser
import { openPictureReader, readPictures } from '../find/ocr.ts';          // Node only, needs tesseract with English

const reader = await openPictureReader();                                  // throws if tesseract is missing
await readPictures(reader, idsNotReadYet, loadPicture, sealAndSaveWords);  // one at a time, one thread
const found = findInDay({ childName, localDate, events, labels, flags, words, wordList, before, settings });
```

- `found.messages`, `.highlights` and `.suggestions` go straight into the contract's `Day`.
- `words` is what was read, by picture id. **It holds everything on the screen: the store must seal it and delete it with its picture.**
- `before` is the names and sites of earlier days. If null, nothing is called new.
- `settings` is the family's school sites and a few topic words, from a school's termly note if there is one.

| File | Does |
|---|---|
| `ocr.ts` | Reads words, and where they sit, with `tesseract` |
| `messages.ts` | Every message by page. Unless the page's text was copied whole, also uses the lines under a time in the picture, and leaves out those already copied |
| `highlights.ts`, `word-list.ts` | Marks listed words, new names and new sites |
| `suggest.ts` | Homework, own interest, changed part way, or can't tell |
| `look.ts` | The ranked list, with a plain reason on each row |
| `search.ts` | Search. Throws unless the parents have turned it on |
| `second-opinion.ts` | A model, off. Nothing here calls it |
| `bench/` | The measurements: `node find/bench/run.ts` |

## Rules it keeps

- **The ranked list goes by kind, then time:** what the child flagged, messages, homework claims, use nobody has explained, new things, three at random, the rest. A marked word never moves a row. The spec says so, because parents would soon read only marked rows.
- **Words read from pictures are never marked.** Essays and games are full of listed words. They serve search, the message fallback, and one more thing: they can stop the claim "no mention of volcanoes". They never count towards homework.
- **A message is never dropped for its shape.** One that ends in a time, or has a gap or a blank line in it, is kept. One over 5,000 letters is cut and ends in "…".
- **Talk typed into a document** is listed when it looks like "name: words" and at least two people speak. Other words in a document are not listed.
- **Comments cut short** count as minutes not fully read.
- **A picture not read yet is counted** in `picturesNotReadYet`. Show it, so it cannot pass for an empty one.
- **A line naming a help service** is never marked, searched or used as a reason. A message that names one is still in the messages list, and the picture still shows it.

## Measured, 22 December 2026

Small invented sets. **Read them as how it fails, not as accuracy.** The first word table uses the 96 pages of the earlier study, which I had read before writing the list, so it flatters the list.

**Against the day written by hand:** the same messages, and the same change at 16:16. It also marks "go away", adds "Went back to Rivers project twice", and gives a "can't tell" for 16:02 to 16:09.

**Reading pictures** (tesseract 5.5.3, one thread of a desktop computer, 0.2 to 0.3 s a picture)

| Test | Result |
|---|---|
| Words in the seven fixture pictures | 342 of 358. Lost "A river" (read "Ariver") and a white heading on brown |
| Comments recovered exactly from 96 drawn pages | 67 of 81 |
| Listed as a message when it was not one | None on 24 pages without comments |

It is worst where it matters: "i h8 u" was lost, "st00pid" and "id!ot" came out garbled. Doubling the picture first got 72 to 74 of 81 on the earlier study's copies, against 67, but takes about twice as long or more and needs ImageMagick. Those figures came from temporary files, and `bench/` does not repeat them. Not added: a choice for you.

**Word list,** pages with a mark, messages copied as text

| Blunt (12) | Ordinary words (12) | Spelling tricks (12) | Secrets, strangers (6) | Friendly (12) | Homework (12) | Web, games (12) |
|---|---|---|---|---|---|---|
| 12 | **0** | 10 | 4 | **5 false** | 0 | 0 |

- I fixed the list, then had a local model write 61 messages. The list marked **7 of 25 unkind** and 1 of 36 friendly. Missed: "you smell", "you don't belong here", "you're so annoying". I did not add those words afterwards, as that would spoil the test.
- **That second set is weak.** It is repetitive: most unkind ones are "you're so ...", and many friendly ones are "do you like my ...". The labels are the model's own headings, left as they came. "Friendly" includes "don't talk to me" and "what's your phone number?", and "unkind" includes "ur so angry".
- Six scenes that are only unkind when read together (18 pages): the list marked none, and the model below marked one.
- False alarms: "haha you idiot, love you", "this quiz is so stupid", "I am rubbish at this", "dont tell anyone but I got you a present!", "go away I am not finished yet lol", "where do you live?".
- Marking all words in pictures instead would mark 10 of 24 homework and web pages.

**So the messages list is the feature. The marks are a small help.**

**Homework or own interest,** 26 written evenings. The design study has 15; I left out 4 (3 with a second button press), 7 (a listed site only) and 15 (the same shape as 6). I wrote mine knowing the rules.

| Written by | Right | Not sure | Wrong |
|---|---|---|---|
| The design study, with the rules (12) | 7 | 5 | 0 |
| Me, before running the code (14) | 1 | 10 | **3** |

The three wrong ones:
- **Real homework called own interest:** fractions games whose pages never say "fractions".
- **Real homework said to stop part way:** a Pompeii page, for a volcano poster.
- **Play called homework:** alien pranks and a toy shop, with "space" in each name and a Space facts document opened between.

**Expect "can't tell" more often than not.** Two of the three mistakes go against an honest child, so show the pictures first.

**A local model, for comparison** (12 GB on disk, about 22 GB in memory). One wording, one try.

| | Unkind: blunt, ordinary, tricks, secrets | Later unkind (25) | Friendly (12 and 36) | Homework, web (24) |
|---|---|---|---|---|
| Model, from text | 11, **5**, 7, 3 | **20** | 1 and 2 false | 0 false |
| Model, from the picture alone | 6, 1, 0, 2 | not tried | 2 false (of 12) | 0 false |
| Word list | 12, 0, 10, 4 | 7 | 5 and 1 false | 0 false |

- From text it was a better marker than the list, at 0.8 s each. From pictures it was poor, at 8 s each.
- It still missed 7 of 12 ordinary-word messages.
- On the evenings it got 17 right and 6 wrong. The other 3 changed part way, which it was not offered as an answer. **It was allowed to say "not clear" and never did.** It called a game titled "Maths homework helper" school work.
- I doubt a small home server can run it. Not tested.

## The second opinion

Off. `openSecondReader` throws unless a config names both parents, says when the children were told, and gives a home network address and model. It also refuses a model that Ollama says runs in its cloud. Its answer cannot become a label, a suggestion or minutes. **The hosted choice always throws: there is no client.**

## Not real, or not known

- The game picture still gives junk lines such as "BR ERE ER", which will turn up in search.
- **A real Google page.** Finding messages in a picture relies on a time sitting just above the words. Tried only on two drawn layouts.
- **Speed on a home server,** and whether it has tesseract.
- **The contract has no place** for the ranked list, the "why" sentence beside each suggestion, or the count of unread pictures. `Findings` holds them until it does.
- **The contract says suggestions come from titles, addresses and times.** Using picture words to hold back a claim goes slightly past that.
- Saving words, earlier days' names and sites, the topic list and "Not a worry" on a mark all need the store or a page. None exists here.
- Search does not forgive misread words, and returns the first 100 lines, with `more` set if there were others.
- A session of nothing but school pages gets "can't tell", with no facts, and no row asking about it.
