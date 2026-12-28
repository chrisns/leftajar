# What children think of monitoring: what is wrong with the research

Challenge to `research.md` in this folder, 22 December 2026. Reading only. No code was run and no child was asked.

**PROVEN** = read in our frozen code. **DOCUMENTED** = the source says so. **GUESS** = my judgement. After a source: **(text)** I searched the paper's own text, **(abstract)** abstract or record only, **(tool)** a tool's summary of the page.

## Verdict

**The main advice survives: say why, build no agreement feature, talk rather than add screens.** Nearly every figure I checked is right. Five things need changing.

1. **"Mostly accept" is too kind for what Leftajar does.** Children accept a parent glancing, and seeing searches. In the closest study, most did **not** accept parents reading messages. Our pictures show messages. That study is in our own notes, and the research left it out.
2. **The stopping rule cannot be carried out.** It says to stop pictures for one child for a week. Nothing does that without also removing Leftajar, and in 0.2 that means removing the limits.
3. **After `remove-laptop`, the child's sign is untrue.** It says "Pictures are not working" while pictures are still being taken. The research found the cause and missed this. Patch in section 2.
4. **The tally of what a child tells you will raise false alarms.** The numbers are too small for the job given to it.
5. **The "why" line is right, but rests on the weaker evidence, and is not urgent for 0.1.** 0.1 is not meant for a real child for long.

## 1. "Young children mostly accept parents looking"

### The closest study says something less comfortable

Twelve US children aged 7 to 12 judged ten features of a real monitoring app, in 2018. DOCUMENTED [1] (text), pages 4 to 6.

| Should a parent be able to... | Children who said yes |
|---|---|
| see where you are | 10 of 12 |
| see your contacts | 9 of 12 |
| see your searches | 9 of 12 |
| see the pages you visited | 7 of 12 |
| see all your social media | 7 of 12 |
| **read your text messages** | **5 of 12** |

- One who said yes to messages wanted it only when there was a "bad" one, not full access. One feared that school research would be misread.
- In their own designs, the children strongly preferred **limits to being watched**.
- **Limits:** twelve children, already used to technology design work. The paper says the numbers are too small for statistics, and gives no split by age.

`topics/oversight.md` already has this study, but not the messages row. The research says older studies there are "not repeated". Its headline is misleading without this one. **Better headline:** *children this age mostly accept parents checking on them for safety. They are split on messages. I found nobody who has asked about a constant record.*

**What follows:**

- 0.1 is watching without limits: the half that these children liked less. One more reason not to put a real child on it for long.
- "What your friends type" is the hard part of the talk. Ask about it by itself: "How do you feel about us seeing what you and your friends write?" GUESS that an objection will come here.
- 0.3 copies and searches messages. Treat it as a new thing to be told, not as an update.

### Two other sources were stretched

- **The regulator's worry about small risks [2] is about school apps.** It says that classroom behaviour reported home, by apps such as ClassDojo, may discourage risk-taking in class. The research gives it as a general point about watching at home. The study is 30 children aged 8 to 17, so "many homes" is too strong. DOCUMENTED (text), pages 7, 40 and 41. It still fits our case by analogy. GUESS
- **"37% of 8 to 10 year olds tried to get round controls" [3] is correct,** but the question was about controls and restrictions, not about being watched. It bears on 0.2, not on how children feel about pictures. DOCUMENTED (text), pages 28 and 29.

### A Belgian study was missed

31 children aged 9 to 12 were mostly easy about parents' oversight, and **did not describe being constantly watched**. DOCUMENTED [4] (abstract, and a tool's summary of a Flemish page). `future/growing-up/` has it. It fits the pattern: calm about oversight that is *not* constant. It gives a picture a minute no comfort.

### What stands

- The US study of ages 5 to 11 [5] is reported fairly (text), page 9. One exception was left out: a child who put her own privacy before her mother's right to know.
- Ages 4 to 7 positive, 8 to 10 neutral, adults negative, about tracking other people's things [6]: correct (tool). The scenes were imaginary and about objects, so it says little about being pictured oneself.
- The Estonian study [7] can move from "search" to DOCUMENTED (abstract): 20 children aged 8 to 13 did not feel invaded, but wanted the limits **agreed together**. See section 4.

## 2. "Remove-laptop does not stop pictures"

**True, and on purpose.** PROVEN by reading. `extension/src/state.ts` says of a laptop the server refuses: "Pictures are still taken and kept." A test, "keeps pictures when the server forgets it, and sends them after joining again", expects it. It is useful if a server has lost its records. Do not "fix" it.

**Two consequences were missed:**

1. **The sign tells the child something false.** When refused, `sign.ts` shows "Pictures are not working. It is not your fault." They are working: they are taken and stored.
2. **They can arrive later.** Up to 7 days or 3,000 pictures are kept (`shelf.ts`). Join again for the same child, and they are sent. So a parent who used `remove-laptop` as a pause could later receive the week they had promised not to picture.

`redteam/18.md` noticed the sign and the kept queue, but not that the words are untrue. It is not in `must-fix.md` or, by text search, in `FIX-QUEUE.md`.

**Patch, `leftajar/extension/src/sign.ts`.** The same two lines are in `leftajar-next/trial`. Not run.

```diff
   bad: 'Pictures are not working. It is not your fault.',
+  kept: 'Pictures are still on, but they cannot be sent. Please tell a grown-up.',
@@
-  const title = !data.joined ? signs.new : data.refused || data.failedInARow >= failingAfter ? signs.bad : signs.on;
+  const title = !data.joined ? signs.new : data.failedInARow >= failingAfter ? signs.bad : data.refused ? signs.kept : signs.on;
```

**Test:** in that same test, `extension/test/worker.test.ts` line 373 in both copies, change `signs.bad` to `signs.kept`. It must fail before the patch. Line 268, after ten failed minutes, stays.

**And one line beside `remove-laptop`** in the help text of `server/src/admin.ts`: "for a lost laptop. It does not stop pictures being taken."

## 3. The stopping rule needs a way to stop

"Stop pictures for that child for a week" is the best idea in the file. It does not work as written.

| Way to stop | What really happens |
|---|---|
| `remove-laptop` | Pictures go on (section 2). PROVEN by reading |
| Take the extension off in Google Admin | Pictures stop once it has gone. So do **all 0.2's limits and blocking**, and pictures still waiting are lost (`INSTALL.md`). The laptop must join again, and then counts as a **second** laptop, while the old one says "No word" every day (`redteam/4.md`). By reading. Not tried on a Chromebook |
| A switch for one child | None found, by text search of 0.1 and of the 0.2 and 0.3 copy. `future/growing-up/` found none either, and put it years away |

**What to do instead, at no cost:**

- **If a child has an old account, keep it, with Family Link still on, until the week 8 check is done.** To pause, the child signs out of the managed account and uses the old one. Family Link's limits apply there, and pictures stop at sign-out. `topics/migration.md` already keeps the old accounts and names this as the way back. Any homework made in the managed account must be shared with the old one.
- **Try it with the pretend child first.** Sign out for ten minutes and use the old account. Pass: the parent page has no picture for those ten minutes, and a Family Link limit still bites. GUESS until then.
- **If Family Link is on, do not turn it off before that.** Otherwise there are only two choices: watched, or no limits.
- **If a pause is really needed twice,** build the per-child switch. `growing-up/research.md`, change C, lists what it must do. Do not build it now.

## 4. Agreements

**"No good evidence for signed agreements" is fair. But one page of parents' promises has none either.** The file asks proof of the first and not of the second. It should say plainly that both are judgement.

About the one trial [8], DOCUMENTED (tool):

- The result is right: -0.1, range -1.1 to 0.9.
- It measured what teenagers **said** about eleven statements, such as talking with parents about media. It did not check whether rules were kept.
- Nobody checked that a plan was signed, or made together. So it is not really a trial of signed agreements.
- **Left out:** a second measure, how much technology mattered to them, fell slightly (-2.2, range -4.2 to -0.2), and also among the younger teenagers. It was one of several extra measures, and nearly half the people had dropped out. Give it little weight, but report it.

What children say leans against a page that only parents write. The Estonian children wanted limits agreed together [7]. US children wanted reasons, and rules that parents keep too [9] (text). **So keep the promises, but make one real choice with the child and write it on the page.** For example: which day you look together. Do not offer what you will not give. GUESS

The study of children's promises can also move from "search" to DOCUMENTED (abstract): 406 children aged 7 to 12. Promises cut cheating in India, not in Germany [10].

### Promise 1 is broken on day one

"We will never look in secret." In ordinary use a parent opens the page on a phone, and the child does not know. The research admits this, keeps the sentence, and asks parents to announce each look. I doubt anyone will, every time. GUESS

**Use instead:** "The laptop never takes pictures in secret. We may look when you are not there. Ask us any time if we have, and we will tell you."

It can be kept from the first day. Go back to the stronger promise when `redteam/13.md` Fix 4 (showing who looked) is on the child's page.

## 5. The "why" line

**Keep it.** The setup page asks only that the notice be read aloud. A parent who follows `INSTALL.md` and never opens `topics/` is not prompted to give a reason. PROVEN.

**The better evidence was in our own notes.** The file leans on design sessions about *limits*, paid for by a phone company, and on app reviews. `future/homework-or-interest/research.md` section 3 has experiments:

| Finding | Who | Source |
|---|---|---|
| Children told a camera would watch them do an activity were later less interested in it | Pre-school, 1975 | [11] (abstract) |
| Limits given in a bossy way lowered enjoyment and creativity. Limits given as information did not | 44 children in the first two years of US school, 1984 | [12] (abstract) |
| Interest was lowest when the watcher gave **no reason** | Adults, 1993 | [13] (abstract) |

DOCUMENTED. All were short and about one activity, and none was about a home. The first also bears on the file's "likeliest harm", a child who goes quiet: there is some evidence, not only a guess, that watching can dull a young child's interest.

**Change the words slightly.** The file says fear of trouble is the feeling to design for. Its own line then ends on "what is homework and what is fun", which can sound like a test. Add three words:

```diff
   'This laptop takes a picture of your Chrome windows once a minute, while it is being used. It does this for homework too.',
+  'Your grown-ups want to help if someone is unkind. They also want to see what is homework and what is fun. Both are fine.',
```

That is 24 words. With `tune/12a.md`'s merged lists it makes 218 for 0.1 and 319 for 0.3, so set those limits to **220 and 320**, not 215 and 316. GUESS that a child hears it as meant: ask them.

**Not "the one change before 0.1".** `INSTALL.md` says to start with a pretend child, and to use a real one "once there are limits you are happy with". So it must be in before the first **real** child, which means with 0.2. Make it one edit with the `12a` list. Do not hold 0.1 for it.

## 6. The checks after it starts

**Row 5, the tally, should not trigger anything.** Suppose a child tells you about 5 things in an ordinary fortnight. By chance alone, a fortnight gives 3 or fewer about **27%** of the time. With, say, two children and two later fortnights, the chance of at least one such drop is about **71%**, with nothing wrong. (A simple counting model, with 5 assumed and each fortnight independent. A shaky starting count makes it less reliable still.) School holidays and a new account would move it too.

Keep the habit of noticing. Drop the count, and take it out of the stopping rule.

**Row 4 is a leading question from the person who watches.** A worried child may just say no. The US study asked what an imagined friend would do, and heard "scared" [5] (text), pages 7 and 9. **Ask first:** "If a friend had a laptop like yours, what might they not do on it?" Then ask about them. GUESS that it works better here.

**New stopping rule:** pause if a child asks more than once to stop, is upset about it, starts avoiding the laptop, or names something harmless they have given up. A parent can call it. GUESS

## 7. What it missed

- **Friends.** `topics/screens-child.md` gives the child a line to say: "My laptop takes pictures of the page, so my mum and dad might see this." It also says to tell the parents of regular friends. The new talk drops both. Put them back at step 3. Other children's words are in the pictures, and nobody has asked them.
- **The least intrusive way.** The research quotes the UN guidance on "routine" correctly. The same paragraph, 75, also says to consider the least intrusive means that would do the job [14] (text). It is addressed to governments, but it is a fair question for week 8: *would fewer pictures have told us the same?* By hand: of the pictures that led to a talk, how many were on screen for five minutes or more? If nearly all, a slower rate would have done.
- **Telling a child before an update.** The file says to repeat the talk before 0.2 and 0.3 reach a child. Updates install themselves, so somebody must hold that version back. The release tool already can: a version reaches a child only after `npm run promote`. So the rule is: **no `promote` of new watching until the talk is done.** PROVEN that the step exists. Add it to `INSTALL.md`, "Give it to a child when the trial is happy".

## 8. Exact edits to `research.md`

| Where | Change |
|---|---|
| Section 1, item 1 | Use the headline in section 1 above |
| Section 1, item 2 | "before a real child joins, so with 0.2" |
| Section 2, first table | Add [1], with 5 of 12 on messages |
| Section 3, regulator's worry | "about school apps that report behaviour home; 30 children" |
| Section 3, agreements | Add what the trial measured, and that parents' promises are untested too |
| Section 5 | The line and the limits above |
| Section 6 | Promise 1 as above, one real choice, and the lines about friends |
| Section 7 | Row 4's first question, row 5 out of the stopping rule, the pause by old account |

## 9. Not confirmed

- [4], [7] and [10] to [13] are abstracts from a public index. [6] and [8] came through a tool that summarises. Check figures by eye before quoting them outside the project.
- The illustrated booklet, and trust and cheating: both match their pages (tool). The invisible-person study still would not open.
- UK advice for parents of 5 to 18s: the announcement of 17 December 2026 says "in the New Year" [15] (tool). I found nothing published.
- I found no study of routine screen pictures at home with children this age, in ten more searches. The research's "honest gap" stands.

## Sources

All opened 22 December 2026.

1. McNally and others, CHI, April 2018: https://pearl.umd.edu/wp-content/uploads/2018/08/2018-McNally-CHI-ParentalMobileMonitoring-Paper.pdf
2. ICO, Children's Data Lives, year 3, 19 August 2026 (date from the research): https://ico.org.uk/media2/y54pciwa/childrens-data-lives-report-2026.pdf
3. ICO, Children's and Parents' Attitudes, 19 August 2026 (date from the research): https://ico.org.uk/media2/5n2dgxzi/childrens-and-parents-attitudes-on-infomation-rights.pdf
4. De Wolf and others, 26 June 2025: https://doi.org/10.1080/17482798.2025.2511712 . Summary read: https://www.mediapuntvlaanderen.be/onderzoekfiches/kinderen-over-ouderlijk-toezicht-belang-van-autonomie-en-privacy
5. Kumar and others, 2017: https://pearl.umd.edu/wp-content/uploads/2019/01/Kumar_etal-2017-CSCW.pdf
6. Gelman and others, 2017: https://pmc.ncbi.nlm.nih.gov/articles/PMC5675834/
7. Sukk and Siibak, 26 December 2021: https://doi.org/10.1080/17482798.2021.2014646
8. Moreno and others, 25 January 2021: https://pmc.ncbi.nlm.nih.gov/articles/PMC7835954
9. Joan Ganz Cooney Center, winter 2026, pages 6, 20 and 29: https://joanganzcooneycenter.org/wp-content/uploads/2026/02/jgcc_familytechcycle.pdf
10. "Cheating and the effect of promises in Indian and German children", 2023, by search: https://api.openalex.org/works?search=promise%20cheating%20children%20India%20Germany%20Kanngiesser&per-page=3
11. Lepper and Greene, 1975: https://doi.org/10.1037/h0076484
12. Koestner and others, 1984: https://doi.org/10.1111/j.1467-6494.1984.tb00879.x
13. Enzle and Anderson, 1993: https://doi.org/10.1037/0022-3514.64.2.257
14. UN General Comment 25, 2 March 2021, paragraphs 75 and 76: https://digitallibrary.un.org/record/3906061/files/CRC_C_GC_25-EN.pdf
15. UK government, 17 December 2026: https://www.gov.uk/government/news/reclaiming-childhood-young-people-at-heart-of-governments-plan-for-britain

Ours: frozen `leftajar/extension/src/sign.ts`, `state.ts`, `shelf.ts`, `worker.ts`, `setup.ts`, `extension/test/worker.test.ts`, `parent/src/words.ts`, `server/src/admin.ts`, `laptops.ts`, `release/src/cli.ts`, `INSTALL.md`; the same sign and test in `leftajar-next/trial`; and the notes named above.
