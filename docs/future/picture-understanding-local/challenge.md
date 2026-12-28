# Challenge: sorting and describing pictures on home hardware

22 December 2026. Challenges `research.md` in this folder. Nothing was built, downloaded as a program, or tested. I opened web pages, read our code, and did small sums: a count over readings saved earlier (`find/test/fixtures/read.json` and `scenes.json`), and the electricity table.

**PROVEN** = read in our own files, or counted from them. **DOCUMENTED** = I opened the source. **GUESS** = needs a test. Web pages were all read on 22 December 2026.

## Verdict

**The main advice stands.** Do not build picture sorting. Do not build descriptions. Buy nothing. Keep Tesseract. I tried to break these and could not.

**The one test it recommends should not be run as written.** It leaves out a setting that would spoil the result, it treats the rival as easy to fit when it is not, and it scores the wrong pictures. Most of the "lost" messages it hopes to rescue can already be read by a parent.

**Do this instead, in order:**

1. Finish the message list fixes in `swarm/tune/11a.md` (known names, and a note on games). They cost nothing to run and aim at the losses seen in real ChromeOS.
2. Refuse odd-shaped pictures before Tesseract opens them (section 5). A few lines.
3. Try two free Tesseract changes (section 8).
4. Try PP-OCRv6 only if those leave a real message unread.

## 1. The 15 "lost" messages are mostly not lost

The research says 15 of 98 messages do not come through whole, and sets a bar of "at least 8 more". I repeated the count and got 83 and 15. Then I looked at what was read for each. PROVEN.

| What happened | How many | Example |
|---|---|---|
| Every word read correctly, but another column's line fell between its two lines | 1 | "nobody would even notice if you moved" then "school" |
| Only the spaces are wrong | 4 | "ITWORKS", "ican do the title", "stupidanswer", "idiot" |
| A few letters wrong or missing | 10 | "yOu ar3 a lOs3r and every1 knOws it", "yesl! love you", "my pan has a book" |

- "whose tum is it" is one message in two pictures, so it counts twice.
- The first row is the most serious message in the set. **It was read perfectly and scored as a failure.** Our scoring joins all lines from top to bottom. A perfect reader feeding the same scorer would probably fail it too. So the most anyone can gain is about 14, and "8 more" means more than half of that.
- In my judgement a parent would understand nearly all 15. The weakest is "bring tint" for "bring it in!".
- Words read from pictures are never marked by the word list (`find/README.md`). So exact spelling helps search and little else.
- The README's word "garbled" is too strong for these two spelling tricks. The research repeats the worry without looking.

**The step 7 rule would fail Tesseract too.** It says "s t u p i d" must come out as written. Tesseract already gives "stupidanswer" and "idiot". That is easier for a person to read, and no worse for search if search matches parts of words. "None corrected" needs to mean "no different word", not "same spaces".

## 2. "It fits our code" is wrong

The research calls it "one reader file". PROVEN by reading, unless marked:

| | Tesseract today | PP-OCRv6 through `ppu-paddle-ocr` |
|---|---|---|
| Where it runs | Its own small program | Inside the family server, unless we write a separate program |
| Priority | Lowest, set in `ocr.ts` | Same as the server |
| If it hangs | Stopped after 30 seconds | Nothing stops it |
| If it crashes | One picture says "could not read" | The server goes down with it (GUESS: usual for native code) |
| In the image | One Debian package | The image copies only bundled files, so native parts would need a new step |
| Size on disk | Small | Its engine is about 258 MB by the README, or 308 MB unpacked for all systems. DOCUMENTED ([README](https://raw.githubusercontent.com/PT-Perkasa-Pilar-Utama/ppu-paddle-ocr/main/README.md), [npm](https://registry.npmjs.org/onnxruntime-node/latest)) |
| Memory | About 49 MB | The README's own test peaked at **1,059 MB** reading 16 pictures one after another. DOCUMENTED |

Read that memory figure with care: an older model, a different runtime (Bun) and an Apple M1. PP-OCRv6 small may use less or more. But the family server is limited to 1 GB in all, and its own notes say four large uploads at once took 465 MB (`trial/deploy/family.yaml`). **Even the research's 500 MB pass mark would leave almost nothing.** The research did not look at this limit.

It would also put a new native package in the server, beside the picture key. The wrapper has one named keeper on npm. DOCUMENTED ([npm](https://registry.npmjs.org/ppu-paddle-ocr/latest)). The research names the traps of downloading models and of Alpine Linux, but not these.

If it is ever used, it must be a separate program that is started, limited and stopped just as Tesseract is.

## 3. Three settings the test leaves out

All DOCUMENTED in the same README:

1. **It shrinks the picture first.** The default, `maxSideLength: "auto"`, looks for text at three quarters of the longest side. Our 1366 wide picture becomes about 1025. The README warns that text below about 10 pixels after shrinking stops being found. Our times are 12 pixels, so about 9. **The rival would be tested half blind.** Set `detection.maxSideLength` to the picture's own width, then also try double.
2. **It throws away lines it is unsure of** (`minimumConfidence: 0.5`). Odd spellings may be the ones it doubts (GUESS). Record results at 0.5 and at 0.
3. **It keeps results in a cache** unless `noCache: true`. What I read does not say whether that is memory or disk. These are a child's private words, so turn it off.

## 4. The test aims at the wrong pictures

- The losses that hurt were seen in the scripted ChromeOS evening. The serious chat was **read correctly** six times, then dropped because the small grey time beside it was not read (`screens-vm-run.md`, finding 1). The drawn set does not show this.
- The drawn set already reads 16 of 17 game messages. It has no coloured words on busy pictures.
- So the pictures worth testing are the ChromeOS ones and the 12 coloured scenes in `tune/1b.md`. **The score that matters is "was the time read, and was the message listed", not "is every letter exact".**

**This is also the best case for the rival, and the research missed it.** A reader that sees small grey times would fix the worst loss at its source. But the known-names change already recovers 24 of 26 on drawn pages, with nothing to install. Do that first.

## 5. The version warning is half right, and misses the real reason to care

**Less worry about accuracy.** Tesseract's reading depends mainly on its English data file. Homebrew ships `tessdata_fast` 4.1.0 ([formula](https://raw.githubusercontent.com/Homebrew/homebrew-core/master/Formula/t/tesseract.rb)) and Debian's language package is also 4.1.0 ([Debian](https://sources.debian.org/api/src/tesseract-lang/)). DOCUMENTED. So a large gap between 5.3.0 and 5.5.3 is unlikely. GUESS. Check with `sha256sum` on both files. A Mac's copy should start `7d4322bd` if it came from Homebrew's present formula.

**More worry about safety.** Tesseract published a group of security notices on 26 November 2026, fixed in 5.5.5. The research does not mention them.

- Some concern the way we use the reader. No way to take over the computer was shown. DOCUMENTED.
- Whether anything we accept can reach them is a GUESS.
- **Moving to "trixie", as the research suggests, does not fix this.** It carries 5.5.0, which is affected by version number unless Debian adds the fixes itself. Debian also lists both bookworm and trixie as still open to earlier 2026 faults, many of which need a tampered data file and so do not concern us ([tracker](https://security-tracker.debian.org/tracker/source-package/tesseract)). DOCUMENTED.
- **The fix already planned (NF15 in `FIX-QUEUE.md`) does not go far enough.**

**Change to NF15:** check the size given in the JPEG header before Tesseract is started, and refuse anything that no real screen is near, or that cannot be read. Answer `could-not-read`. **Test first:** such headers are refused, and a large real screen size is accepted. This is low risk and belongs with 0.3, before the reader is turned on.

Tesseract running as its own program with a 30 second stop already limits the harm. That is another reason not to move reading inside the server.

## 6. Evidence that is weaker, or different, than stated

| Claim | What I found |
|---|---|
| "Nobody I found has compared the two on screenshots of small text" | Fair for small text. But one independent test used 100 web pictures that "often include screenshots": PaddleOCR got 0.579 of words, Tesseract 0.168. DOCUMENTED ([arXiv 2506.17185](https://arxiv.org/pdf/2506.17185), table 7). An older PaddleOCR, and messy pictures, so not our case. **It favours the rival and should have been shown** |
| PP-OCRv6 small reads printed English 93.3% correctly | True in table 6. The same paper has a second English test, table 11, where small gets **86.3%** and tiny 77.3%. The older English-only model gets 86.0%. DOCUMENTED ([paper](https://arxiv.org/html/2606.13108)). An unlucky omission |
| The paper has a "screen" score, "do not treat it as ours" | Sensible, but the number was left out: small **79.7%**, tiny 71.2%. Look-alike characters: small **64.1%**. DOCUMENTED, table 6. The test is mostly Chinese, so it is only a hint that "l0s3r" may stay hard (GUESS) |
| "83% of descriptions accurate", from "1.12 million screenshots" | The 83% comes from five groups of ten pictures: **50 pictures**. The four experts are among the paper's own authors. DOCUMENTED ([arXiv 2504.16323](https://arxiv.org/pdf/2504.16323v1)). "About one in six wrong" is too thin to lean on in either direction |
| More than one in five homework flags wrong | True, but the model is LLaVA-Video 7B, an older one. DOCUMENTED ([EDM 2026](https://educationaldatamining.org/edm2026/proceedings/2026.EDM.short-papers.246/2026.EDM.short-papers.246.pdf)). Newer ones may do better. The argument that survives is that the software cannot know what was set |
| Picture models "correct" bad spelling | True for general models. **It skips a middle kind:** small models made only for reading. GLM-OCR lost 1.6 points and PaddleOCR-VL 2.9 on the hardest set, against 12 to 14 for general ones. DOCUMENTED ([study](https://cdn.amazon.science/22/c4/5f90abc14ef6b4518ad3e1025112/scipub-approval152129-46367935-do-vlms-read-or-rewrite.pdf), table 3). Still too heavy for this server without a graphics card (GUESS), so the answer does not change |
| A page can talk to the model, 41% to 48% | The figure is right. But that model gave in to plain typed text just as often, 48.9%. DOCUMENTED ([arXiv 2604.12371](https://arxiv.org/html/2604.12371v2), table 1). It shows a model that refuses little, not that pictures fool it |
| Tesseract 4 wants dark text on light, version 5 unknown | The 5.3.0 code tries a line again with colours swapped when it is unsure of it. DOCUMENTED ([source](https://raw.githubusercontent.com/tesseract-ocr/tesseract/5.3.0/src/lstm/lstmrecognizer.cpp)). So dark themes may be less of a problem than feared. Finding the lines in the first place is still untested |

## 7. What it missed

**Chrome's own built-in model.** The research looked for Chrome's text reader but not this. Chrome's [Prompt API](https://developer.chrome.com/docs/ai/prompt-api) (updated 21 October 2026) works in extensions, runs on the device, and accepts pictures. On ChromeOS it needs a **Chromebook Plus**, 22 GB of free space, and either 16 GB of memory with four processor cores or a graphics chip with more than 4 GB. DOCUMENTED.

- It is out of reach on the cheap Chromebook used as our stand-in, an Intel N4020 with two cores (`tune/2b.md`).
- It removes the "hardware" argument on a Chromebook Plus, and perhaps on a parent's own computer. GUESS.
- **Still no.** It would spend a child's laptop on judging the child, and the accuracy and trust arguments are untouched. Whether it works for a managed child's account is unknown.
- Add it to "when to look again". If a parent ever wants "describe this strip", the parent's own computer could do it with nothing stored and no server. That is a better first try than a graphics card.

**Some facts about the server were already in our files.** The research says they are missing. The processor type is, but the pod's limits are one processor core and 1 GB. Timings must be taken on the machine really used.

**Column mixing.** Section 1's worst case is a page layout problem. Joining lines that share a left edge and sit close together would mend it for any reader. Whether the message list already copes is for whoever owns `messages.ts` to test: use `pile-on-30s`.

## 8. The test to run instead

One job at a time. In a scratch copy, never the product. Any download needs a parent's yes first.

**Pictures**

- A: the pictures from the scripted ChromeOS evening. Start with the five that `11a.md` names: `p-1714-0.jpg`, `p-1717-0.jpg`, `p-1718-0.jpg`, `p-1719-0.jpg`, `p-1630-0.jpg`.
- B: the 12 coloured scenes from `tune/1b.md`.
- C: the 85 drawn scenes, only to check nothing gets worse.

**Arms, cheapest first. Stop at the first that passes.**

1. Tesseract as the server image installs it.
2. The same, picture doubled in size.
3. Arm 1, with the slower `tessdata_best` English file. The maker calls it the most accurate. DOCUMENTED ([data files](https://tesseract-ocr.github.io/tessdoc/Data-Files.html)).
4. **Only if 1 to 3 all fail:** PP-OCRv6 tiny and small, as a separate program, with section 3's settings and one thread. Include tiny, because the package's own guide suggests it for screenshots.

**Do not bother turning off Tesseract's word lists.** The maker's guide suggests it for odd spellings, so it is tempting. But in the source, the kind of model we use builds its own word list and takes only the "user words" settings from us, so `load_system_dawg` and `load_freq_dawg` never reach it. DOCUMENTED by reading ([5.3.0 code](https://raw.githubusercontent.com/tesseract-ocr/tesseract/5.3.0/src/lstm/lstmrecognizer.cpp), `LoadDictionary`; the main branch is the same). Not run.

**Count, on A and B**

| Measure | Pass |
|---|---|
| Small grey times read | At least 9 in 10 |
| Messages on screen that reach the list, with the `11a` changes in | More than arm 1, by at least 3 |
| Messages a person can understand from what was read | No fewer than arm 1 on set C. Someone who has not seen the originals judges |
| A different real word put in place of a misspelt one | No more than arm 1 |
| Time for one picture, one core, on the machine really used | Middle under 3 seconds |
| Peak memory, reader only (`/usr/bin/time -v`) | Under 250 MB, or raise the pod's limit first and say so |

**If arm 1 already lists everything on A once the `11a` changes are in, stop.** Close the subject until a real message is missed on a real Chromebook.

## 9. What I checked and found sound

- The addresses-beat-pictures figures: 50% against 82% ([card](https://huggingface.co/gojiberries/piedomains-image)). One person's test, as the research says.
- PP-OCRv6 timings, and the 88.2% "did not make words up" score.
- Frigate's advice against running such models on a processor.
- 0.48 for the 70-billion model on bullying roles.
- 32.69p a unit without VAT ([Ofgem](https://www.ofgem.gov.uk/news/changes-energy-price-cap-between-1-january-and-31-march-2027)), the Mac mini's 4 W, and the electricity sums, which I worked out again.
- Immich's speeds, the SmolVLM2 half second, the igllama speeds, the N100 box's watts, RapidOCR's change of default, and Debian's Tesseract versions.
- Google's archived Coral driver.
- Chrome's text reader exists on ChromeOS. I also found no way for an extension to use it, but I did not search all of Chrome's code.

## 10. Not checked

- I did not open the Apple forum thread (it asked for a security check), the Register article, the Pi and Jetson pages, any price, the PaddleOCR licence and model card, or the Qwen, Gemma and LFM model cards.
- Nothing about speed or memory on the home server is known. Every figure for it is still a GUESS.
- Whether a real Google Doc reads as well as a drawn one. That matters more than any choice of reader.
