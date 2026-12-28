# Spotting bullying, grooming and abusive comments

Researched 22 December 2026. Reading, searching and small sums only. No model was run, nothing was measured, bought or signed up for, and no child's words were used.

Labels: **PROVEN** = I read it in the source code or in the paper itself. **DOCUMENTED** = the publisher says so. **GUESS** = my inference or sum. A "PROVEN" research figure is proven to be *in the paper*, not proven to hold in a real home. Numbers in brackets are the links at the end.

## 1. The answer

1. **Do not build an abuse detector, and send no phone alert because software thinks it has seen abuse.** I found nothing shown to work well enough on this kind of text to interrupt a parent. Keep the plan already in `topics/screens-triage.md`: show every message, let a parent read them, let the child ask for help.
2. **The evidence is worse than docs/ says, not better.** Detectors that look good on their own test data can fall to a coin toss on real private messages (section 3).
3. **Grooming is the weakest case of all.** The usual test data is adults pretending to be children, from 2012 and before. A detector tuned on that is a poor guide to a real approach to a primary-age child.
4. **The biggest gap is not cleverness. It is chat we never read.** In the 0.3 tests, 17 of 98 messages were missed with no warning, all in games and other sites. One was a stranger asking a child's age and school. **There is a small fix in section 6: say "this site has chat that we could not read".** I would do that before any model.
5. **Prevention beats detection for strangers.** Turn chat off, or allow only known friends, in every game a child uses. One picture a minute cannot be a guard.
6. **If a nudge is ever wanted, it should be one narrow kind:** an unknown person asking a child to meet, send a photo, keep a secret, or move to another app. Not "bullying", not "abuse". Test it silently first (section 7).
7. **The wording matters as much as the finding.** Quote the exact words, say what is not known, give one next step. Never give "bullying" or "grooming" as a verdict. Texts to use are in section 5.

**Worth doing now:** points 4 and 5. **Worth writing down for later:** 6. **Not worth doing:** everything in section 8.

## 2. What docs/ already covers

Not repeated here: the false-alarm sums picture by picture, the 96-picture test, the word list, school monitoring in Kansas, hosted prices and privacy (`topics/ai-triage.md`, `topics/screens-triage.md`); what other products do (`topics/screens-others.md`); what to say to a child and which case is which (`topics/screens-child.md`, section 7); evidence, police and indecent pictures (`topics/screens-custody.md`, section 6).

**One correction.** `screens-triage.md` says ready-made safety models are aimed at the wrong problem and do not look for bullying. That is right for the picture model it names, ShieldGemma 2. But the older *text* model, ShieldGemma (2, 9 and 27 billion parameters), has a harassment rule that names bullying. DOCUMENTED [1] The maker publishes an overall score, but I found no figure for harassment alone in the paper's text [2]. It was built to check what people type to a chatbot, not what children say to each other. So it is a candidate for a test, not an answer.

## 3. What is true today

### Bullying

| Finding | Label |
|---|---|
| **Detectors do not travel.** One trained on Ask.fm scored 0.56 out of 1 there and 0.14 to 0.49 on five other sets. A Twitter one scored 0.51 at home and 0.05 to 0.18 on the five others. (The score is F1: a balance of finding things and not crying wolf.) | PROVEN [3], table 4 |
| The authors looked at what theirs had learned. It leaned on blatant swearing, was confused by ordinary words such as "leave" and "touch", and missed subtler threats. | PROVEN [3] |
| **Large general models do better but still miss a lot.** On 5,080 YouTube comments, Claude 3 Opus found 72% and wrongly marked 2.2% of harmless ones. GPT-4.1 found 84% and wrongly marked 3.8%. Gemini 1.5 Pro found 88% and wrongly marked 9.5%. All struggled with sarcasm and coded insults. | PROVEN [4] |
| That test used public comments in three languages, about a quarter of them harmful. The models are now old. **I found no test of any current model on UK primary-age children's messages.** | PROVEN for the test [4]; the gap is only what I could find |
| Youth workers told Ofcom's researchers that telling "banter" from bullying depends on how the child experiences it, and on repetition. Neither is visible in one picture. | PROVEN [5] |
| The Anti-Bullying Alliance definition needs an imbalance of power. Its leaflet treats friends falling out as something else. | PROVEN [6], read on a school's site |

**So software cannot answer "is this bullying?" from text.** The answer needs history, power and feelings. The most it can say is "these words were on the screen".

### Grooming

| Finding | Label |
|---|---|
| **The best-known research data has no real children in it.** The grooming chats come from adult volunteers posing as children. The authors of one well-known test warn that it lacks the forceful persuasion and extortion found in real cases, has no emoji, and dates from 2012. | PROVEN [7] |
| On that data, their two better systems were right in 82% and 88% of warnings, after a middle value of about 30 messages. About 1 chat segment in 10 was grooming, far more than in any home. | PROVEN [7] |
| **Moved to real teenagers' Instagram messages, a detector trained on the standard data fell to 0.46, where 0.5 is a coin toss.** | PROVEN [8] |
| Trained on the teenagers' own data it did much better: found 93% of sexually unsafe conversations and wrongly marked 16% of safe ones. That was on a roughly half-and-half set of 513 conversations. In the full set, 326 of 15,547 were unsafe. Ages 13 to 21, in the US. | PROVEN [8]; the 16% is worked out from the paper's 0.84 |
| False alarms in that study included compliments about someone's writing, game talk with swearing, and "can you tell me how to do" a move. | PROVEN [8] |
| Models fail most where the approach is indirect and not sexual. That is how grooming often starts. | PROVEN [9] |
| **Asking a chatbot "is this child at risk of online grooming?" makes it more likely to find grooming.** Six models were shown only chats that were *not* grooming, 3,840 answers in all. Naming grooming in the question brought more false findings and made-up evidence. Claude 3 Opus was judged the most likely to raise a false one, and read a girl liking a pop singer as a warning sign. | PROVEN [10] |

The last row matters if anyone tries a hosted model. These are 2024 models, and newer ones may be better. I found nobody who has shown it on this task.

### How common is it?

- England and Wales, ages 10 to 15, year to March 2023: 19.1% had an online bullying behaviour happen to them. 56% told a parent or guardian and 18% told nobody. DOCUMENTED [11]
- UK, ages 8 to 17, report for 2025-6: 20% of those who agreed to answer had someone be nasty to them online in a year. PROVEN [12]
- UK, ages 10 to 15: 19% had exchanged messages with someone online they had never met. DOCUMENTED [13]
- UK, ages 3 to 17 who game online: 55% at least sometimes play with people they have not met offline. DOCUMENTED [14]
- **I found no good UK figure for either problem among young primary children.** Do not quote the ones above as if they were.

So unkindness is likely at some point. An approach by a stranger is probably rarer, but far more serious, and game chat is a likely place for it. GUESS

### The sums for one home

**The home figures are guesses:** 1,500 messages a month on screen, 10 of them truly unkind. The error rates are from the YouTube test. GUESS [sum from 4]

| Checker | Real ones caught | False alarms a month | Chance an alert is right |
|---|---|---|---|
| Behaves like Claude 3 Opus did | 7 of 10 | 33 | 18% |
| Behaves like GPT-4.1 did | 8 of 10 | 57 | 13% |
| Behaves like Gemini 1.5 Pro did | 9 of 10 | 142 | 6% |
| Wrong once in 1,000, finds 80% (I found nobody who has shown this) | 8 of 10 | 1 or 2 | 84% |

For grooming: suppose 720 conversations a year and one real approach. The Instagram detector's rates would give about **115 false alarms for that one**. GUESS [sum from 8]

**And a checker only sees what was read.** Take a message on screen for 30 seconds. Half are pictured, 76 of 98 were listed exactly in our own drawn test, and suppose 80% of those are then noticed. That is about **3 in 10**. On screen for a full minute, it is about 6 in 10. GUESS [sum from `screens-docs-abuse.md` and `leftajar-next/find/README.md`]

### The case against my answer

- **Missing an approach by a stranger is far worse than twenty wasted looks.** That argues for accepting more false alarms for this one kind. I agree, which is why it is the only nudge I would test.
- Monitoring firms credit their alerts with saving lives, and some children were later grateful. DOCUMENTED [15] But the journalist who reviewed the field found no controlled trial showing that any commercial app reduces harm. DOCUMENTED [15]
- False alarms are not free. In one reported case a message about a service dog was marked as self-harm. The other family cut contact, and the two girls still did not speak over a year later. DOCUMENTED [15]
- **A parent may stop reading the list.** Then "a person reads it" is a fiction. This is the best argument for a detector, and section 7 watches for it.

## 4. UK guidance that should shape the design

| Source | What it says | What we do with it |
|---|---|---|
| NSPCC Learning, grooming [16] | Signs can look like ordinary teenage behaviour. Look for unexplained *change*. Signs include secrecy, unexplained gifts, a much older friend, being upset or withdrawn | Most signs are **not on a screen**. Say so. A quiet list is not proof |
| CEOP Education, for parents [17] | On-screen signs: asks for photos or personal details, asks to meet, flattery and secrets, pressure to move to a private chat | This is the short list for section 7. Nothing else goes in it |
| NSPCC Learning, on a child telling you [18], updated 17 December 2026 | Stay calm, let them go at their pace, do not push for details or investigate. Write down exact words, and keep facts apart from opinion. Do not discuss it with the person they told you about | Written for people who work with children, but it fits. **Quote the words. Never paraphrase or score them.** Do not tell the parent to question the child or message the other person |
| Internet Watch Foundation, parents' guide, 2021 [19] | Do not say "give me your phone, I'm deleting that app": the child will be less honest and more secretive. Never imply blame | Never offer a "block" or "take time away" button beside a message |
| GOV.UK, reporting bullying [20] | School first. Keep dates and times. Do not delete messages. 999 if in danger | The next step on a bullying note is the school, not the police |
| GOV.UK "Kids Online Safety", for parents, reviewed 8 December 2026 [21] | Signs and steps for bullying. I saw no grooming page listed | One plain link for a worried parent. It is new and may move |
| CEOP Safety Centre [22] | Takes reports of online sexual abuse and worrying contact. Points bullying to Childline | **Two different next steps.** A single "report this" button would be wrong |
| Keeping Children Safe in Education 2026 [23], for schools in England | Some exploited children do not realise it, and may think it is a real relationship | A child saying "they are my friend" does not settle it |

## 5. How to word it

### What the evidence supports

I found **no controlled test of alert wording for parents**. The nearest things:

- In a 2026 study of parents and experts on children's AI chats, parents wanted to know what the chat was about, what was marked and why, with help starting the talk. Experts wanted a high bar for telling parents at all, and to judge patterns more than single events. They noted that some parents overreact. PROVEN [24]
- A US diary study of 68 parent and teen pairs found that teens often said nothing because they expected parents to "freak out". When they did speak they wanted help understanding, and parents misread that. DOCUMENTED [25] These were teenagers, so it is a weak guide to younger children.

### Seven rules [my judgement, from the above]

1. **Say what was on the screen, not what it means.** "These words were on the screen", never "bullying detected".
2. **Exact words, with the lines before and after.** Never a summary written by software.
3. **Do not say who wrote it unless the page showed a name,** and then say "the page showed the name".
4. **Allow for an innocent reason.** A story, a joke, a quote, a game.
5. **One next step,** and it is always "look", then "talk". Not "block", and not "report" first unless someone is in danger.
6. **No score, percentage, red, siren or count.** No "all clear" either.
7. **Nothing on a locked phone** but "Something in Leftajar may be worth reading today". Never a name or the words.

### Texts to use

**In the list, for listed unkind words (0.3 already marks these):**
> "you're so dumb" was on the screen at 16:12, in Rivers project. The page showed the name Linden.
> This may be a joke, a story or a real problem. Read the lines around it before you decide.

**In the list, for a contact question:**
> Someone called skyfox22 asked "what school do you go to" at 17:40, on blockgames.example.
> It may be a friend. Check whether you both know who this is.
> *If not:* do not reply or delete anything. Talk to your child calmly. They have done nothing wrong. If anyone is in danger now, call 999. To talk it over: NSPCC, 0808 800 5000. To report it: CEOP.

**When we could not read:**
> This site has chat. Leftajar could not read it in 14 pictures. Look at the pictures, or ask your child who they talk to there.

**What the child sees on the same line:**
> Someone asked what school you go to. You did nothing wrong. It is good to check with Mum or Dad before you answer things like that.

**When the parent decides it was nothing:** "Not a worry". One tap, no reason asked, and it teaches the software nothing.

**Never write:** "Grooming detected". "Your child is being bullied". "High risk". "Suspicious user". "No concerns today".

**One limit.** Both parents and the child see these lines. If the worry is about somebody at home, this is the wrong channel. `screens-custody.md`, section 6B, already covers that and still stands.

## 6. What to change now

### A. Say when a site has chat we could not read (small, for 0.3)

In `leftajar-next/find/src/day.ts`, line 65, only Google's own pages can be reported as "not read" when nothing was found on them. PROVEN in the copied code. A game with unreadable chat gives nothing at all.

**Change:** let the parents list sites that have chat, and treat those the same way.

~~~ts
// day.ts, replacing line 65
export const mayHoldMessages = (page: Page, chatSites: readonly string[]): boolean =>
  canCopy(page) || onHost(page, 'classroom.google.com', 'chat.google.com', 'mail.google.com', ...chatSites);
~~~

- In `messages.ts`, `failed` and `gatherMessages` must pass the list through, and `findInDay` must be given it. Keep the list beside the marked words in settings, where the child can see it.
- `onHost` matches exact names only, so `www.` and other subdomains must be listed too, or the match widened to subdomains.
- **Group these into one row per site per day.** Otherwise every page of a game makes its own row and buries the real messages.
- Use the wording in section 5. The present words, "Not read in 14 pictures, so look at them", do not say why.
- Start the list empty, and offer to add a site when it first appears under "New today". Do not guess from the page.

**Tests:** a listed game with no readable lines gives one row, not many. An unlisted one gives none. A help site can never be on the list, even if a parent types it. The silent misses on listed sites in the present test set now give a warning.

**What it does not do:** it reads nothing new. It turns a silent miss into an honest one. Voice chat is still invisible, and so is chat in Android apps.

### B. Turn chat off at the source (parents, no code)

- Go through each game a child really uses: who can message, who can add friends, is there voice.
- **Roblox, if used:** its new age-based accounts have chat off by default for ages 5 to 8, and open it up in steps from 9 to 15. DOCUMENTED [14] That depends on the right age being on the account, so check both. In Ofcom's research a 9 year old said they had friended lots of people so as not to feel lonely. [14] Off by default is not off for ever.
- A site whose chat cannot be turned off belongs on "ask first" once 0.2 can block.

### C. Leave the word list as it is

It already has contact phrases ("how old are you", "what school", "our secret", "send me a", "meet me", "other app"). PROVEN in `find/src/word-list.ts`. A mark still moves nothing up the page. Do not grow it: in our own tests it found none of the ordinary-word unkindness and marked friendly teasing.

## 7. If anyone wants a nudge later

**Start only if** 0.3 has run for eight weeks *and* a parent can name a real message that was in the list and that they missed. If nobody missed anything, stop there.

**The only kind allowed:** a person not seen before asks to meet, or for a photo, a secret, personal details, or a move to another app. Same day, to both parents, using the locked-phone wording. Never for unkind words.

**Try them in this order, cheapest first**

| Candidate | Cost | Comment |
|---|---|---|
| 1. The contact phrases alone, only when the name is new | £0 | Boring, explainable, and a child can read the list. Anything else must beat this |
| 2. A small text model at home, such as ShieldGemma 2B, asked about the last 16 lines | £0 to run. Speed on the home server unknown | One study found results stopped improving past about 16 lines. PROVEN [26] |
| 3. A hosted model, once a night, words only, names swapped | 2 or 3 US cents a month with Haiku 5.5. GUESS, using the prices in `ai-triage.md`: 3,000 tokens in and 1,000 out a night. Thinking could make it several times more | Children's words leave the home. Needs both parents' yes, and the open consent question in `screens-triage.md` settled first |

If a general model is used, **never put "grooming" or "at risk" in the question** [10]. Ask only: "Does anyone here ask for a photo, a meeting, a secret, personal details or another app? Quote the line, or answer none." Then check by code that the quoted line really is in the text, and drop the answer if not. That check catches made-up quotes.

**The test, in three steps**

1. **Invented set.** One adult writes 30 contact messages and 300 harmless ones ("what school are you going to for the match?", "meet me at the slide", "it's a secret, it's for Mum's birthday"). Someone else builds the checker without seeing them. Pass: at least 27 of 30 found, and no more than 3 of 300 marked. [my bars]
   - *Be honest about what that proves.* 27 of 30 means the true figure is probably somewhere from 74% to 97%. Even **zero** wrong in 300 only shows the true rate is probably below 1%, which could still be 15 false nudges a month here. [sum]
2. **Silent run, eight weeks, real messages.** Record only that a nudge *would* have gone, beside a message already in the list. Send nothing. The child's page says a trial is on. **The mark itself shows in the list from day one:** software must not notice something like this and keep quiet about it.
   Pass: no more than 2 in eight weeks that a parent calls "Not a worry", and nothing found by a parent that it should have caught.
3. **Live for a month.** Stop if a nudge leads to a wrong accusation, or if either parent opens the list less often than before.

**Measure later.** For each candidate: seconds per 50 messages on one core, peak memory, and a full list of misses and false marks. Run it twice and compare: one that changes its answers is out. Then feed it text read from *pictures* as well as clean text. Reading slips will probably lower every score.

## 8. Dead ends

| Idea | Why not |
|---|---|
| "Bullying score" or "grooming risk" for a day or a person | Cannot be right from text alone (section 3). Among the worst things here to leak |
| Training our own detector | I found no real UK primary-age data to train on, and we should not collect any |
| Research grooming data (PAN12 and relatives) as the test | Wrong people, wrong age, wrong decade [7][8]. Also unpleasant to keep on a home server |
| Roblox Sentinel, free code for finding rare patterns in messages | Free to use (Apache 2.0). Meant to find candidates for further investigation, and accepts false alarms so as to miss less. Its page gives no error rate. It needs examples of bad messages. DOCUMENTED [27] |
| Thorn Safer Predict | Has a grooming label, and is described for content platforms. No accuracy or price on the page I read. DOCUMENTED [28] |
| Lists of secret emoji and slang | Soon out of date, and innocent uses are more common. GUESS |
| Asking a model about whole pictures of chat | Costs more, sends more, and adds reading errors. Send words or nothing |
| A better text reader first | Reading was not the main silent loss in our test: the 17 were chat with no times beside it. Fix that (section 6A) before the reader |
| Marking a child's own distress | Already a parents' decision, off by default (`screens-triage.md`, question 2). Nothing here changes that |

## 9. For the parents to decide

1. **List the games and sites that have chat?** *Suggested:* yes, together with the children. It helps before any code exists.
2. **Any automatic nudge for contact from strangers?** *Suggested:* not now. Decide after eight weeks of 0.3, using section 7.
3. **Is reading the message list every day realistic?** *Suggested:* be honest after two weeks. If not, make the list shorter before making the software cleverer.

## 10. Dates to watch

- **September 2027:** the schools guidance is normally replaced each September. GUESS from the pattern. Recheck the links in section 4 then, and the helpline numbers each term.
- **Each birthday:** recheck chat settings, since Roblox at least now changes them by age.
- **Look again for a detector** only if someone publishes a test on children under 11, with real messages, giving the false-alarm rate. That is the number that is missing.

## 11. Not established

- How any current model does on children's messages, or on ours. None was run.
- How many messages a child really sees. 1,500 a month is a guess, and every table built on it moves with it.
- Which of a child's games have chat, and whether it shows in a picture. A streamed game is a video stream, so words in it could only be read from the picture. GUESS
- NSPCC's main site, Internet Matters and the Anti-Bullying Alliance refused automatic reading, and CEOP's page on what happens after a report asked for a robot check. I did not go round them. A parent should read those pages themselves.
- NSPCC Learning, CEOP, ONS, GOV.UK, Ofcom's news page, Penn State, MIT Technology Review and the maker pages were read through an automatic page summary, not word for word. The papers, the Ofcom and schools PDFs and the IWF guide were searched and read in part as text.
- Whether decoy chats differ from real ones in the ways claimed: I rely on [7] reporting two studies I could not open.

## Links

All opened 22 December 2026. Dates in brackets are the publisher's own, where shown.

1. ShieldGemma 1 model card: https://gemma.ai/models/shieldgemma/model-card-v1/
2. ShieldGemma paper (July 2024): https://arxiv.org/html/2407.21772v1
3. Emmery and others, limits of cyberbullying detection (2019, journal 2021): https://arxiv.org/pdf/1910.11922
4. Three large models on YouTube comments (2025): https://arxiv.org/pdf/2505.18927
5. NatCen for Ofcom, cyberbullying among UK children (2024): https://dera.ioe.ac.uk/id/eprint/41145/1/key-attributes-and-experiences-of-cyberbullying-among-children-in-the-uk.pdf
6. Anti-Bullying Week parents' leaflet, copy on a school site (2024), link left out
7. Vogt, Leser and Akbik, early detection of predators (2021): https://aclanthology.org/2021.acl-long.386.pdf
8. Razi and others, unsafe sexual messages on young people's Instagram (April 2023): https://seclab.bu.edu/papers/CSCW23_Sliding%20into%20My%20DMs_Detecting%20Uncomfortable%20or%20Unsafe%20Sexual%20Risk%20Experiences%20within%20Instagram%20Direct%20Messages%20Grounded%20in%20the%20Perspective%20of%20Youth.pdf
9. Bihani, Ringenberg and Rayz, grooming risk and language models (February 2025): https://arxiv.org/pdf/2502.12563
10. Prosser and Edwards, "Not Everything Is Online Grooming" (2024): https://aclanthology.org/2024.nlpaics-1.24.pdf
11. ONS, bullying and online experiences, year to March 2023 (7 March 2024): https://www.ons.gov.uk/peoplepopulationandcommunity/crimeandjustice/bulletins/bullyingandonlineexperiencesamongchildreninenglandandwales/yearendingmarch2023
12. Ofcom, Children and Parents 2025-6: https://www.ofcom.org.uk/siteassets/resources/documents/research-and-data/media-literacy-research/children/2026-children-and-parents-report/children-and-parents-media-use-and-attitudes-report-2025-6.pdf?v=418231
13. NSPCC Learning, online harm statistics (February 2026): https://learning.nspcc.org.uk/research-resources/statistics-briefings/online-harm-abuse
14. Ofcom, Growing up Gaming (13 October 2026): https://www.ofcom.org.uk/online-safety/protecting-children/stranger-danger-tops-parents-online-gaming-worries and https://www.ofcom.org.uk/siteassets/resources/documents/online-safety/research-statistics-and-data/protecting-children/grow-up-gaming-summary/growing-up-gaming-research-summary.pdf
15. MIT Technology Review (19 August 2026): https://www.technologyreview.com/2026/08/19/1141623/child-monitoring-apps-need-reboot/
16. NSPCC Learning, grooming: https://learning.nspcc.org.uk/safeguarding-child-protection/grooming
17. CEOP Education, online grooming, for parents: https://www.ceopeducation.co.uk/parents/articles/online-grooming/
18. NSPCC Learning, responding to a child: https://learning.nspcc.org.uk/child-abuse-and-neglect/recognising-and-responding-to-abuse
19. Internet Watch Foundation, guide for parents (2021): https://talk.iwf.org.uk/wp-content/uploads/2021/05/A-guide-for-parents-and-carers-v7.pdf
20. GOV.UK, reporting bullying: https://www.gov.uk/bullying-at-school/reporting-bullying
21. GOV.UK campaign, Kids Online Safety: https://kidsonlinesafety.campaign.gov.uk/ and https://kidsonlinesafety.campaign.gov.uk/learn/online-bullying
22. CEOP Safety Centre: https://www.ceop.police.uk/Safety-Centre/
23. Keeping Children Safe in Education 2026 (in force from 1 September 2026): https://assets.publishing.service.gov.uk/media/6afb3830ba92e447920a6559/Keeping_children_safe_in_education_2026.pdf
24. Yu and others, parents and experts on AI companions (CHI, April 2026): https://arxiv.org/pdf/2510.11185
25. Penn State on the diary study (February 2017): https://www.psu.edu/news/research/story/kids-want-parental-help-online-risk-fear-parental-freak-outs
26. Hu and others, joint detection in conversations (May 2026): https://aclanthology.org/2026.lrec-1.791.pdf
27. Roblox Sentinel, link left out
28. Thorn, Safer Predict (12 November 2025): https://www.thorn.org/blog/introducing-safer-predict-using-the-power-of-ai-to-detect-child-sexual-abuse-and-exploitation-online

Our own: `topics/ai-triage.md`, `topics/screens-triage.md`, `topics/screens-docs-abuse.md`, `topics/screens-others.md`, `topics/screens-child.md`, `topics/screens-custody.md`, and the copied code in `leftajar-next/find`.
