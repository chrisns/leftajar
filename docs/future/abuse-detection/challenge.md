# Challenge to "Spotting bullying, grooming and abusive comments"

22 December 2026. Challenges `research.md` in this folder. Reading and small sums only: no model, test suite or browser was run.

**PROVEN** = I read it in the code or paper, or counted it in the saved test files. **DOCUMENTED** = the publisher says so. **REPORTED** = a news or search summary, original not opened. **GUESS** = mine.

## 1. Verdict

**The main advice stands: no abuse detector, no alerts, a person reads the messages.** I tried to break it and found stronger evidence for it (section 3). Most of the figures I checked are quoted correctly.

**What it tells us to do next is where it goes wrong.**

1. Its "first fix" assumes a game with typed chat in a Chrome tab. Nobody has established that a child plays one. Do the ten-minute list of games first. Build the fix only if that list needs it.
2. Its later "nudge" cannot work where strangers are. As the code stands it could only run in Google documents.
3. Its headline number, 0.46, compares two different things.
4. Its sample alert sends a parent to a phone line that is closed at the time shown.
5. It missed a study of real game chat, new UK rules on strangers in games, and figures for younger children that it says it could not find.

## 2. What is wrong

### A. The "first fix" is not first

The research says 17 of 98 messages were missed silently, "all in games and other sites". Counted from `scenes.json` and `read.json`:

- **All 17 are on one invented site, `blockgames.example`, across four of its games, in 7 drawn pictures.** The invented chat club and YouTube gave no silent miss: a time is shown there, so the page is already marked. PROVEN by count
- Android apps are not pictured at all, so listing them does nothing. A streamed game is a video stream; whether its games show typed chat is not known. The research puts this in section 11, not in its answer.
- **The warning would carry little news.** The patch marks *every* picture of a listed site that has no readable line, chat or no chat. An hour on a listed game gives "could not read it in 60 pictures", every day. In the test set 3 of the 10 `blockgames` pictures have no chat, and they would be marked too. PROVEN by reading `failed()` in `messages.ts`
- The parent typed that site into the list, so they already know it has chat. A daily row repeating it sits among the messages and teaches people to skip that part of the page.

**Do instead**

1. Ask which games are played, and turn chat off in each (their section 6B). This is the real first step. It needs no code.
2. If a Chrome site with chat is left on that list, say so **once**, in fixed words beside that site's strip: "Chat here is not listed. Open the pictures." Not in the messages list, and with no count.
3. If neither parent names such a site, build nothing. **This conflicts with `messaging-apps/research.md`,** which counts on the unread-chat warning as "already designed". For a chat *app* in Chrome the same fixed note would do.

### B. The words were read. We threw them away

The research knows the 17 were chat with no time beside it, and rightly says a better reader is not the answer. But its fix only labels the site. **It never says the words are already there to use.**

- **Tesseract read 16 of the 17 silent messages exactly.** The one it garbled was "sooooo baaaad at this lol". The 16 were dropped because `linesUnderATime` keeps only text below a time.
- The stranger's two lines were read complete: "how old are you", and "which school do you go to? dont tell your mum we talk".
- I looked for the list's contact phrases, plus "which school", in all 277 saved readings. **Two pictures matched: this one, and the invented "prize" document, which is also a stranger.** No harmless picture matched.

PROVEN on the saved files, but with my own short copy of the rules, not the project's code. I added "which school" after seeing the picture. The set is invented and small, so it shows the idea is possible, not that it works.

**If a Chrome game with chat is ever on the list,** the better change is this. On sites the parents listed, and only there, look for the contact phrases in the words read from the picture, and show that line with the picture. It needs:

- a new kind of mark in `contract/src/words.ts`, because `listed-word` requires a copied message with an author field
- a narrow exception to the rule in `marks.ts` that words from pictures are never marked. That rule is right for essays and web pages, so keep it everywhere else
- "which school" added to `word-list.ts`, which has only "what school"
- no name shown, and no alert

Test: the drawn stranger is listed; no other `blockgames` picture is; a page not on the list never is; a help service's line is still thrown away.

### C. The nudge and two of the sample texts cannot be made

- `findMarks` looks for listed words and new names **only in messages copied from the page**, and only Google documents are copied (`canCopy` in `day.ts`). A line from a picture is stored with no author. PROVEN
- So candidate 1, "contact phrases, only when the name is new, £0", would run in shared documents and nowhere else. A stranger in a game would never set it off.
- The sample "Someone called skyfox22 asked ... on blockgames.example" is exactly the message that is missed today. It would also need a program that splits a game's chat into names and lines, different for each game.

Mark section 7 "documents only". Change that sample to: "These words were on the screen at 17:40, on blockgames.example. We cannot tell who wrote them."

### D. The sample alert points to a closed phone line

The sample is timed 17:40 and says to ring the NSPCC on 0808 800 5000. **NSPCC Learning gives 10am to 4pm, Monday to Friday,** and email from 11am to 4pm any day. DOCUMENTED [1] Most use at home is outside those hours.

Use: *"In danger now: 999. Worried about contact from a stranger: report it at ceop.police.uk, or ring the police on 101. To talk it over: NSPCC, 0808 800 5000, weekdays 10am to 4pm."*

CEOP Education also names the local police for grooming [2]; the research leaves that out. 101 as the number is my addition. Check the hours each term.

### E. Numbers to correct

| The research says | What I found |
|---|---|
| A grooming detector "fell to 0.46" on real teenagers' messages, close to a coin toss | The figure is right. The comparison is not like for like. It was trained to spot *predators* in 2012 chats and scored on *whatever teenagers and young adults said made them sexually uncomfortable*. The authors call that "a significantly different goal". The model was a random forest on hand-made features, tested at ages 13 to 21. It shows old data does not transfer. It does not show that detection is a coin toss. PROVEN [3] |
| The same paper's own detector: 93% found, 16% false alarms | Probably flattering. The safe examples left out the 1,707 chats marked unsafe for other reasons. For unsafe chats, "stranger or friend" came from the participants; for safe ones a program guessed it. So real false alarms may be higher than 16%. PROVEN for the method [3], GUESS for the effect |
| Two systems warned "after a middle value of about 30 messages" | **Misread.** The middle values are 18, 54 and 44 messages. "Roughly 30" is how much *sooner* one was than the others. PROVEN [4] |
| Naming grooming in the question brings false findings, in chats that were "not grooming" | True, but half of the eight test chats were sexually explicit, two of them between children. A parent of a young child would want to know about those. Claude 3's lowest marks were on those two, though it also marked down innocent ones. Not a clean false alarm rate for a home. PROVEN [5] |
| Results stop improving after about 16 lines | From forum posts and the same 2012 decoy chats. The authors put the levelling off down partly to their *labellers'* memory. Not a design rule. PROVEN [6] |
| A message on screen for 30 seconds is noticed "about 3 in 10" times | The sum uses 76 of 98, which mixes two worlds. Away from `blockgames` it is 76 of 81. On `blockgames` it is **0 of 17**. So: roughly 4 in 10 elsewhere, and none in that sort of game. Sum from their own assumptions |
| Test bars: up to 3 wrong in 300, then no more than 2 in eight weeks | These clash. 3 in 300 is 1%. At their guess of 1,500 messages a month that is about 28 in eight weeks. The new-name rule would cut it by an unknown amount. Set the second bar first and work back |

## 3. What it missed

**Real game chat, read from pictures, judged by local models.** It says it found no test close to our case. There is one, from May 2026, and it is closer than anything it cites. Researchers filmed four public Roblox games on servers for ages 9 and up and 13 and up, read the chat with text recognition, and tested four models they could run themselves. PROVEN [7]

- The best found about 71% of unsafe conversations. **Only about 32% of its warnings were right** (their text says 31%, their table 32%), in a sample where about 1 conversation in 7 was unsafe (my sum from their table 8). A home should have far fewer, so more of the warnings would be wrong. GUESS
- It was a 120-billion-parameter model, far bigger than the 2-billion one in the research's section 7. A 7-billion one was worse.
- Simple reading of the chat kept about 71% of lines. With special cleaning, about 92%. That was from continuous video. One picture a minute will see much less, because the chat fades.
- Players split words over several lines to dodge the filter. A phrase list will miss that.

This is the best evidence for "no detector". It should replace 0.46 as the headline. The tables are about conversations of 50 lines, not single messages, and the players' real ages are not known.

**Figures for younger children.** The research says there is no good UK figure for young primary children.

- Ofcom, May 2025: **20% of online 8 to 9 year olds** who chose to answer had ever had someone be nasty or hurtful to them through technology. PROVEN [8]
- NSPCC, August 2023, from police figures: about **one in four** recorded online grooming crimes over five years were against primary school children. REPORTED [9] In Scotland, 1,873 of over 3,500. REPORTED [10] These are recorded crimes, not the chance of it happening to one child.
- I found nothing for the youngest primary ages.

So "an approach is probably rarer" may still be right, but this age group is not a footnote.

**UK rules on strangers in games.** Not mentioned at all, though "turn chat off" is one of its two main actions.

- The government plans to stop under-16s being contacted by strangers in games. DOCUMENTED [11]
- The rules laid on 8 December 2026 cover social media accounts and leave games out. A second set, on stranger contact, is due to be laid by May 2027. REPORTED [12]
- The government's parents' site says the protection arrives "by end of 2027". DOCUMENTED [13]
- **For us:** nothing changes before then, so still turn chat off by hand. It is one more reason not to build a stranger detector in 2027. Look again in June 2027.

**Roblox asks for an age check before any chat,** worldwide since 7 January 2026, and under-9s need a parent's yes. REPORTED [14] The research has only the "off by default" half.

## 4. What I checked and could not break

- The bullying figures from the 2019 detector paper and the 2025 YouTube paper match their tables. PROVEN. The first tests simple word-counting models, so it is weak evidence about today's. The YouTube videos were picked because they drew abuse.
- The research's own sums (18%, 13%, 6%, 84%, 115) are right, given its guesses.
- "Quote the words, no verdict, no score, one next step" is sound.
- The code quoted in its section 6A is what the frozen copy has. The live `find/src` is the same.
- Leaving the unkind-words list alone is right. Only the contact phrases need a second look (section 2B).

## 5. What to do

| When | What | Who |
|---|---|---|
| Now, 10 minutes | List the games. Turn chat off in each. Note any Chrome one where it cannot be turned off | Parents |
| When the 0.3 words are next edited | New contact text (2C) and helpline line (2D). Add "which school" | Agent |
| Only if a Chrome chat site is on the list | The fixed note (2A), then contact phrases on that site only (2B) | Agent |
| Not now | The daily "not read" row, any model, any nudge | |
| June 2027 | Stranger-contact rules, helpline hours, chat settings | Agent |

**Measure:**

1. `node find/scripts/measure.ts --from-saved`, from `leftajar-next`. Confirm that the 17 silent misses are all on `blockgames.example`. This needs no picture reading.
2. If a real game is on the list: an adult plays for 20 minutes with a second adult typing ten agreed lines, one a contact question. Count the lines pictured, read, and matched. **Go on only if the contact line is found in 3 of 5 sessions and nothing harmless is matched.** Those bars are mine.

## 6. How far I checked its sources

Numbers here are the research's own link numbers.

| Source in the research | How far I got |
|---|---|
| [3] [4] [7] [8] [9] [10] [26], Ofcom [12] and [14] | Opened the PDF, searched it, read the parts that matter |
| [5] [6] [19] [23] | Opened the PDF, searched for the quoted points. They hold. [5] spoke to children of 12 and over, not primary age |
| [1] [2] [11] [15] [17] [18] [20] [25] [27] [28], and NSPCC Learning [13] and [16] | Read through an automatic page summary, not word for word. I saw nothing against the research. One addition: [2] does show harassment by itself, but only as bars in a chart (figure 3), with no numbers in the text |
| [24] | Opened, looked at in part only |
| [21] | Front page and topic page only |
| [22] CEOP Safety Centre | Robot check. Not opened |

Parliament's record of the 8 December debate, NSPCC's main site and Roblox's own pages would not open, so those points are second hand. No child's words were used.

## Links

Opened 22 December 2026 unless stated.

1. NSPCC Learning, helpline hours: https://learning.nspcc.org.uk/services/nspcc-helpline
2. CEOP Education, for parents: https://www.ceopeducation.co.uk/parents/articles/online-grooming/
3. Razi and others (April 2023), sections 4.1, 5.1.1 and 6: https://seclab.bu.edu/papers/CSCW23_Sliding%20into%20My%20DMs_Detecting%20Uncomfortable%20or%20Unsafe%20Sexual%20Risk%20Experiences%20within%20Instagram%20Direct%20Messages%20Grounded%20in%20the%20Perspective%20of%20Youth.pdf
4. Vogt and others (2021), table 2 and the warning latency figure: https://aclanthology.org/2021.acl-long.386.pdf
5. Prosser and Edwards (2024), section 3 and table 2: https://aclanthology.org/2024.nlpaics-1.24.pdf
6. Hu and others (May 2026), sections 3 and 9: https://aclanthology.org/2026.lrec-1.791.pdf
7. Kaushik and others, chat safety in Roblox (7 May 2026), tables 3 and 8: https://arxiv.org/pdf/2605.04491
8. Ofcom, Children's Media Literacy Report (7 May 2025): https://www.ofcom.org.uk/siteassets/resources/documents/research-and-data/media-literacy-research/children/childrens-media-use-and-attitudes-report-2025/childrens-media-literacy-report-2025.pdf
9. Search summary of news on NSPCC figures (August 2023). NSPCC's own page refused: https://eandt.theiet.org/2023/08/15/nearly-34000-children-groomed-wait-online-safety-bill-nspcc (did not open)
10. STV News (15 August 2023): https://news.stv.tv/scotland/more-than-3500-online-grooming-crimes-against-children-recorded-by-police-scotland
11. GOV.UK fact sheet (updated 18 September 2026): https://www.gov.uk/government/publications/fact-sheet-new-rules-to-protect-children-online/fact-sheet-new-rules-to-protect-children-online
12. techUK on the regulations (December 2026): https://www.techuk.org/insights/policy-views/under-16-social-media-regulations-what-members-need-to-know
13. Kids Online Safety, social media: https://kidsonlinesafety.campaign.gov.uk/social-media/
14. Engadget on Roblox (January 2026), link left out

Code read: `find/src/day.ts`, `messages.ts`, `marks.ts`, `look.ts`, `word-list.ts`, `text.ts` and `contract/src/words.ts` in the frozen `leftajar-next`.
