# Plan: sorting, describing and reading pictures at home

**Verdict: never sort or describe them. Wait on a better word reader.** Written 22 December 2026.

| Part | Verdict |
|---|---|
| Sort pictures into game, video or homework by looking at them | **Never.** The address and title we already keep do it better |
| Describe pictures with a small local model | **Never** as an automatic job. One door is left at the end |
| Buy a graphics card, Pi add-on, Coral, Jetson or Mac mini for this | **Never** |
| Refuse odd-shaped pictures before the reader opens them | **Build with 0.3** (step 1). A correction to a fix already queued |
| Score the reader the server will really run | **Try first**, one run (step 2) |
| A sharper setting, or a rival reader | **Wait** for the trigger in step 3 |

**PROVEN** = read or run in our own files. **DOCUMENTED** = the maker's page was opened. **GUESS** = needs a test. Links were read on 22 December 2026.

## Background
- Leftajar is a family's own tool. A Chrome extension pictures a child's Chrome windows once a minute. A home server keeps the pictures for 7 days. Parents and child see the same ones.
- 0.3 adds a list of messages. It copies comments from the page, and also reads the words in each picture with **Tesseract**, a free text reader, on the server. Nothing is sent out.
- Code paths start at `leftajar/`. Find things by name.

## Two ideas already turned down
- **Known names:** not needed if Google Chat is turned off for a child, which Google says also ends chat inside documents.
- **A note on games:** it goes off on school worksheet names, so parents would learn to ignore it.

This plan adds nothing to the message list.

## Why never, in five lines
1. **Sorting:** one public model was right 50% of the time from the picture, 82% from the page's text. DOCUMENTED ([card][1]). One person's test.
2. **Homework or not:** in a study of a single maths program, more than one in five "off task" flags was wrong. DOCUMENTED ([study][2]). A picture cannot show what the teacher set.
3. **Describing is slow:** 30 to 120 seconds a picture on a home processor, so 2 to 8 hours of work a day. GUESS.
4. **General picture models tidy up odd spelling,** which is just what must be kept. DOCUMENTED ([study][3]).
5. **Trust:** "seems to be ignoring homework" is a new private statement about a child, from something that sounds sure. Nobody has asked for it.

## Smallest useful version: step 1, then stop

### Step 1. Mend the picture size check (about an hour, with 0.3, before reading is turned on)
**Why.** A fix already queued (NF15) does not go far enough. Low risk, cheap to mend.

**File:** `find/src/ocr.ts`. This replaces NF15's fix. Do not do both.
~~~ts
/** Width and height from a JPEG's header. Nothing is decoded. null if it is not plainly a JPEG. */
export function jpegSize(p: Uint8Array): { width: number; height: number } | null {
  if (p[0] !== 0xff || p[1] !== 0xd8) return null;
  const two = (i: number): number => p[i]! * 256 + p[i + 1]!;
  for (let i = 2; i + 9 <= p.length;) {
    if (p[i] !== 0xff) return null;
    const kind = p[i + 1]!;
    if (kind === 0xff) { i += 1; continue; } // padding
    if (kind >= 0xc0 && kind <= 0xcf && ![0xc4, 0xc8, 0xcc].includes(kind)) return { height: two(i + 5), width: two(i + 7) };
    if (kind === 0xd9 || kind === 0xda) return null; // the picture began with no size given
    i += 2 + two(i + 2);
  }
  return null;
}
/** Refuse anything that no real screen is near. The limits are for whoever builds it. */
export function safeToRead(picture: Uint8Array): boolean {
  const s = jpegSize(picture);
  return s !== null && Math.min(s.width, s.height) > 0 && Math.max(s.width, s.height) <= mostSide && s.width * s.height <= mostPixels;
}
~~~
First line of `read(picture)`: `if (!safeToRead(picture)) return { state: 'could-not-read' };`

**What I checked.** The same logic as plain JavaScript passed all 277 drawn pictures and all 99 JPEGs from the ChromeOS run, and gave the right answer for every size in test 1. PROVEN. The TypeScript has not been type-checked or put in the product.

**Tests that fail today,** in `find/test/ocr.test.ts`:
1. Made-up headers, built from the bytes `FF D8 FF E0 00 04 00 00 FF C0 00 0B 08 [height, 2 bytes] [width, 2 bytes] 01 01 11 00`. Refused: every shape the check is meant to stop, a header cut short, and text that is not a picture. Accepted: 5,120 x 2,880.
2. **The reader is never started.** Pass `openPictureReader({ program })` a small script, made in a temporary folder, that answers `--list-langs` with "eng" and any read with a line starting "level" and a tab. A refused header must give `could-not-read`. Today it gives `read`.
3. Every drawn picture is still accepted.

Run `npx vitest run find`, then `npm run typecheck`. **Undo:** remove the one line in `read()`. No stored data changes.

### Step 2. Score the reader we will really ship (one evening, no product change)
Every figure we quote (83 of 98 messages, 0.23 seconds, 49 MB) is Tesseract 5.5.3 on a development computer. The server image installs 5.3.0. A big gap is unlikely if both use the same English data file (GUESS), but nobody has looked.

**When:** one job at a time. Drawn and scripted pictures only, never a real child's.
1. Copy the whole of `leftajar/` to a scratch folder. `measure.ts` overwrites `find/test/fixtures/read.json`, so never run this in place.
2. **Keep the ChromeOS pictures.** If lost, run the scripted evening again.
3. Build the image from `server/Dockerfile`. In it, with no network and the copy mounted, run `nice -n 19 node find/scripts/measure.ts`. Compare `sha256sum` of `eng.traineddata` with the development computer's.
4. In the same container run `read-chat.ts` on the six ChromeOS test pictures.

| Result | Do |
|---|---|
| 80 or more of 98 come through whole | Put the version and score in `find/README.md`. **Stop here** |
| 79 or fewer | Compare the English data files first. If they differ, use the development computer's. If not, try a newer Debian image and measure again |
| Middle time over 3 s, or over 250 MB | Look at the server before changing the reader |

These bars are my choice. **Do not chase the other 15 messages.** One was read perfectly and scored wrong, 4 have only wrong spaces, 10 have a few letters wrong. A parent could follow nearly all of them. PROVEN by the challenge's count.

## Step 3. Only if a real message is lost: a better reader
**Trigger:** in real use of 0.3, a parent sees a message in a picture that is missing from the list, **twice in a month**. Sort each one first:

| What happened | Whose job |
|---|---|
| Never pictured | Not this plan. A minute is a minute |
| Words read, but not listed. A parent's search finds them, if searching is allowed | `linesUnderATime()` in `find/src/messages.ts`. Not a new reader |
| Words or small grey time not read, or read as nonsense | **This step** |

Agents must not open a real child's picture for this. A parent describes the look (site, text size, colours) and the agent draws a made-up copy.

**Pictures to test:** those made-up copies, the six ChromeOS ones, the coloured test set, and the 85 drawn scenes as a check that nothing gets worse. **Try in order. Stop at the first that passes.**
1. **Tesseract as shipped.** This is the mark to beat.
2. **The picture at double size.** Not "nothing new to install": our image has no program that enlarges. `djpeg -scale 2/1` can, from Debian's `libjpeg-turbo-progs`, 358 kB installed. DOCUMENTED ([manual][6], [package][7]). Pipe its output into Tesseract, then halve every `x`, `y`, `width` and `height`. That Tesseract takes this format through a pipe is a GUESS.
3. **The slower English file,** `eng.traineddata` from `tessdata_best`, 15.4 MB ([list][8]). Pass `--tessdata-dir`. Pin its SHA-256 and copy it into the image.
4. **PP-OCRv6 tiny, then small,** through `ppu-paddle-ocr` ([notes][9]). **It must be its own program,** never a library inside the family server. Inside, a hang has no time limit, a crash could take the server down, and its maker's test of an older model peaked at 1,059 MB.

**Interface for 4.** `openPictureReader({ program })` already takes another program. Write a small one, `paddle-read`, that answers `--list-langs` ("eng") and `--version`, takes a JPEG on standard input, and prints Tesseract's 12-column table with one level 5 row for each word and certainty from 0 to 100. Then the 30 second stop, low priority and help-line filter all still apply, with no change to `ocr.ts`.

**Settings that spoil the result if missed.** DOCUMENTED ([notes][9]): `detection.maxSideLength` set to the picture's own width (the default shrinks it, so 12 pixel times become about 9); `minimumConfidence` tried at 0.5 and 0; `noCache: true`; `spaceRecovery` on; one thread; models loaded from files we ship, with the network off, as it otherwise downloads them.

**Pass, all needed:**

| Measure | Bar |
|---|---|
| The lost messages, redrawn | All now in the list |
| Small grey times read, on the ChromeOS and redrawn pictures. Type the true times out by eye first | 9 in 10, and more than Tesseract as shipped |
| Messages a person can follow on the 85 scenes. Somebody who has not seen the originals judges | No fewer |
| A different real word in place of a misspelt one; invented lines | No more |
| 50 drawn pictures on the real server: middle time, peak memory (`/usr/bin/time -v`) | Under 3 s and under 250 MB |

**Undo:** go back to the image before. Words already read stay readable and go with their pictures. **If none passes, keep Tesseract and close this for a year.** Do not trade the server's memory limit for a small gain.

## What needs a parent
1. **Agree the "never".** "The software will not label or describe your child's pictures. You look, and you ask." I suggest yes.
2. **Before step 3 only:** yes to each download (arms 2 to 4), and yes to a timing run on the server.
3. **Google Chat off** and **may you search** are asked elsewhere. Do not ask twice.

## Cost, privacy and child
- **Money:** £0 to buy. Reading costs about 3p of electricity a year at the development computer's speed, 60p at 5 seconds a picture. Both rest on a guessed 15 watts. A 12 GB graphics card would use about £43 a year doing nothing (GUESS).
- **Privacy:** steps 1 and 2 change nothing about what is seen, kept or sent. In step 3 the words still stay at home and go with their picture. The child is told "A computer at home reads the words in the pictures" (`parent/src/words.ts`), and that stays true. Labels or descriptions would need a new notice, and that is one more reason not to have them.
- **Never:** let anything read from a picture move a minute, send an alert or mark a child.

## When to stop, and when to look again
- Stop after step 2 if it passes. That is the likely and good ending.
- Stop step 3 if it needs a second service, a graphics card, Python in the server image, or more than two evenings.
- **Look again if** Chrome lets extensions use its own on-device text reader, or in December 2027 for one thing: an independent test on whole-desktop pictures that counts wrong statements.
- **The one door for describing:** a parent names two real things that the list, the strips and search all missed, and that a description would have caught. Then try a button a parent presses on one strip, on the **parent's own computer**, saving nothing and shown to the child as used. Chrome's [Prompt API][10] takes pictures, but has steep hardware needs, and on ChromeOS needs a Chromebook Plus. DOCUMENTED. Never run it on a child's laptop.

[1]: https://huggingface.co/gojiberries/piedomains-image
[2]: https://educationaldatamining.org/edm2026/proceedings/2026.EDM.short-papers.246/2026.EDM.short-papers.246.pdf
[3]: https://cdn.amazon.science/22/c4/5f90abc14ef6b4518ad3e1025112/scipub-approval152129-46367935-do-vlms-read-or-rewrite.pdf
[6]: https://raw.githubusercontent.com/libjpeg-turbo/libjpeg-turbo/main/doc/djpeg.1
[7]: https://packages.debian.org/bookworm/libjpeg-turbo-progs
[8]: https://api.github.com/repos/tesseract-ocr/tessdata_best/contents/
[9]: https://raw.githubusercontent.com/PT-Perkasa-Pilar-Utama/ppu-paddle-ocr/main/README.md
[10]: https://developer.chrome.com/docs/ai/prompt-api
