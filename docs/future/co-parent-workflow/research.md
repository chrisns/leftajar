# Two parents: disagreements, notices, hand-offs and a weekly ten minutes

Research, 22 December 2026. Nothing was built, run or tried on a phone. The invented parents are Alex and Sam, the invented child Juniper.

**PROVEN** = read in our own frozen code (not run). **DOCUMENTED** = a maker's page, a law, or a study says so. A study's finding is documented, not a fact about any one family. **GUESS** = my reasoning. Numbers like [3] are links in section 11, and mean DOCUMENTED.

Already settled elsewhere, and not repeated here:

| Subject | Where |
|---|---|
| Two taps at the same moment, and patches for it | `docs/swarm/redteam/24.md` |
| Equal powers, first answer wins, stop beats give | `docs/topics/parent-ux.md`, section 6 |
| Was it homework? The kinder answer stands | `docs/topics/screens-homework.md`, section 7 |
| How a phone can ring, and which way is cheapest | `docs/swarm/tune/15a.md`, `docs/future/parent-phone-app/research.md` |
| Parents who forget for two months | `docs/swarm/redteam/14.md` |
| One parent misusing it | `docs/swarm/redteam/13.md` |

## 1. Short answer

1. **Build no "co-parent" feature now.** The queued fixes in `redteam/24.md` and `redteam/13.md` (Fix 1) do most of what software can do: each parent sees what the other said and changed.
2. **Parents need not agree on everything.** In one study of 160 couples, *disagreement* went with children's problems. Merely *doing things differently* did not, once parenting was allowed for [1]. So the aim is no surprises and no arguing through the child, not identical rules.
3. **Never make both parents approve.** Let either act today. Let either change a standing rule from tomorrow, in plain sight. Both should agree only on a short list of big things (section 3).
4. **The second parent should not overrule a "no" on the day without a word first.** This is a house rule. Software should show the earlier no, and not enforce it.
5. **Hand-offs: say who is in charge, out loud, to the child.** No rota, no "I am on duty" switch.
6. **Notices: only when a child waits.** If phones are ever made to ring, consider ringing the parent who is at home first, because the page works only at home. This is a new idea, optional, and needs one test.
7. **The weekly ten minutes is worth trying on paper.** The evidence that it works is thin. Try it four times, then keep it, make it monthly, or stop.
8. **One real gap is left:** once a limits change is in force, no page says what it was before. Wait for the paper trial to show it matters before building the small list in section 7.

**Cost:** £0. The meeting is the dear part: ten minutes, two people, 52 weeks is about 17 hours a year.

## 2. What is true today

### In our code

Paths are under `leftajar-next/trial/` in the frozen copy.

| Fact | Mark |
|---|---|
| Either parent can answer, give, stop, take back and change limits. There is no main parent | PROVEN, `server/src/control` |
| Limits start **tomorrow** unless a parent picks today | PROVEN, comment on `saveRules` in `contract/src/routes.ts` |
| "Always" for a site a child asked for starts **today** | PROVEN, `addSite` in `rules.ts` |
| The server keeps who changed what for 90 days, and past versions of the limits | PROVEN, `control/README.md` |
| Only a command on the server shows that record. It also lists who opened which day and picture | PROVEN, `admin.ts`, `core.ts` |
| The parent page gets today's limits and the next set, and nothing older | PROVEN, `ChildControl` in `contract/src/control-views.ts` |
| Pictures are kept for a set number of days, counted to the minute. The shipped example is 7 | PROVEN, `keptSince` in `core.ts` |

So Alex can loosen a limit on Monday, and by Wednesday no page tells Sam what it was before. Fix 1 in `redteam/13.md` shows a change on the day, and "Set by Alex, Tuesday 16:10" beside the limits. It does not say *what* was changed.

### What others do

| Product | Two parents | Do they hear of each other's changes? |
|---|---|---|
| **Nintendo Switch app** | Two at most, each with their own account and phone. Both can change everything | **Yes.** They can get a notice when the other changes a setting [2] |
| **Apple, Ask to Buy** | The request goes to the organiser and every parent or guardian. One answer is enough [3] | The page does not say |
| **Google Family Link** | A second parent can do nearly everything. Only the family manager may add or remove a parent [4] | One email is mentioned, when parent powers change. For a site request, Google says only that "you" get a notification [5] |
| **Qustodio** | Second parent with their own login since 2022, and the same powers [6] | The page does not say |
| **Bark** | More people can get alerts, but must use the main login to read them. Reviewed by one is marked reviewed **for everyone** [7] | Only that |
| **OurPact** | One shared login. Separate ones not supported [8] (search summary only: the page refused me) | Not stated |

Silence on a help page is not proof that something is missing.

**What follows**

- I found nothing here that we need, except **Nintendo's notice of the other parent's change**. That is the one idea worth copying, as a line on the page and not as a ring.
- Bark's "one looked, so all have looked" is the fault `redteam/24.md` warns about for a child's cry for help. Do not copy it.
- I found no maker offering "both must approve". That is absence of evidence, not proof that nobody tried.
- **Still unknown:** what a second parent sees in Family Link after the first has answered. A parent could find out in two minutes with two phones.

### The law, in one line

In England and Wales, each person with parental responsibility **may act alone**, unless a law needs everyone's consent [9]. GOV.UK, writing for separated parents, says the same of routine decisions, and wants agreement in writing for major ones such as moving abroad [10]. Screen limits look routine to me (GUESS, not legal advice). Scotland and Northern Ireland have their own law, not checked. So I found nothing that asks for a "both must approve" lock.

## 3. Disagreements

### What the research supports

| Finding | How strong |
|---|---|
| Feeling that you disagree about raising children goes with more child problems. Being different does not, once parenting skill is allowed for [1] | 160 couples, first child aged 2 to 5. Not about screens |
| Across 59 studies, how well parents work together matters to children, **but the effects are generally small** [11] | The best overview I found. From 2010 |
| When both parents were strict about media there was less conflict and fewer problems [12] | I could see only a machine-made summary. Being strict and agreeing are mixed together |
| Better teamwork went with less problem screen use (correlation -0.40) [13] | 610 parents in one region of China, children 2 to 6, one survey. Cannot show cause |
| Couples often do not describe the same rules. At 24 months only 33% gave similar limits. At odds over time, fathers typically gave limits 2 to 6 times longer [14] | 210 US families at the start, fewer later, and **babies and toddlers** |
| **One** parent's changing mind also goes with problem phone use [15] | 154 mothers, one question. Not about two parents, so do not quote it as if it were |
| How parents argue matters. Good and bad ways of arguing both link to kindness in children, through how secure the child feels [16] | 235 families, children 5 to 7 at the start, followed over time |

**Evidence against the obvious answer ("present a united front")**

- The study that split *difference* from *disagreement* found the harm with disagreement [1]. A hidden quarrel behind matching rules may be worse than two open styles. GUESS, but it fits.
- Many of these studies ask parents about themselves, once. Children who are hard to manage may *cause* the disagreement.
- I found **no trial** showing that making parents' screen rules match helps a child, and nothing on a tool like ours.

### Which rule should settle it?

The verdicts are my judgement.

| Rule | Good | Bad | Use |
|---|---|---|---|
| First answer wins | Quick, already built | A child learns whom to ask | **Today's requests** |
| Stricter wins | Feels safe | One parent can block the other for ever, and hides behind the machine | Only for **Stop**, as now |
| Kinder wins | Protects an honest child | Rewards asking twice | Only for **"was that homework?"**, as now |
| Both must agree | No surprises | A child waits for the slower parent. One can veto by doing nothing | **The short list below, by talking. Never in code** |
| One acts, the other can object before it starts | No waiting, no veto | Needs the other to look | **Standing limits.** This is what "from tomorrow" already gives |

**The short list for both parents.** Agree these in person, before the change:

1. Turning pictures on, keeping them longer, or watching something new. If either parent wants pictures **off**, stop them until you have talked. Watching a child is the bigger step, so doubt should favour less of it.
2. Taking minutes off a child afterwards, if that is ever switched on.
3. Leaving Family Link.
4. Telling a school or another family about something in a picture, unless it is urgent. In an emergency either acts at once. `screens-custody.md` covers illegal pictures.

### Five house rules to put on the fridge

> 1. The first answer stands today.
> 2. If one of us said no, the other says "I'll talk to them", not yes.
> 3. "Always" waits until we have both heard. A yes for today does not.
> 4. We change limits from tomorrow, not in the heat of the moment.
> 5. We do not argue about it in the app, or through you.

- Rule 3 matters because "Always" starts today and stays (section 2). The sheet already starts on "Today", not "Always". PROVEN, `parent/src/sheets/open-site.ts`. Keep it so.
- Tell the children rules 1 and 2. It is fairer than letting them find out.
- A child asking the other parent is ordinary. Do not call it cheating, and do not build a detector for it.

**Do not show scores between parents:** no "Sam gave 90 minutes, Alex 30", no "Alex looked 4 times". Names beside single acts are enough. A tally would be ammunition, and Alex may simply be the one at home. GUESS.

**When the software should not be in the room.** If the same thing is argued three weeks running, it is not about the laptop. If one parent is afraid of the other, none of this applies. Refuge says safety apps can be misused, and that adding or removing one can itself raise the danger [17]. `redteam/13.md` and `screens-custody.md` already say what to do.

## 4. Notices

**Ring for a waiting child, and nothing else here.** Whether home itself has gone down is a separate matter, in `redteam/14.md`.

| Event | Ring? | Where the other parent finds it |
|---|---|---|
| Child asks for time or a site | Only if the two-week trial in `tune/15a.md` shows waits are a problem | Top of Today |
| The other parent answered | No | "Answered today" (`redteam/24.md`, Fix 1) |
| The other parent changed limits | No | A line on Today (`redteam/13.md`, Fix 1) |
| The other parent took something back | No | `redteam/24.md`, Fix 7 |
| Weekly ten minutes | Each parent's own calendar | Not our server |

**Evidence**

- People whose notices came three times a day felt better than those who got them as usual. People who got **none** were more anxious [18]. About 200 people in India, ordinary notices. `oversight.md` already used it.
- In a review of glucose monitors for children, about 25% of parents in one survey admitted not responding when alarms kept sounding. Half of former users in one study blamed too many alarms [19]. The stakes there are far higher than ours, and people still tuned out.
- **Ringing two people may mean each leaves it to the other.** In one email study, people told that *many* others had been asked answered less, but it did not grow steadily with numbers [20]. That is weak evidence for a couple, so I would not design round it. It is one more reason to show who answered.

### A new idea: ring the parent who is at home

Our page works only at home (a project decision). A parent at work gets a ring they cannot act on, except by phoning. A home automation system, if a household has one, may know who is home. So change D in `tune/15a.md` could ring only those at home, or both if nobody is.

**Not run.** Check the rule in the system's own tester first. Keep the message that clears a ring going to both phones.

| For | Against |
|---|---|
| Fewer useless rings at work | A phone wrongly marked "home" can mean nobody in the house hears |
| No code in Leftajar | It uses where each parent is. Both must say yes, even if the system already knows |
| | Such a system may keep a history of who was home. Check for how long |

**Do it only if** D is switched on *and* the parent who is out says the rings annoy them. If both parents would rather know, leave it.

## 5. Hand-offs

The real hand-off is "I'm going out, you have them". Three facts matter: **what is left today, what has been promised, and what was refused.**

| Fact | Where it is |
|---|---|
| What is left | The big number on Today. PROVEN |
| What was given | "Changed today", with names. PROVEN |
| What was refused | Not on a page yet. `redteam/24.md`, Fix 1 |
| Anything worrying | Say it to each other. Never leave it for the app |

So once that fix lands, **Today is the hand-off sheet.** Nothing more is needed.

- **Say it to the child as well:** "Sam's in charge until bedtime. Ask Sam." It costs nothing and should remove most "but Alex said".
- **Promises outside the app get lost.** "You can have extra after swimming" must be said to the other parent, or typed in when it is due.
- **Hospitals:** a set way of handing over patients came with 23% fewer medical errors, in nine hospitals [21]. It came with training and checks, there was no randomised comparison, and three of the nine did not clearly improve. It supports a fixed short order of facts. It does not support software for a family.
- **A grandparent or sitter:** no login. They ring a parent, as `parent-ux.md` says.

**Do not build:** an on-duty switch (it will be wrong the first evening somebody forgets), a rota, notes between parents (they have a phone), or "please confirm you have read this".

**The bigger hand-off is the server.** Often one parent runs everything. In a US survey of 3,000 parents, mothers reported handling 71% of the household thinking tasks and fathers 45%. Parents often overestimate their own share, so these do not add to 100 [22]. A new system adds to that load, whoever carries it. So:

- The parent who does **not** run the server should be able to do the whole weekly look alone. Prove it once, with the other out of the room.
- That parent should also hold the way back in described in `passkeys-and-access/research.md`.

## 6. The weekly ten minutes

### Is it worth doing?

**For**

- What parents know comes mostly from what children tell them. `oversight.md` has the source. A talk serves that. A dashboard does not.
- A fixed time takes disputes out of the heat of the moment. GUESS.
- Limits start tomorrow, so what is agreed on Sunday works on Monday. PROVEN.

**Against, and it is strong**

- **I found no trial that tests a weekly family meeting by itself.** The nearest are big programmes. One reports that five years on, 37% of families still met weekly and 68% at least monthly. That is its own website, on a 1990s study [23]. The same family of programmes, in its version for ages 10 to 14, was tested in Wales with 715 families. It made no clear difference to its main aims, drinking and drunkenness [24].
- **Writing a family media plan did not change how rules were kept** in a trial of 1,520 parent and teenager pairs, though 90% finished the plan [25]. Ages 12 to 17, so older than ours.
- **Being shown your own screen time does little by itself.** In a small trial, the group with tracking alone cut use by about 11 minutes a day [26]. A weekly chart is not the active part.
- A yearly check-up for couples had no clear effect on satisfaction by two years [27].

**So:** treat it as a habit to test, not a cure. Expect it may end up monthly. The gain is in what gets decided and said, not in what gets looked at.

### Joining up three earlier notes

- `redteam/14.md` wants one name on each week. `parent-ux.md` wants a Sunday note. `oversight.md` wants five minutes with each child. **Together:** one fixed time, a name for who *leads*, both there if they can be. If one is away, go ahead and tell them the one decision.
- **No Sunday notice from Leftajar.** A repeating entry in both calendars does it today, needs no code, and works when our server is down.

### The ten minutes

Same time each week. Pictures last exactly seven days, so slipping a day loses a day. Sunday late afternoon suits a Monday start. Any fixed day will do.

| Minutes | Who | What |
|---|---|---|
| 0 to 2 | Parents only | "Did anything I did surprise you?" and "What one thing shall we change?" At most **one** change |
| 2 to 5 | With one child, on **their** page | "Anything here you want to show us?" "Anything unfair this week?" |
| 5 to 8 | With any other child, apart | The same. Never compare children |
| 8 to 10 | Parents only | Save the change, **from tomorrow**. Then tell each child what and why |

**Rules**

- Do not hunt through a week of pictures. There may be over a thousand, and `redteam/14.md` says that five minutes will not find one unkind comment. Never say "we checked, all is well".
- If the child says nothing, that is fine. Stop early.
- An argument is parked: "We'll talk about that tonight." If parents are cross, skip the week.
- Something serious ends the meeting. Follow `screens-child.md`.
- Once a month, add two minutes for whoever runs the server: updates, billing, backup.
- Once a term: "What can we stop doing?" See `growing-up/research.md`.

**Paper card, one line a week.** No child's name and no site on it:

> Date. Led by. Took __ minutes.
> A. Did we change one thing? Y/N
> B. Did a child tell us something we did not know? Y/N
> C. Did a parent learn of a change the other had made? Y/N
> D. Were we both asked for the same thing? Y/N

### Test it for four weeks

Start in the first full week of real pictures. 0.1 is enough, though C and D mean little until 0.2.

| After four weeks | Then |
|---|---|
| Three or four happened, and A or B was "yes" at least twice | Keep weekly for the term |
| Happened, but hardly a "yes" | Go monthly |
| Fewer than three happened | Stop pretending. Put the one question, "anything you want to show us?", into a meal. Then ask whether the pictures should go on (`redteam/14.md`, stopping rule) |
| A child dreads it | Stop, and ask them how they would like it |

## 7. The one small thing to build later

**"Limits, last 7 days":** a short list at the foot of the limits sheet.

> Sam, Tuesday 16:10: fun on school days, 60 to 75 minutes. From Wednesday.
> Alex, Friday 17:02: added 1 site. From Friday.

- **Build only if** C on the card was "yes" twice in four weeks of 0.2, **after** the fixes in `redteam/13.md` and `redteam/24.md` are in.
- **Server:** in `rules.ts`, read versions saved in the last seven days. Compare each with what it replaced, and return `{ by, at, startsOn, changes }[]` as a new **optional** list beside `rules` in `ChildControl`. Never inside `rules`, which holds at most two. No new table: the versions are kept 90 days.
- **Trap:** a site change for today while other limits wait for tomorrow makes two versions from one act. Compare each with the version in force *for its own day*, or the list will show changes nobody made.
- **Trap:** do not print `whatChanged()` as it stands. It gives raw setting names. The page needs plain words, so send the old and new values.
- **The child sees the same list.** It is about them.
- **Leave out** who opened which picture. That is in the same server record, and it would turn a list of limits into a watch on each other.
- **Size:** about 80 lines with tests. GUESS.
- **Tests first:** Alex saves for today, Sam saves for tomorrow, then Alex adds a site today while Sam's wait. Expect three lines, right names, right days. An older page must ignore the new list.

## 8. What to measure, and how

| # | What | How | Good |
|---|---|---|---|
| 1 | Do two parents already agree? | Before 0.2, each writes alone: fun minutes on a school day, closing time, three homework sites, and "who may say yes to a new site?" Then compare. Ten minutes, on paper | Any difference is found at the table and not by a child |
| 2 | Can Today serve as the hand-off? | In 0.2 with made-up names, one parent gives, refuses and stops. The other then opens the page and is asked: what is left, what was given, what was refused? | All three right in 30 seconds. Expect the third to fail until Fix 1 is in |
| 3 | Can the other parent do it alone? | The one who does not run the server signs in, finds yesterday, and changes a limit from tomorrow | Done, with no help |
| 4 | Do children ask twice? | D on the weekly card for four weeks. No software | If it is nearly every week, repeat house rules 1 and 2 |
| 5 | Home-first ringing, if wanted | Only after test 6 in `tune/15a.md`. Ten asks each: both home, one home, both out. Then ten with one phone's Wi-Fi off at home | The right phones ring 40 of 40. If a parent at home is missed even once, ring both |
| 6 | Does it reduce rows? | Ask each parent, apart, before 0.2 and after eight weeks: "How often did we argue about the laptop this week?" | Not more. Two people prove nothing, but "more" is a reason to stop |

None of these needs a browser test or a load test.

## 9. When

| When | Do |
|---|---|
| Now, before a real child is pictured | Test 1 on paper. Agree the five house rules. Two calendar entries. **A name and passphrase for each parent** |
| First four weeks of real pictures | The weekly card |
| Before 0.2 is used in place of Family Link | `redteam/24.md` Fixes 1 to 4, `redteam/13.md` Fix 1. Tests 2 and 3 |
| Two weeks into 0.2 | Decide on phones ringing, by `tune/15a.md` |
| After that | Section 7, only if the card asks for it |
| Each term | Keep, cut or stop |

No outside date presses on this. Press reports say Google announced "Ask Family Link", a chat helper, on 1 December 2026, in the US and in English first. I could not open Google's own post, and saw nothing in the reports about two parents.

## 10. Dead ends

| Idea | Why not |
|---|---|
| Both parents must approve | Slow, gives a silent veto, and I found no law asking for it |
| "On duty" switch or rota | Wrong as soon as one evening changes |
| Chat or notes between parents | They have phones, and a child may read it |
| Fairness or leniency scores | Fuel for a row |
| The software spots "playing one off against the other" | It would mark normal behaviour as an offence |
| Software suggests the compromise | It does not know the family, and `screens-homework.md` already says not to referee |
| A weekly report with charts | I found nothing to suggest a chart is what helps, and children would feel scored |
| Leftajar sends the weekly reminder | A calendar does it better |
| Different limits depending on which parent is home | Hard to explain to a child, and it rewards waiting for a parent to leave |
| Tools for separated parents | Out of scope here. If parents separate, turn pictures off until both agree afresh |

**Not found, or not opened**

- Full text of [1], [11], [12], [16], [18], [20] and [21]. I had abstracts, database records or the authors' own summary.
- A 2026 study of 12,947 Chinese mothers on rows and screen rules (https://doi.org/10.1111/cfs.70138). Its abstract says rows spill over into harsher screen parenting, less so when the mother is easier about screens. The full paper refused me.
- Any study of how often a second parent uses a parental control app.
- Anything on UK couples disagreeing about screens. Ofcom's and Internet Matters' 2026 reports came up in search. I did not read them in full, and saw no split between two parents of one child.

## 11. Links

All opened 22 December 2026 unless marked. Help pages mostly carry no date.

1. Chen and Johnston, disagreement but not dissimilarity, 2012: https://doi.org/10.1080/15374416.2012.651997 (abstract, through OpenAlex)
2. Nintendo UK, sharing parental controls: https://www.nintendo.com/en-gb/Support/Parental-Controls/How-to-Share-Parental-Controls-using-the-Nintendo-Switch-Parental-Controls-App-3204497.html
3. Apple, Ask to Buy: https://support.apple.com/en-gb/105055
4. Google, add a parent: https://support.google.com/families/answer/7295768?hl=en-GB
5. Google, Chrome and your child: https://support.google.com/families/answer/7087030?hl=en-GB
6. Qustodio, additional parent, 6 May 2022: https://www.qustodio.com/en/blog/introducing-additional-parent/
7. Bark, add a family member: https://support.bark.us/en/articles/13461308-add-another-family-member-to-receive-alerts
8. OurPact, sharing management (refused, search summary only): https://support.ourpact.com/hc/en-us/articles/115015596227-Can-Two-or-More-Parents-or-Guardians-Share-Management-Abilities
9. Children Act 1989, section 2(7), up to date to 18 December 2026: https://www.legislation.gov.uk/ukpga/1989/41/section/2
10. GOV.UK, parental responsibility: https://www.gov.uk/parental-rights-responsibilities/what-is-parental-responsibility
11. Teubert and Pinquart, 59 studies, 2010: https://doi.org/10.1080/15295192.2010.492040 (abstract, through OpenAlex)
12. Mares and others, "A house divided", 2018: https://doi.org/10.1016/j.chb.2017.12.009 (Semantic Scholar's machine summary only)
13. Zhang, Song and Niu, 2025: https://pmc.ncbi.nlm.nih.gov/articles/PMC12189302/
14. "Four hours with dad, but 10 minutes with mom", 2024: https://www.frontiersin.org/journals/developmental-psychology/articles/10.3389/fdpys.2024.1420406/full
15. Inconsistent media rules, Singapore, 2022: https://pmc.ncbi.nlm.nih.gov/articles/PMC9221985/
16. McCoy, Cummings and Davies, 2009: https://doi.org/10.1111/j.1469-7610.2008.01945.x (abstract, through OpenAlex)
17. Refuge, safety apps, undated: https://refuge.org.uk/news/the-benefits-and-dangers-of-safety-apps/
18. Fitz and others, 2019, authors' summary of 1 August 2019: https://communities.springernature.com/posts/batching-notifications-can-improve-attention-well-being-and-productivity
19. Alarm fatigue in children's glucose monitoring, a review: https://www.mdpi.com/2227-9067/12/12/1668
20. Blair, Thompson and Wuensch, 2005, groups of 0, 1, 14 or 49 others (abstract, through OpenAlex; this copy not opened): https://psychology.ecu.edu/wp-content/pv-uploads/sites/216/2019/03/Blair-Thompson-Wuensch-2005.pdf
21. Starmer and others, 2014: https://doi.org/10.1056/NEJMsa1405556 (abstract, through OpenAlex)
22. University of Bath on Weeks and Ruppanner, December 2024: https://www.bath.ac.uk/announcements/mothers-bear-the-brunt-of-the-mental-load-managing-7-in-10-household-tasks/
23. Strengthening Families Program, its own outcomes page: https://strengtheningfamiliesprogram.org/research/study-design-and-outcomes/
24. Welsh trial, 2022: https://pmc.ncbi.nlm.nih.gov/articles/PMC8862464/
25. Moreno and others, 2021: https://jamanetwork.com/journals/jamapediatrics/fullarticle/2775421
26. Nudges and phone use, 2022, groups of about 35: https://pmc.ncbi.nlm.nih.gov/articles/PMC9112639/
27. Marriage Checkup trial, 2014, 215 couples: https://pmc.ncbi.nlm.nih.gov/articles/PMC4115001/
