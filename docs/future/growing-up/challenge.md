# Growing up: what is wrong with the plan

Challenge to `research.md` in this folder, 22 December 2026. Reading only. No code was run, and nothing was changed.

**PROVEN** = read in our code. **DOCUMENTED** = the source says so. **GUESS** = my judgement. "Abstract" means only the abstract was read. Links are at the end. Web pages were mostly read through a tool that summarises them, so check a figure before quoting it.

## Verdict

**The main advice survives: build nothing now, and plan for the pictures to end.** The rest needs these changes.

1. **The "first code gap" is not needed.** Days kept per child exists only to serve "3 days" in Years 7 and 8, and that number breaks the plan's own weekly look. Keep one number for the household and do not build it.
2. **The schedule leaves out the most private part of Leftajar:** the messages copied and searched in 0.3. They should stop before the pictures do.
3. **"About 13" is a preference.** The strongest reason against it was understated by a wrong number.
4. **The dates are not firm.** The plan's own "one change a month" rule could leave the pictures running for months after the promised end.
5. **It missed a large trial of a family media plan, and studies of children aged 5 to 12.**

## 1. Faults, most important first

### 1.1 "3 days" and "a weekly look together" cannot both be true

For Years 7 and 8 the table says pictures are kept 3 days and opened "at a weekly sit-down". By then more than half the week has been deleted. A parent who wants to see Monday must look alone by Thursday, which is what the row was meant to end.

It also loses pictures from a laptop that has been away:

- The laptop holds unsent pictures for up to 7 days. PROVEN, `leftajar/extension/src/shelf.ts` line 28.
- The server accepts, then silently drops, any minute older than the days kept. PROVEN, `leftajar/server/src/minutes.ts` line 21. `tunnel-privacy/research.md` noticed the same thing.
- So with 3 days kept, a week away loses its first four days. The laptop is told all is well, those days never appear on the parent page, and nobody is told.
- The child would be told "kept for 3 days" while the laptop might still hold a picture for 7.

**Change:** keep 7 days until the weekly look starts, then **8 for every child**, so that a look a day late loses nothing. That is `swarm/tune/11b.md`'s number. Two conditions: fix item NC4 in `swarm/FIX-QUEUE.md` first (above 7 days an answered request can come back), and tell each child before keeping anything longer (`swarm/redteam/13.md`, Fix 5). Then reduce **who looks and when**. I found no evidence that 3 days feels more private than 8. GUESS

### 1.2 The code change was described for 0.1, but would be made after 0.3

The six calls to `keptSince` it lists are right for 0.1. In the merged copy (`leftajar-next/trial`, frozen part way through) there are **24 calls**: 18 more, in nine files under `server/src/control/`. One of those files deletes from eight more tables using the same single date. PROVEN.

- Most of the 18 are easy: they already know the child, and the type checker would point at each one. The two below are the real work.
- **Clean-up** deletes across all children with one date, so every one of its queries must go child by child. Miss one, and a child told "3 days" still has questions or searches kept for 7.
- Picture reading (`reading.ts`) picks the next picture across **all** children with one date, so it needs a different query, not a new argument.
- "Within the hour" is wrong for this setting. The household file is read at start, and clean-up runs at start **before anyone is answered**. So a smaller number deletes as soon as it takes effect. PROVEN, `family-main.ts`, `clean-up.ts`.

"A small change" is therefore wrong. If it is ever wanted, do it as one piece with a test for every table.

### 1.3 It names the wrong first gap

The short answer calls days kept "the first code gap that matters". Its own list puts **showing the child who looked** earlier: A before Year 6, B before Year 7. A is also already designed (`swarm/redteam/13.md`, Fix 4) and useful at any age. With B dropped, A is the first gap worth closing. PROVEN for the order, GUESS for the value.

### 1.4 Messages are missing from the schedule

The table covers pictures, not the 0.3 messages. In the merged copy:

- The extension copies comments and chat from Google documents each time it takes a picture of one, and the server saves them. Neither step checks any switch. PROVEN by reading, `extension/src/minute.ts` lines 101 to 104, `find/src/copy.ts`, `server/src/control/flags.ts` lines 10 to 18.
- `LEFTAJAR_SEARCH` is one switch for the whole household, off unless set. It stops **searching**, not copying. PROVEN by reading.
- So there is no way to leave out one child's messages and keep another's. This is not in `must-fix.md`.

`uk-law/research.md` calls copied messages the highest legal risk, because the words are often another child's. That is likely to grow as friendships move online. GUESS

**Add a row to the table:**

| | To Year 5 | Year 6 | Years 7 and 8 | Year 9 on |
|---|---|---|---|---|
| Copied messages (0.3), if ever used | Only after the solicitor's answer | Search only for a named worry | **Off, copying too** | Off |

Change C must also say: "pictures off" means no copied words, no reading of pictures and no search, for that child. The ages in this row are a GUESS.

### 1.5 The sextortion figure is wrong, and it matters

`research.md` says 394 blackmail reports in 2025, "up 34%". The campaign page it cites does say that. The body that helps run the service says **34% is the share** of confirmed reports that involved blackmail. The count went from **151 in 2024 to 394 in 2025, about 2.6 times as many**. A further **462 were confirmed by the end of June 2026**, more than in all of 2025. Boys aged 14 to 17 are the main group. DOCUMENTED [1, 2, 3]. Its pages differ slightly: another gives 397 for 2025, up 127%, counting reports from every route [15]. No version is 34%. More awareness of the service explains part of the rise.

This is the best argument against stopping at 13: the danger climbs just after. I still would not keep a picture a minute for it. It is likely to happen on a phone, and the picture may be opened too late. GUESS. But teach the three lessons (you are not in trouble, do not pay, use Report Remove) in **Year 7 and again before Year 9**, not just at some point "before the pictures stop".

### 1.6 The end date is not a date

"Change one row, wait a month, then the next." Going into Year 9, about six rows change. The table does not say which goes first, so the pictures could stop in September or in February. Year 7 has the same trouble. And "three dates only" becomes more once the start of Year 6 and "when a child turns 12" are counted.

**Change:** the pictures stop **on the first day of Year 9**. The other rows can wait. A promise to a child should not depend on a queue.

### 1.7 One study was split to support both sides

The US diary study [4] appears under "for loosening" (asking questions felt intrusive) and "against" (watching by technology had only a tiny effect). In the paper the two next-day effects are about the same size: 0.04 for technology, 0.03 for asking. Both disappear when parents' own reports are used. DOCUMENTED.

- **The awkward reading:** the evidence against asking is at least as strong as the evidence against watching. Yet the plan replaces pictures with a weekly talk. A weekly round of questions may feel no better. Make it time together where the child talks first.
- **It says little about primary-age children.** Average age 15, and one yes-or-no question about "surveillance apps", which mixed location sharing with other kinds.

### 1.8 The "reversed" secrecy result does not stand alone

The Dutch study it cites is reported correctly. It missed a 2023 study of 289 Chinese pupils aged about 13, using the same kind of method. There, feeling intruded on **was** followed by more secrecy and less telling, within the same child. DOCUMENTED, abstract [5]. So the within-child evidence is mixed, not reversed. This mildly helps the case for stopping.

### 1.9 "I found none" had answers three times

| It said | There is |
|---|---|
| No trial of a written family agreement | A US trial of a family media plan: 1,520 pairs, ages 12 to 17. It made **no measurable difference** to keeping the rules (-0.1, range -1.1 to 0.9). DOCUMENTED, abstract [6]. `child-experience/research.md` found it too. It supports "do not build agreements", and warns that the plan's own one page may change nothing |
| Almost nothing for ages 7 to 11 | `child-experience/research.md` section 2 lists several. Also 4,691 US children followed from about 9 to 13: in years when a child reported more monitoring, such as parents knowing where they were, they were slightly kinder later (0.06 to 0.09, small). DOCUMENTED [7]. That is ordinary interest, **not screen pictures**, and it cannot show cause |
| No UK rule on when to stop | None that names an age for screens. But `uk-law/research.md` found that the parents' exemption from the controlling behaviour offence ends at **16**. DOCUMENTED [8]. A defence remains after that. So 16 is a sensible outer limit, whatever is decided about 13 |

## 2. How well do the reasons for 13 stand up?

| Reason given | Verdict |
|---|---|
| A child can agree to online services at 13 | **Weak.** It is about companies using data, not parents looking. The wider drift is the other way: a 2026 Act lets ministers raise it to as much as 16 (*search only* [9]), and under-16s are due to lose social media accounts in 2027. DOCUMENTED [10] |
| Google changes things at 13 | **Not relevant to our pictures.** They run on the managed account, where the research itself says nothing changes at 13 |
| Intrusion studies start at about 13 | **Circular.** That is who was studied. It does not show that 12 is fine, or that harm begins at 13 |
| Friends' private lives appear more | **The best of the four,** and still a GUESS. It argues for stopping copied messages first |

US paediatricians put the shift to independence at 14 to 17, and suggest regular check-ins at 10 to 13 [11]. That does not support a hard stop at 13. It does not oppose one either.

**My view:** keep "start of Year 9" as the default, because a known end is fairer than an open one. Do not call it evidence-based. Treat 16 as the outer limit for any return. GUESS

## 3. What it missed

- **The free alternative: where the laptop is used.** The paediatricians' page it cites says to keep devices in a shared space at about 8 to 10 [11]. The plan never mentions it. A laptop used in a shared room may be able to lose its pictures earlier than one in a bedroom. GUESS
- **An earlier exit.** Add one question each September: "Did a picture change anything we did this year?" If no, stop then.
- **If there is a younger brother or sister,** they will see someone else's pictures stop while theirs carry on. Once a parent agrees the date, tell every child that each stops at the same school stage.
- **Unopened calls for help.** 0.2 never deletes one that no parent has opened (PROVEN, `trial/server/src/control/clean-up.ts`). When a child's pictures end, open these first.
- **The government advice has already slipped.** In June it was due "this autumn", for ages 5 to 16 [12]. By 17 December it was "New Year", for 5 to 18. Do not hang a date on it.

## 4. What holds

- Build nothing now. No levels, badges, scores or automatic promotion.
- The 100-day Dutch study, the early-freedom study and the study of 206 boys are reported fairly. I read their abstracts again. But "parents who had stepped back" in the last one means less guidance and involvement altogether, not fewer screen checks.
- UN paragraphs 75 and 76: a picture a minute is routine, and harder to defend each year. It left out that paragraph 75 also gives the child **a right to object** to such surveillance, naming commercial, school and care settings, not homes [13]. My reading for a home: a child can ask for the pictures to stop, and gets a reasoned answer. GUESS
- The strict-limits figures (56 and 79 minutes) match the paper. The first faded with age. Neither shows cause.
- Family Link on some over-13 Chromebooks: Google's wording is as reported [16]. It matters only if a child is still on Family Link then.

## 5. The plan I would put in its place

| When | Pictures | Who opens them | Copied messages |
|---|---|---|---|
| Up to Year 5 | On, 7 days | Either parent | Off until legal advice |
| Year 6 | On, 7 days | Either parent. The child sees who looked | Named worry only |
| Years 7 and 8 | On, 8 days | Weekly, together. Alone only for a reason told the same day | Off |
| First day of Year 9 | **Off** | Nobody | Off |
| Going back, until 16 at the latest | Four weeks at most, child told first | With the child, unless someone is in danger | Off |

"Weekly, together" is a promise between people. The server cannot enforce it, and should not try. The record of looks lets both sides check.

**Work, in order:**

1. **0.1 and 0.2:** nothing new. (NC4 is already in the fix queue.)
2. **Before Year 6:** show the child who looked.
3. **Before 0.3 is used on real messages:** a switch for each child that stops the *copying*, not only the search. Test with pretend children: child 1 off, child 2 on. Both open the same document with one comment. Nothing copied from child 1 reaches the server or waits on the laptop. Child 2's is found.
4. **The year before Year 9:** pictures off for one child, as change C describes, plus copied words and reading.
5. **Drop:** days kept per child.

**Cost:** £0. It drops one piece of work and adds one smaller switch, only if 0.3 is used.

### Exact edits to `research.md`

- Short answer 6: replace with "The first code gap is that the child cannot see who looked. Keep one number of days for all children."
- Pictures row, Years 7 and 8: "3 days" becomes "8 days, every child, told first". Delete change B and the "57% less" storage line.
- Add the copied messages row from 1.4.
- Rule 3: add "The pictures always stop on the first day of Year 9. Only the other rows wait."
- "394 blackmail reports in 2025, up 34%" becomes "394 in 2025, against 151 in 2024", with link [1].
- "None of a written family agreement" becomes "One large trial of a family media plan made no measurable difference", with link [6].

### Measure later

After four weeks of real use, a parent runs `node admin.mjs record`. For each child count: days a parent opened; days that led to a talk; and, by asking the child, talks that felt fair. **If fewer than one day in seven was opened, look on two set days a week and say so to the child.** If a month passes unopened, stop the pictures. These thresholds are GUESSES.

## 6. Not checked

- The pooling of 31 studies (E4) and the Commons Library paper (L4) refused again. "-0.40" and "-0.15" stay GUESS, and nothing here rests on them.
- "6 of 38 tests" in the 2026 review (E10) is not in its abstract. Do not repeat it.
- The Belgian study (E11): a Flemish summary says 31 children aged 9 to 12, mostly positive about parents' oversight, and **not feeling constantly watched** [14]. A picture a minute is constant, so it does not reassure us.
- The Children's Commissioner's guide could not be read. A parent should.
- NSPCC advice was not opened. A search found no Ofcom figures for checking by age.

## Links

All opened 22 December 2026 unless marked.

1. Internet Watch Foundation, 9 October 2026, counts for 2022 to June 2026: https://www.iwf.org.uk/news-media/news/record-number-of-uk-under-18s-facing-sextortion-online-as-experts-say-no-time-to-lose-on-nudity-blockers-for-teens-phones/
2. The same, 7 April 2026: https://www.iwf.org.uk/news-media/news/nine-reports-a-week-from-uk-children-facing-online-sextortion-as-charity-warns-record-year-just-tip-of-the-iceberg
3. The same, 2025 annual report, Report Remove: https://www.iwf.org.uk/annual-data-insights-report-2025/child-reporting-services/report-remove
4. Brinberg and others, 29 October 2026: https://pmc.ncbi.nlm.nih.gov/articles/PMC13726872
5. Privacy invasion and secrecy among Chinese adolescents, 12 April 2023: https://doi.org/10.1007/s10964-023-01771-0
6. Family media use plan trial, April 2021: https://doi.org/10.1001/jamapediatrics.2020.5629
7. Family conflict and parental monitoring, 11 February 2025: https://pmc.ncbi.nlm.nih.gov/articles/PMC12140220
8. Serious Crime Act 2015, section 76: https://www.legislation.gov.uk/ukpga/2015/9/section/76
9. Children's Wellbeing and Schools Act 2026, policy notes (*search summary only*, not opened): https://assets.publishing.service.gov.uk/media/6a2a8a83c39255c595b506c3/CWSA_Policy_Summary_Notes.pdf
10. Government response, July 2026: https://www.gov.uk/government/consultations/growing-up-in-the-online-world-a-national-consultation/outcome/growing-up-in-the-online-world-government-response-july-2026
11. American Academy of Pediatrics, 4 December 2025: https://www.aap.org/en/patient-care/media-and-children/center-of-excellence-on-social-media-and-youth-mental-health/qa-portal/qa-portal-library/qa-portal-library-questions/balancing-online-safety-and-independence-parental-monitoring-by-age/
12. Government, 8 June 2026: https://www.gov.uk/government/news/newguidance-on-screen-use-for-children-aged-5-16
13. UN General Comment 25 (copy), 2021: https://www.childrens-rights.digital/background/detail/material/1731
14. Mediapunt Vlaanderen, summary of the Belgian study, undated: https://www.mediapuntvlaanderen.be/onderzoekfiches/kinderen-over-ouderlijk-toezicht-belang-van-autonomie-en-privacy
15. Internet Watch Foundation, 2025 annual report, sexually coerced extortion: https://www.iwf.org.uk/annual-data-insights-report-2025/emerging-and-persistent-harms/sexually-coerced-extortion
16. Google, Chrome for supervised children, undated: https://support.google.com/families/answer/7087030?hl=en-GB
