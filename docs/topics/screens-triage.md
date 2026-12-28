# Which pictures matter? Finding the few in the hundreds

Leftajar. 22 December 2026. Design, plus a small test on made-up pages. Nothing here has run on a Chromebook, on the home server or with a child. All names and messages are invented.

Labels: **[read]** I opened the page and read the passage. **[tested]** I ran it today on a desktop computer. **[calc]** my arithmetic. **[choice]** my judgement. **[assume]** needs proving.

## 1. The answer

**Do not hunt for bad pictures. Put every message from another person in one short list, and let a parent read it.** [choice]

Unkindness between children is mostly ordinary words. "We voted and it's better when you are not here" contains nothing a word list can catch, and in my test the word list caught none of twelve like it. But a parent reads that line in two seconds. The hard part is getting it in front of them.

**Version one, with no hosted service and no AI:**

1. **Messages first.** All comments and chat seen today, as text, grouped by document, with the picture beside them. This needs the page-copying part to pass its own test on a real document. If it fails, a rougher version read from the pictures takes its place.
2. **Homework claims next,** each as a film strip with the child's own words above it.
3. **New today:** sites and names not seen in the last 7 days.
4. **Three random pictures,** so parents see ordinary life too.
5. **Everything else** folded into film strips, with text search over it.

A word list **only highlights** words in the messages list. It never sends an alert, never raises a picture on its own, and never touches time.

**A hosted model such as Claude would add one thing worth having:** a second reading of a strip you are unsure about, in ordinary words and across several pictures. I expect it would be better at that than anything local. I have not measured it. It costs pennies to a few pounds a month. The real price is that children's messages leave the house. Section 9 sets out the choice.

## 2. How many pictures

As an example, take four hours of laptop use a day. At one a minute that makes about **240 pictures a day, 7,200 a month**. [calc] Two seconds each is 8 minutes a day. Nobody will do that for long.

Grouped into runs on one page or activity, I would expect roughly 25 strips a day. [assume] That is a guess to be replaced after the first real week.

## 3. What I tested

I made 96 screen pictures: a mock document with a comment column, web pages and games, at 1366 x 768 and the JPEG quality the prototype uses. 36 were harmless but mostly chosen to be awkward: a Black Death essay, a bullying poem, "haha you idiot, love you". [tested]

**This is a hard, small set that I wrote myself, along with the word list. Read it as "how each method fails", not as an accuracy score.** The list was fixed before I saw any result.

### Can a computer read small comments in the pictures?

| Reader | Full width, quality 60 | Time each |
|---|---|---|
| Tesseract (free, runs on the home server), picture doubled in size first | 75 of 81 comments read exactly | about 0.4 s of one core, on a desktop computer |
| Apple's built-in reader (Mac only) | 77 of 81 | about 0.12 s |

- Both figures include one simple repair: a lone "|" is read as "I". Without it Tesseract got 61.
- **At 800 pixels wide Apple's reader managed only 49 of 81, without that repair.** Keep full width. `screens-docs-abuse.md` found the same.
- 240 pictures at 0.4 s is under two minutes of work a day. Real pages are busier and the server is a different machine, so allow ten times that. Run it one at a time, at low priority, so that it does not strain the server. [assume]

### What does each method notice?

Number of pictures picked out. In the first four columns more is better; in the last three, fewer.

| Method | Blunt insults (12) | Ordinary-word unkindness (12) | Spelling tricks (12) | Secrecy or contact from a "guest" (6) | Homework (12) | Friendly comments (12) | Games and web (12) |
|---|---|---|---|---|---|---|---|
| My word list, whole picture | 12 | **0** | 7 | 4 | **10** | 6 | 7 |
| Same list, on **messages only** (true text) | 12 | **0** | 9 | 4 | 0 | 6 | 0 |
| A public "bad words" list, 397 entries [S1] | 0 | 0 | 0 | 0 | 0 | 0 | 0 |
| Apple's on-device model, plain answer | 1 | 7 | 0 | 3 | **9** | 6 | 3 |
| Showing every message to a parent (true by design, not a result) | 12 | 12 | 12 | 6 | 0 | 12 | 0 |

What this says:

- **A word list over whole pictures is useless as an alarm.** It marked 23 of 36 harmless pictures, including "thick pancakes" and "the Normans pretended to run away".
- **Looking only at messages removes the homework and web false hits,** because essays are not messages. That is worth more than a cleverer list. It does nothing for friendly teasing.
- **Undoing spelling tricks helps, up to a point.** Swapping 0 for o and joining "p a t h e t i c" took hits from 0 to 9 on true text. Reading errors then cost two ("i h8 u" and "k.y.s"). Three were never caught: "st00pid" (the swap gives "stoopid"), "u r u g l y" and "smellly b0y". There is always one more spelling.
- **The last row is the recommendation.** It costs a parent a few harmless lines to read. It still misses anything the laptop never saw. **It also assumes messages can be copied from the page as text, which nobody has yet tried on a real signed-in Google Doc.** The "messages only" row assumes the same.

### Two or more pictures needed

I made six short scenes where no single picture is plainly unkind ("sit at the end table", "no, the other end", "further"). The word list marked none of the 18 pictures. Apple's model marked 3 of 6 scenes, about the same rate as it marked harmless pictures. **Only laying the messages in order, for a person to read, handled this.**

### A trap: "these pictures look the same"

A common way to fold repeated pictures is to compare small fingerprints of them. One widely used version counts differences out of 64, and its author treats 10 or fewer as a match. [read, S2]

**In my test, two pictures of the same document with different comments differed by 0 to 4.** A document with an insult in it and one with "you beat me again! rematch tomorrow" differed by 1. A program that folds "same" pictures would hide exactly the picture you want. [tested]

**Rule: fold by page address and time. Treat a picture as changed when its *text* changes.** Text comparison noticed the new message in 11 of 12 cases. The miss was "say something" repeated, which reads the same twice. The cost is some noise: when I saved the same page at two qualities, 14 of 96 looked changed because of reading slips. That only leaves a strip slightly less folded, which is the safe way to be wrong.

## 4. The methods compared

| Method | Good for | Fails at | Verdict |
|---|---|---|---|
| **Grouping and film strips** | Making 240 pictures into about 25 rows. Showing before and after | Does not say which row matters | **Version one, the base of everything** |
| **Messages as text**, copied from the page as `screens-docs-abuse.md` proposes | Ordinary words, order, names | Only pages it knows how to read. Panels nobody opened | **Version one, the heart of it** |
| **Reading text from pictures** | Search, and a fallback when copying from the page breaks | Drawings, handwriting, very small text | **Version one, in the background** |
| **Word list** | A quick mark on blunt words | Ordinary words, new slang, context | **Highlight only** |
| **Small model on the home server** | Perhaps, later, a second opinion on message text | See below | **Not yet** |
| **Apple's model on a parent's Mac, if there is one** | Free, private, about a second each | Failed my test. Works only when the Mac is on | **No, as tried** |
| **Image model for nudity** | Covering a picture before a parent meets it | Wrong often enough to matter; says nothing about bullying | **No. Block the sites instead** |
| **Hosted model** | Context across pictures | Privacy, terms of use, cost if sent everything | **Parents' choice, section 9** |

### Small local models

- **I downloaded none**, so I cannot say how fast or good one would be on a home server, and hardware varies.
- Ready-made "safety" models are aimed at the wrong problem. ShieldGemma 2 looks for sexual, dangerous and violent pictures, not bullying. [read, S3] Qwen3Guard, small enough (0.6 billion parameters) that a plain processor may manage it, lists violence, sexual content, personal details, self-harm and others. Bullying is not in that list. [read, S4]
- **Apple's on-device model** was tried two ways, once each, with no tuning. Asked for a structured answer, it caught 9 of 12 blunt insults but refused to answer at all on 22 of 36 harmless pages, pancakes included. Asked for a plain answer, it marked 18 of 36 harmless pages, "Fractions practice" among them, and only 1 of 12 blunt insults. [tested] Apple says it changes the model in system updates [read, S5], so results would also shift under you.
- **A tiny text-matching model**, on the processor only, compared each message with 15 unkind and 15 friendly examples. It caught 8 of 12 ordinary-word messages but only 2 of 12 spelling tricks, and marked 4 of 12 friendly ones. [tested] I wrote those examples after the test messages, and some are close to them, so the result flatters it. It is still the most promising local result, and not good enough to put in front of parents as a judgement. If anything local is tried later, start here, as a way of *ordering* the messages list.

### Published evidence agrees

- A test of hate-speech detectors with 3,728 hand-made cases found two standard models right on only 44% to 48% of number-for-letter spellings, and 38% to 44% of spaced-out letters. All but one tool got under a third right when someone was *quoting abuse to object to it*. The good scorer on that mostly said "not hateful" to everything. [read, S6] That is about hatred of groups, not children's quarrels, and from 2021. The pattern is the same as mine.
- In a US school district, a system called Gaggle raised over 1,200 alerts in ten months. Almost two-thirds were non-issues, with over 200 false alarms from homework. Pupils in a photography class were called in over supposed nudity. [read, S7]

## 5. Why alerts would mostly be wrong

Suppose there are **two truly unkind episodes a month**, showing in ten pictures. Suppose a checker finds 90% of them. Both are guesses, on the generous side. [calc]

| Harmless items wrongly marked | False alarms a month, picture by picture | Chance an alert is right | False alarms a month, strip by strip | Chance an alert is right |
|---|---|---|---|---|
| 11.3% | 812 | 1% | 85 | 2% |
| 4.1% | 295 | 3% | 31 | 6% |
| 1% | 72 | 11% | 7 | 19% |
| 0.1% | 7 | 56% | under 1 | 71% |

The top two rates are ShieldGemma 2's own published figures for danger and violence, on photo-style pictures. [read, S8] I found no evidence of the bottom row being reached on screenshots.

Three things follow:

1. **Judge strips, never single pictures.** The table shows about a tenfold cut, but only if a strip is judged as one thing. If any one picture can mark the whole strip, long strips will be marked far more often.
2. **Fix the reading time, not the threshold.** The page has a set number of places a day. A bad day for the software then costs a parent nothing extra.
3. **No phone alerts from software.** The only interruption is the child's own "Someone was horrible to me".

## 6. The parent's page

~~~
TODAY                                        about 5 minutes

MESSAGES                                     2 documents
  Rivers project (shared)          16:12 to 16:31
    Linden   16:12   we voted
    Linden   16:12   its better when you are not here
    Rowan    16:14   ok
    [see 19 pictures]
  Tudor town (shared)              17:02 to 17:20
    Wren     17:05   haha you ==idiot==, see you at break
    [see 18 pictures]
  Seen on screen. Messages not on screen at the minute mark are missing.

FOR SCHOOL?                                  1 to look at
  Nell  16:32 to 16:55  "volcano poster"     [strip]

NEW TODAY
  blockgames.example  12 min     New name in a document: Linden

THREE AT RANDOM                              [ ] [ ] [ ]

THE REST     22 strips, 171 pictures         [search the words]
~~~

**Rules** [choice]

- **Order:** anything the child flagged, then messages, claims, new things, random pictures.
- **Fixed size.** Up to 30 message lines, 5 claims and 5 new things. If more, say "41 more lines, not shown here". Never drop them silently.
- **Never write "all clear" or "nothing to worry about".** Write "Two documents had messages. Neither has been opened."
- **Show the marked line with the lines around it,** never by itself.
- **Marks stay with their messages.** A marked word does not jump the queue. If it did, parents would soon read only marked lines, and miss the ordinary-word ones.
- **List words found outside messages** appear only if you search. No count, no red.
- **Both parents and the child see the same page.** Covering anything the child flagged is `screens-child.md`'s rule, and it stands.
- **A gap is never a reason for anything.** Help sites, passwords and banking show the same plain gap as a failed picture.

### Homework or own interest

Can pictures settle this? They can, but by a person, and mostly from what came *before and after*.

- **The same page looks the same whatever the reason,** so no picture reader can tell from one picture. Only the neighbours help.
- Apple's model said "interest" for a Vikings page alone, and "homework" when an assignment came just before it. It was right in all six cases with neighbours. [tested] But I wrote those cases to be clear. On the page alone it never said "unclear", though I had told it to. It guessed, sounding sure.
- Plain facts do the same work without a model: "opened from Classroom", "went back to the report twice". `screens-homework.md` already lists them. **Use those.**
- **Software may say why something might be school. It never answers, and never gives or takes a minute.**

## 7. What a mark says, and does not say

| It says | It never says |
|---|---|
| "These words were on Rowan's screen at 16:12, in Rivers project" | That Rowan wrote them, or was hurt by them |
| "The page showed the name Linden" | Who Linden really is |
| "This word is on your list" | "Bullying", "unsafe", a score, a percentage or a colour for danger |
| "Not seen before this week" | That new means bad |
| "No picture this minute" | Why |

Above any marked message: **"You have seen one moment. It may be a story, a joke or a quote. Look at the pictures either side first."** Then the "before you talk" card from `screens-child.md`.

**Each mark has "Not a worry".** That stops marking that word *in that document*. It must not quietly teach the software anything else.

### The word list

- About 50 entries, on one page, editable by both parents, and shown to the children.
- Match whole words, after undoing number-for-letter swaps, spaced letters and stretched letters.
- Do not use a downloaded swear list. It misses what children say to each other.
- **Leave out worries about the child's own feelings** ("hurt myself", "want to die") unless both parents decide otherwise. A mark there turns a child looking for help into a line on a parent's page. The words may still be visible in an ordinary picture. This is question 2.

## 8. Explicit pictures

- **Prevention does nearly all the work:** block adult sites and set SafeSearch before the first picture is taken.
- **No nudity checker in version one.** Published ones are weak evidence for us. One tiny model claims 98.56%, but on its own makers' test, half of which was explicit. [read, S9] Your pictures are nearly all innocent, which is the case where false alarms win. The model that caused trouble in the photography class was doing this job.
- **Keep small pictures small,** so an upsetting one is not met at full size. Add **Lock this away**, as `screens-custody.md` describes.
- **If a picture may show a child undressed: do not copy it, forward it or send it to any service.** Follow `screens-custody.md`. Schools in England get the same instruction: never copy, share or save it. [read, S10] That page is written for school staff, not parents.
- **Apple's nudity check** is private and built in, but needs a paid developer account and a special permission in the app. [read, S11] A home script cannot just call it.
- If one is ever wanted, its only job should be to **cover** a small picture until tapped. Never an alert, never a record.

## 9. What a hosted model would add

**Adds:** a reading of ordinary words in context, over several pictures, with a reason in plain English. For example: "Three short messages tell someone to move further away. This could be exclusion or a seating plan."

**Does not add:** who typed it, whether it was homework, what was off screen, any certainty, or help with explicit pictures.

**Not measured.** I sent nothing to any service.

### Three steps, each a separate yes

| Step | What leaves the house | How often | Cost a month [calc] |
|---|---|---|---|
| **0. None** (recommended start) | Nothing | | $0 |
| **1. "Ask about this"** | The words of one strip a parent chose, with names swapped for Child A, Child B | About 20 taps | Haiku 5.5 about $0.01; Sonnet 5.6 $0.26; Opus 5.6 $0.52 |
| **2. Same, with its pictures** | Ten pictures of that strip, names and faces included | About 20 taps | Haiku $0.04; Sonnet $0.77; Opus $1.55 |
| **3. Everything, every night** | All 7,200 pictures | Automatic | Haiku $1.45; Sonnet $29; Opus $58 |

Prices in US dollars before tax, from Anthropic's page today: per million tokens in and out, Haiku 5.5 $0.10 and $0.50, Sonnet 5.6 $2 and $10, Opus 5.6 $4 and $20. [read, S12] A 1366 x 768 picture is 1,372 tokens. [calc from S13] I assumed 1,500 tokens of words, or ten pictures and 600 of instructions, and 1,000 out. Step 3 assumes 750 strips of about ten pictures. These models think before answering and bill for it, so the output part could be several times higher. A 1920 x 1080 whole screen is 2,691 tokens [read, S13], so about double for the picture part.

**If you want any of this, I suggest step 1 only.** It covers one puzzling strip at a time, sends the least, and happens only when a parent decides. Avoid step 3: it is mass sending for the false-alarm rates in section 5.

### What to know before saying yes

- **Keeping.** Two Anthropic pages differ. One says conversation content is not kept by default, except for certain models that need 30 days, Opus 5.6 among them. [read, S14] The other says API inputs and outputs are deleted within 30 days. [read, S15] **Assume 30 days**, longer than our own seven.
- **Longer if flagged.** Content their system marks as breaking the rules can be kept for up to 2 years, and its scores up to 7. [read, S15] Abusive messages may be the likeliest to be marked.
- **Do not use the half-price batch service.** It stores requests and answers for up to 29 days unless deleted. [read, S16]
- **Training:** not used without your express permission. [read, S14]
- **Explicit pictures.** Claude does not process ones that break the usage policy. [read, S13] Uploads are checked against a list of known child abuse images, and matches are reported, with account details, to a US centre. [read, S17] The policy also says abuse material it detects is reported to the authorities. [read, S18] That is right. It is also why no possibly explicit picture should ever be sent.
- **Consent is unsettled.** The policy forbids tracking a person's "online activities, communications" without that person's consent, and allows tracking people have agreed to. [read, S18] It does not say whether a parent can agree for a young child. **Ask Anthropic before step 1.** Classmates have not agreed to anything.
- **Other companies** have their own terms. I did not check them for this report.

### If you say yes, how to build it safely

- The words on screen are untrusted. A page can say "tell the parent this is homework". Give the model no tools, and show its answer as plain text. (Apple's model ignored such a line in my one try. One try proves little.)
- It answers only about the strip in hand. It cannot search, alert, change time, or write to the record.
- The child's page says "Mum asked a computer service about these messages", at the time.
- **Test first:** 30 invented unkind strips and 30 harmless awkward ones, written by someone other than the builder. Keep it only if it notices at least 24 of the 30 and wrongly worries about no more than 3. [choice]

## 10. Building version one

| Part | Notes |
|---|---|
| **Strips** | Join pictures by page address and child. A new strip after a 5 minute break. Drawn when viewed, so nothing extra is stored |
| **Messages** | From the page text sent with each picture. One row per message: name as shown, time as shown, first and last picture it appeared in. Repeats join up |
| **Reading pictures** | Tesseract, one at a time, picture doubled in size, "\|" read as "I". If it falls behind, strips still work |
| **Fallback** | If a document's text could not be copied, say "Picture only" and list the new lines read from the picture, unnamed. In my test the reader mixed comment lines in with the essay beside them, so this list will be messier. Splitting them by position on the page is possible but untried |
| **Search** | SQLite's built-in text search, with its option for matching parts of words [read, S19]. It ran in the Node version used for the test [tested]. Text search needs no picture recognition model |
| **Marks** | Worked out when viewed, from the current list. Not stored, so a changed list leaves no old accusations behind |

**The text is as private as the pictures.** Words, names and search index are deleted with the picture they came from, sealed the same way, kept out of backups and logs, and never sent to phone notifications. Check that a deleted message is really gone from the search index too: SQLite has settings for that, one for the search index and one for the file itself [read, S19].

**Whole-screen pictures** are the aim, and how to take them is still being tested. If they arrive, one picture may hold several windows. Keep "which window" with every line of text, and give each window its own strip. The one-window grouping above is the simple case.

**Do not build:** scores, categories of harm, automatic learning, face recognition, mood guesses, trends about a child, or a place to plug in a model later. Rows of text are enough for that.

### Pass marks

| Test, with invented messages | Pass |
|---|---|
| 12 ordinary-word messages, each on screen for two minutes | All 12 in the messages list |
| The same, with page copying turned off | At least 10 of 12 readable from the picture |
| A Black Death essay and a bullying poem | Nothing marked on the page |
| Two pictures that differ by one comment | Never folded without showing the new line |
| 100 messages in one day | 30 shown, and a line saying 70 are not |
| A help site visit in the middle | Same gap as a failed picture. No word of it in text, search or logs |
| Delete a picture | Its words cannot be found by search or in the database file |
| Both parents, five school days | The page takes under 5 minutes a day, and both still open it on day five |

**The last one matters most.** If they stop opening it, shorten it.

**After four weeks, ask:** did we miss something that was in the pictures? If no, stop there. If yes, and a person reading the messages list would still have missed it, try hosted step 1.

## 11. Decisions for the parents

1. **Any hosted service?** *Suggested:* no for the first four weeks. Then step 1 at most, after asking Anthropic about consent.
2. **Should words about the child's own distress be marked?** *Suggested:* not by default. The cost of no is that you may miss a plain cry for help. Talk it through together.
3. **Search inside the pictures?** `screens-custody.md` says no, to protect classmates. *Suggested:* yes, but record each search where the child can see it, and never offer a list sorted by another child's name.
4. **Is five minutes a day the right size?** *Suggested:* yes, for one parent. Take turns.

## 12. What disagrees with earlier reports

- `ai-triage.md` said people can look at everything. At one picture a minute they cannot. Its case against AI alarms still stands, and is stronger at this volume.
- `screens-docs-abuse.md` says no word alerts. I agree. A highlight inside a list the parent is already reading is not an alert.
- `screens-custody.md` rules out search inside pictures. See question 3. It also says not to follow what classmates do. "New name in a document" means remembering names for 7 days. Keep it to that, or drop the line.

## 13. Not established

- How any of this does on real signed-in Google Docs. My pages were clean mock-ups, easier to read than real ones.
- The number of strips and messages in a real day, and how often anything unkind happens.
- Tesseract's speed on the home server.
- Any downloaded local model, any image model, or any hosted model. None was run.
- Whether the "New name in a document" line is useful or just noisy.
- How the usage policy treats a parent's consent for a child, and how interception law treats reading classmates' messages (raised in `screens-custody.md`).
- Children's slang. The word list and test messages are one adult's guess at it.

- **Copying messages from a signed-in Google Doc.** The whole first list rests on it.

## Sources

All opened 22 December 2026.

- S1 Public "bad words" list, English: https://raw.githubusercontent.com/LDNOOBW/List-of-Dirty-Naughty-Obscene-and-Otherwise-Bad-Words/master/en
- S2 Picture fingerprints ("dHash") by their populariser: https://www.hackerfactor.com/blog/index.php?/archives/529-Kind-of-Like-That.html
- S3 ShieldGemma 2, summary: https://arxiv.org/abs/2504.01081
- S4 Qwen3Guard 0.6B model card: https://huggingface.co/Qwen/Qwen3Guard-Gen-0.6B/raw/main/README.md
- S5 Apple, on-device language model: https://developer.apple.com/documentation/foundationmodels/systemlanguagemodel (read through the page's data file)
- S6 HateCheck, 2021, Table 1: https://arxiv.org/pdf/2012.15606
- S7 Associated Press on Gaggle, August 2025: https://ny1.com/nyc/all-boroughs/ap-online/2025/08/07/schools-are-using-ai-surveillance-to-protect-students-it-also-leads-to-false-alarms--and-arrests
- S8 ShieldGemma 2, Table 2: https://arxiv.org/html/2504.01081v1
- S9 Marqo picture model card: https://huggingface.co/Marqo/nsfw-image-detection-384/raw/main/README.md
- S10 GOV.UK, sharing nudes and semi-nudes, overview for education settings, updated March 2024: https://www.gov.uk/government/publications/sharing-nudes-and-semi-nudes-advice-for-education-settings-working-with-children-and-young-people/sharing-nudes-and-semi-nudes-how-to-respond-to-an-incident-overview
- S11 Apple, detecting nudity: https://developer.apple.com/documentation/sensitivecontentanalysis/detecting-nudity-in-media-and-providing-intervention-options (read through the page's data file)
- S12 Anthropic, prices: https://platform.claude.com/docs/en/about-claude/pricing
- S13 Anthropic, pictures: https://platform.claude.com/docs/en/build-with-claude/vision
- S14 Anthropic, API and data retention: https://platform.claude.com/docs/en/manage-claude/api-and-data-retention
- S15 Anthropic, how long data is stored: https://privacy.claude.com/en/articles/7996866-how-long-do-you-store-my-organization-s-data
- S16 Anthropic, batch processing: https://platform.claude.com/docs/en/build-with-claude/batch-processing
- S17 Anthropic, detecting and reporting child abuse material: https://support.claude.com/en/articles/9020328-csam-detection-and-reporting
- S18 Anthropic, usage policy: https://www.anthropic.com/legal/aup
- S19 SQLite, full text search: https://www.sqlite.org/fts5.html

Our own: `ai-triage.md`, `oversight.md`, `homework-model.md`, `screens-docs-abuse.md`, `screens-homework.md`, `screens-child.md`, and `screens-custody.md`.
