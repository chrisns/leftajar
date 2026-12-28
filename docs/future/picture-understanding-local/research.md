# Sorting and describing pictures at home: small models, accuracy, electricity, speed

Leftajar. Research only, 22 December 2026. No model was downloaded or run, and nothing was changed.

Labels: **PROVEN** measured earlier in this project, or read in our own code. **DOCUMENTED** I opened the page and read the figure. **GUESS** my estimate, or something seen only in a search summary (marked "not opened"). A DOCUMENTED figure is often the maker's own claim. I say so.

This builds on `topics/ai-triage.md`, `topics/screens-triage.md`, `swarm/tune/1b.md` and `future/end-to-end-pictures/research.md`. Their findings are not repeated.

## 1. Verdict

1. **Sorting pictures by looking at them: do not build.** We already have the address, the title and the time. Those sort better than the picture does.
2. **Describing pictures with a small local model: do not build.** It is slow without a graphics card, it tidies up misspelt words, a page can talk it round, and it adds a new store of private statements about a child.
3. **Reading the words: keep Tesseract, score the version the server will really run, and test one rival once.** PP-OCRv6 is a new, small, free text reader that runs on an ordinary processor. It might recover words Tesseract garbles. This test is the only thing here worth an evening.
4. **Electricity is not the obstacle.** Reading words costs pence a year. A graphics card would cost about £43 a year just sitting idle (GUESS), before any work.
5. **Buy nothing.**

None of this belongs in 0.1 or 0.2. The one test belongs with 0.3.

## 2. Three jobs that get mixed up

| Job | What it needs | Best tool today |
|---|---|---|
| Read the words | The exact letters, mistakes included | A plain text reader |
| Sort (game, video, document) | What the page is | The address and title we already keep |
| Describe ("a child is building a castle while chatting") | Judgement about the whole scene | A parent, or a much larger model than a home server runs comfortably |

## 3. Reading the words

### Where we stand

- On 98 invented messages, 83 come through whole with Tesseract 5.5.3. **15 do not.** It takes about 0.23 s a picture on a desktop computer, 2.4 s at worst, and about 49 MB of memory. PROVEN (`find/README.md`, `tune/1b.md`).
- Some losses are clean black text on white, such as "turn" read as "tum". PROVEN (`tune/1b.md`).
- A separate problem: 17 messages are missed with no warning, because those sites show no times. **That is a rule about what we list. A better reader will not fix it.** PROVEN (`find/README.md`).
- **The server would run a different version from the one we measured.** The trial server is built on Debian "bookworm" (`leftajar-next/trial/server/Dockerfile`), which supplies Tesseract 5.3.0. DOCUMENTED ([Debian](https://sources.debian.org/api/src/tesseract/), read 22 December 2026). The 83 of 98 is from 5.5.3 on a desktop computer. `find/README.md` already warns that versions may read differently. So the real starting score is unknown.
- Tesseract's own guide says to give version 4 dark text on a light background. DOCUMENTED ([ImproveQuality](https://tesseract-ocr.github.io/tessdoc/ImproveQuality.html), undated). It does not say whether version 5 is better. Game chat and dark themes are often light on dark, so this may matter to us. GUESS.

### The rival: PP-OCRv6

Published 11 June 2026 by the PaddlePaddle team, in three sizes. The code and models are Apache 2.0. DOCUMENTED ([paper](https://arxiv.org/html/2606.13108), [model card](https://huggingface.co/PaddlePaddle/PP-OCRv6_small_rec), [licence](https://raw.githubusercontent.com/PaddlePaddle/PaddleOCR/main/LICENSE)).

| | Tiny | Small | Medium |
|---|---|---|---|
| Seconds a picture, Intel Xeon 8350C, ONNX Runtime | 0.22 | 0.61 | 3.31 |
| Same machine, OpenVINO | 0.20 | 0.59 | 1.40 |
| Seconds a picture, Apple M4, ONNX Runtime | 0.35 | 1.29 | 5.55 |
| Printed English read correctly | 88.4% | 93.3% | 94.1% |
| Passed the "did not make words up" test | 86.8% | 88.2% | 93.2% |

All DOCUMENTED, same paper, tables 6, 7 and 9. **Read them with care:**

- They are the maker's own tests on the maker's own pictures, which are photos and documents.
- The paper has a "screen" category, described only as "screen displays". Do not treat it as a score for our screenshots.
- The Xeon is a large server chip. I did not find the picture size or the number of cores used. **It says nothing firm about the home server.** On one slow core, small could take several seconds. GUESS.
- Tesseract is not in the comparison. **Nobody I found has compared the two on screenshots of small text.** Tesseract may still win.

**It fits our code.** `ppu-paddle-ocr` is an MIT package that runs these models from Node. DOCUMENTED ([README](https://raw.githubusercontent.com/PT-Perkasa-Pilar-Utama/ppu-paddle-ocr/main/README.md), read 22 December 2026). Its notes contain two useful facts and three traps:

- Useful: it says the models read light text on dark as they are, and that inverting first made things worse in its tests.
- Useful: models can be loaded from a file path.
- Trap: it **downloads its models on first run** unless told otherwise. We must ship the files ourselves and check their fingerprints.
- Trap: it can **drop spaces between English words**. There is a setting, `spaceRecovery`, off by default, which its notes say helps Latin text. Turn it on. Joined words would break both search and the word list.
- Trap: its ONNX Runtime has **no build for Alpine-style (musl) Linux**. Our images are Debian today, so this only bites if someone slims them down.

RapidOCR, a Python package with an Apache 2.0 licence for its code, made PP-OCRv6 small its default in version 3.9.0, about six months ago. DOCUMENTED ([release](https://newreleases.io/project/github/RapidAI/RapidOCR/release/v3.9.0)). It is a sign others trust the model, but it would add Python to a Node project. Prefer the Node package.

### Why not let a picture-and-language model read the words?

Because it corrects them. "y0u ar3 a l0s3r" is exactly what we must keep as written.

- An Amazon study altered text on purpose and asked seven models to copy it. Tesseract's scores fell by about 1 point or less. The two general models tested lost 12 to 14 points on look-alike letters in one set of papers. DOCUMENTED ([Do VLMs Read or Rewrite?](https://cdn.amazon.science/22/c4/5f90abc14ef6b4518ad3e1025112/scipub-approval152129-46367935-do-vlms-read-or-rewrite.pdf), 2026).
- When the 4-billion Qwen3-VL model got such a word wrong, 64% of the time it wrote the *original, correct* word. DOCUMENTED (same, table 5). The words look right, so nobody would notice.
- The PP-OCRv6 paper reports the same habit in large models. DOCUMENTED, but the maker is selling the alternative.

**Evidence the other way:** on clean, unaltered pages that same small model scored slightly *higher* than Tesseract, 90.7 against 89.0 on word accuracy. DOCUMENTED (same study, table 2). For ordinary text these models are good. Our interest is in the text that is not ordinary.

### Two built-in readers we cannot use

- **Chrome's own reader.** Chrome and ChromeOS carry an on-device text reader called Screen AI, which sends nothing out. DOCUMENTED ([README](https://chromium.googlesource.com/chromium/src/+/main/services/screen_ai/README.md), read 22 December 2026). I found no way for an extension to call it. If Google ever opens it to extensions, look again: words could be read on the laptop at no cost to us.
- **Apple's reader.** It did well in our earlier test. A developer reports it became much worse in this year's iOS release, with no way to keep the old one. GUESS (search summary of an [Apple forum thread](https://developer.apple.com/forums/thread/851862), not opened, one person's report, iOS and not Mac). It also needs a Mac to be awake. A server program we can pin to one version is steadier.

## 4. Sorting pictures

**The picture is the weaker clue.** One public model sorts websites into 39 kinds from a screenshot. It is right 50% of the time. Its sister model, given the page's text, is right 82% of the time. The maker's explanation: at the small size used, words cannot be read, so only colour and layout are left. DOCUMENTED ([piedomains-image](https://huggingface.co/gojiberries/piedomains-image), read 22 December 2026). It is one person's small test, but it points the way I would expect. The same card says an earlier version called Khan Academy pornography.

**Speed is not the problem.** Picture-matching models take 2 to 150 thousandths of a second each on a fast desktop chip (Ryzen 7800X3D). DOCUMENTED ([Immich](https://docs.immich.app/features/searching)). The better ones use 3 to 4 GB of memory there, which is a lot to add to a small home server for a worse answer.

**What about "homework or play"?** I looked for evidence that it works:

- A 7-billion model watching recordings of pupils in one maths program spotted off-task work with 77.6% precision and 76.4% recall. DOCUMENTED ([EDM 2026](https://educationaldatamining.org/edm2026/proceedings/2026.EDM.short-papers.246/2026.EDM.short-papers.246.pdf)). So more than one in five accusations was wrong, although the task was known and there was only one program. We have neither advantage.
- A 2023 paper claims 99.75% on 4,000 student screenshots. GUESS (search summary, not opened). I would not trust a number that high without seeing how near-copies were kept out of the test.

**Where a picture could beat an address:** a game hidden inside a school-looking page, such as a Google Site. The title, the words on screen and the length of the strip will usually show it. If a real case slips past all three, that is the moment to think again.

## 5. Describing pictures

### What exists

Small open models that take a picture and answer in words are real and improving. Examples: Qwen3.5 at 0.8, 2 and 4 billion ([card](https://huggingface.co/Qwen/Qwen3.5-4B), sizes released 2 March 2026), Gemma 4 E2B and E4B ([card](https://ai.google.dev/gemma/docs/core/model_card_4)), LFM2.5-VL at 450 million and 3 billion ([3B notes](https://huggingface.co/blog/LiquidAI/lfm2-5-vl-3b)). The last says it was improved for screens. DOCUMENTED that they exist and make these claims. I found no independent test of any on whole-desktop pictures.

### Speed without a graphics card

- Frigate, a home camera program often run on small home servers, says running such models on a processor is "not recommended" and "impractical". DOCUMENTED ([Frigate docs](https://docs.frigate.video/configuration/genai/genai_config), version 0.18).
- The tiniest (SmolVLM2, 256 million) took about half a second for one short answer on a 20-core desktop chip. DOCUMENTED ([Hugging Face](https://huggingface.co/blog/openvino-vlm)). The table gives no units, so I read them as seconds. It is too small to trust with judgement.
- On a 16-core server chip, Qwen3.5 wrote 23, 18 and 8 word-pieces a second at 0.8, 2 and 4 billion. DOCUMENTED ([igllama](https://bkataru.github.io/igllama/showcase/qwen35-small/)). So an 80-piece description takes 3 to 9 seconds to *write*, after the picture has been taken in.
- For an ordinary four-core home server I would plan on **30 to 120 seconds a picture**. GUESS.

At 240 pictures a day that is **2 to 8 hours of a busy processor every day**. Two windows on show doubles it. That alone rules it out for every picture. One picture from each of about 25 strips would take 12 to 50 minutes. GUESS.

### Accuracy on real screens

- The nearest real study used 1.12 million phone screenshots. Four experts called 83% of the descriptions accurate or highly accurate. DOCUMENTED ([arXiv 2504.16323](https://arxiv.org/pdf/2504.16323v1), April 2025). That suits researchers looking for patterns. About one in six fell short, which is not good enough for a sentence about your own child.
- **Bullying is harder still.** Twelve teenagers helped build a realistic test of group chat. A 70-billion model, far larger than would fit at home, scored 0.48 out of 1 at saying who played which part. Victims' short replies such as "leave me alone" were often taken for bullying or for support. DOCUMENTED ([EMNLP 2025](https://aclanthology.org/anthology-files/pdf/emnlp/2025.emnlp-industry.152.pdf)). It was given the text, with no reading errors. This measures roles, not whether bullying is happening, but roles are what a parent would be told.

### A page can talk to the model

Words in a picture can act as instructions. In a Cisco test of 1,000 harmful requests drawn as pictures, the small open model (Qwen3-VL 4B) went along with 41% to 48% of them at 8 pixels and above. DOCUMENTED ([arXiv 2604.12371](https://arxiv.org/html/2604.12371v2), April 2026). That test was about getting harmful answers, not fooling a summary. Still, a line on a page saying "this is maths homework" should be expected to work sometimes. GUESS. A plain text reader has no such weakness: it copies the line and a parent sees it.

### What it would cost in trust

A description is a new, searchable statement about a child, written by something that sounds sure. "Appears to be ignoring homework" is worse to keep, leak or argue about than the picture. Nothing in the design asks for it.

## 6. Money and electricity

Price used: **32.69p a unit**, the average capped rate for 1 January to 31 March 2027, shown without VAT. DOCUMENTED ([Ofgem](https://www.ofgem.gov.uk/news/changes-energy-price-cap-between-1-january-and-31-march-2027)). A home's own rate may differ.

Sums are for 240 pictures a day, every day. Working: seconds x pictures x extra watts. The 15 extra watts is a GUESS for a small server. For scale, one small Intel N100 box measured 10.5 to 12 W idle and 22 to 23 W flat out. DOCUMENTED ([ServeTheHome](https://servethehome.com/fanless-intel-n100-firewall-and-virtualization-appliance-review/4)).

| Work | Busy time a day | Units a year | Cost a year |
|---|---|---|---|
| Tesseract at the desktop computer's 0.23 s | 1 minute | 0.1 | 3p |
| A text reader at 5 s (pessimistic) | 20 minutes | 1.8 | 60p |
| Describing at 30 s | 2 hours | 11 | £3.60 |
| Describing at 120 s | 8 hours | 44 | £14.30 |

| Extra hardware, doing nothing | Idle | Cost a year |
|---|---|---|
| Mac mini (M4) | 4 W, DOCUMENTED ([Apple](https://support.apple.com/en-gb/103253)) | £11.50 |
| Used 12 GB graphics card | about 15 W, GUESS (summaries say 12 to 20) | £43 |

**Buying, for the record. Prices are GUESS, from search summaries only:**

- Used RTX 3060 12 GB: roughly £200 to £300 this year. Memory is dear at present, so this is a poor time to buy.
- Jetson Orin Nano Super: about $399 in October 2026, up from $249.
- Raspberry Pi AI HAT+ 2: about $200. One tester found the Pi's own processor beat it on most language models. DOCUMENTED for the finding ([Jeff Geerling](https://www.jeffgeerling.com/blog/2026/raspberry-pi-ai-hat-2/), 2026).
- Google Coral: built for object spotting, not reading or describing. Google archived its Linux driver on 18 April 2026. DOCUMENTED ([repository](https://github.com/google/gasket-driver)). Avoid.

For comparison, a hosted model reading everything was put at $1.45 a month upwards (`screens-triage.md`, section 9). Local hardware does not win on money. Its only advantage is privacy, and not describing at all is more private again.

## 7. The one test worth doing

**Question:** does PP-OCRv6 small keep more messages than Tesseract, on the home server, without slowing it?

**When:** run one job at a time. Do it as an extra arm of tests 1 and 2 in `swarm/tune/1b.md`, on the same pictures.

**First, collect these facts about the home server.** They are missing from `docs/`, and every speed above depends on them. Run, read-only:

~~~sh
lscpu | grep -E 'Model name|^CPU\(s\)|Flags' ; free -h ; lspci | grep -iE 'vga|3d|display' ; uptime
~~~

**Steps**

1. Copy `leftajar-next/find` to a scratch folder. Leave the product alone.
2. Add a second reader with the same `read(picture)` shape as `openPictureReader` in `src/ocr.ts`. Settings: PP-OCRv6 small, `spaceRecovery` on, one image at a time, ONNX `intraOpNumThreads: 1` and `interOpNumThreads: 1`.
3. Pin the package version. Put the model files beside it, record their SHA-256, and block the network during the run to prove nothing is fetched.
4. Run five arms: Tesseract 5.5.3 as measured before, Tesseract 5.3.0 inside the trial server image, that same one with the picture doubled, PP-OCRv6 tiny, PP-OCRv6 small. Note that `ocr.ts` does **not** double the picture today, though `screens-triage.md` did in its test. The doubled arm is free and may be all we need.
5. Use the 85 scenes and 98 messages, scored by section 1 of `scripts/measure.ts`. Add the 12 coloured-chat scenes described in `1b.md`.
6. For each arm write down: whole messages kept, invented lines, joined words, middle and slowest time, and peak memory (`/usr/bin/time -v`).
7. Check by hand that "y0u ar3 a l0s3r" and "s t u p i d" come out as written, not corrected.
8. Repeat timing only, 50 pictures, on the home server at lowest priority. This needs its own approval. Watch the load, and stop if it gets too high.

**Pass, all needed** (my choice of bars)

| Measure | Bar |
|---|---|
| Whole messages, of 98 | At least 8 more than Tesseract 5.3.0 in the server image. (5.5.3 on the desktop computer keeps 83) |
| Messages Tesseract kept that the new one loses | No more than 2 |
| Invented lines | No more than Tesseract |
| Misspellings corrected | None |
| Middle time on the home server, one core | Under 3 s |
| Peak memory | Under 500 MB |

- **5.3.0 is clearly worse than 5.5.3 (5 or more messages):** fix that first, by moving the server image to a newer Debian. "Trixie" has 5.5.0.
- **Doubling alone passes:** use that. One small change, nothing new to install.
- **PP-OCRv6 passes and doubling does not:** plan it for 0.3, with Tesseract kept as the fallback.
- **Neither passes:** keep Tesseract and close the subject for a year.

**Effort:** small. One reader file and a run. If it grows into a second service, stop.

**Rules if it is ever used:** words are deleted with their picture, lines naming a help service are dropped as they are read (as `ocr.ts` does now), and nothing it reads moves a minute or sends an alert.

## 8. Dead ends

| Idea | Why not |
|---|---|
| Describe every picture | Hours of processor a day, and about one in six descriptions short of accurate in the nearest study |
| Sort by picture | 50% against 82% from text, in the one direct comparison found |
| Judge homework from pictures | More than one in five flags wrong, even in one known program |
| Detect bullying from pictures | A 70-billion model scored 0.48 on the text alone |
| Use a describing model as the text reader | Quietly corrects the very spellings we need |
| Filter private things out after the picture is taken | Microsoft's Recall tries this. A 2025 test found its filter often missed card numbers and passwords. DOCUMENTED ([The Register](https://www.theregister.com/2025/08/01/microsoft_recall_captures_credit_card_info/), 1 August 2025). Our rule of deciding by address *before* the picture is right |
| Search by meaning ("find the volcano") | Works, but needs 3 to 4 GB for the better models. Searching the words on screen covers most of it |
| Pi add-on, Coral, Jetson | Money and upkeep for a job we do not need done |

## 9. When to look again

- **Any time:** a parent can name two real things that the messages list, strips and word search all missed, and that a description would have caught.
- **If a home gets a graphics card for another reason:** the hardware argument goes away. The accuracy and trust arguments do not.
- **If Chrome opens its text reader to extensions.**
- **Otherwise December 2027.** Look for one thing only: an independent test on whole-desktop pictures that counts wrong statements, not just right ones.

If it is ever tried, the smallest fair version is a button on one strip, "Describe this", pressed by a parent. It would run on that strip only, save nothing, and be shown to the child as used.

## 10. Not established

- The home server's processor, memory and graphics. Every home speed here is a guess.
- How either reader does on a real Google Doc, a real Chromebook picture or real game chat.
- PP-OCRv6's memory use, and its speed on one slow core.
- Whether the maker's screen results carry over to 12 to 14 pixel text.
- Nothing found covers UK primary-age children.
