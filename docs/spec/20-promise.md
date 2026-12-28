# Asking and answering. What must happen

23 December 2026. Written from the project's decisions, `design-v3.md`, the words written for the child, `TEST-PLAN.md`, the reviews and the other promise files. **No product code was opened, and nothing was run on a laptop.** While writing it I read the first part of `20-code.md`, the code-reading half of this job. **Nothing here rests on it.** Reviews that quote code are marked PROPOSED at most.

**Where this sits.** Asking is 0.2. 0.1 has no Ask button, so nothing 0.1 shows or says may promise one (`tune/15.md`; the notice is `9-promise.md`).

**How complete:** 124 combinations in six tables, folded into 40 rows. A script checked that each combination fits exactly one row. This shows no gap or overlap inside a table. It does not show that the answers are right. Some rows are OPEN. Table 7 is a list.

**Not repeated here:** how long a question waits and what the child reads meanwhile (`4-promise.md` 10), orders on the way (`4-promise.md` 11), which page offers a button (`18-promise.md` 7) and whether an opened site opens (`18-promise.md` 10), gifts (`15-promise.md` 5 and 6), the parents' home screen (`12-promise.md` 13), who may see and answer (`10-promise.md`), "For school" presses and their answers (`9-promise.md` 11, `15-promise.md` 8), a call for help and "Can this one go?" (`4-promise.md` 13, `5-promise.md`).

**What is school work is not decided here.** `context/DESIGN.md` did not exist when I wrote this. One small replaceable function answers for each page on no list.

## The promise in ten lines

1. A child can ask for more time or for a site. A named parent answers. Nothing else does.
2. **Silence is never a no and never a yes,** and never blocks the next question.
3. Help is never asked for, because it is never shut.
4. "Asked" is said only when home has the question. **It does not mean a parent has seen it,** and the words must not suggest it.
5. One wish, one question, one answer, one gift.
6. The first answer stands. The second parent is told who said what.
7. No yes that opens nothing: the parent is told before the tap, and the child is not told they have what they do not.
8. A yes about time is for the day it was asked. No minutes turn up tomorrow.
9. An answer never pulls a child out of homework, and never moves a page by itself.
10. Only the child who asked, and both parents, see the question and the answer.

## Marks

| Mark | Meaning |
|---|---|
| **DECIDED** | The project decided it, or it is a fixed rule of the job |
| **WRITTEN** | design-v3, the child's words, the test plan or a study it relies on says it. No parent has agreed it separately |
| **DERIVED** | Follows from the above. No source says it in so many words |
| **PROPOSED** | Only a review, a plan or another promise file says it |
| **MINE** | Nobody has said it. A guess to be agreed |
| **OPEN** | Sources disagree or are silent. Do not build a guess |

Platform claims would be marked PROVEN, DOCUMENTED or GUESS. There is one, a GUESS, in table 6.

*design n* = `design-v3.md` section n. *policy* = `topics/time-policy.md`. *child-ux*, *parent-ux*, *blocking* = the files in `topics/`. A name such as ask.sent or yes.time is a line of the child-ux copy. U and B = `TEST-PLAN.md`. *design-draft* was replaced by design-v3 and is used only where design-v3 is silent.

Alex and Sam are invented parents, Juniper and Rowan invented children.

## Findings: settle these first

| | Finding | Suggested answer | Who |
|---|---|---|---|
| **1** | **Can a question about time be answered the next day?** `4-promise.md` 10.2 lets one that was never sent go after 04:00, with a yes counting for the day it is given. `12-promise.md` 13.3 shows the parent nothing for a question past its end, and `tune/15.md` says the time question from yesterday is not offered. Both cannot be built. child-ux (ask.expired) ends it at bedtime instead, and *policy* when the laptop closes | It ends at 04:00, one rule. After that no card and no yes. An unsent one is dropped and the child reads "Nobody answered". Then correct `4-promise.md` 10.2. **Ending at 04:00 also lets a parent say yes after bedtime,** with a later end | Builder, unless a parent objects |
| **2** | **A yes about time that the laptop hears too late.** U47 and `4-promise.md` 10.7 say the yes still pops up. `tune/15.md` says it does not. Popping up with the usual words would tell the child they have minutes they do not. Saying nothing makes it look as if nobody answered | Show it, with the truth: "Alex said yes yesterday. That was for yesterday." | Builder |
| **3** | **Nobody is told that a question is waiting.** No phone notice is planned for this (`tune/15.md`), though parent-ux 5 describes one and child-ux says "We asked {grown}". A child may sit and wait for a card nobody has opened. Answering also works only on the home Wi-Fi (G40) | Keep no notices for now. Change the words: "We have your question. Go and tell them too." Count the questions for two weeks before building a ring (`TUNE-QUEUE.md` M8.7) | A parent: all right with no ring? |
| **4** | **How soon may they ask again after a no?** Time: 30 minutes (child-ux, parent-ux), until tomorrow (design-draft), or no rest (`redteam/6.md`). A site: 7 days, one evening, or until tomorrow. design-v3 says nothing | No rest in the first version. The card shows the no from today, so the second parent sees it. Add a rest only if asking again becomes a nuisance | A parent |
| **5** | **parent-ux presets "Homework" when the child said it was for homework.** One tap then takes the child's word as the answer, against "context decides" | Preset nothing. Show what the child said beside the choices | Builder |
| **6** | **A search that names a help service, or a private page, must not travel inside a question.** "Ask for this site" carries an address. I found no source that says what it carries from a results page, a sign-in page or a bank | Carry no search words and nothing after "?". For a page that is never pictured, offer no Ask button. If its site is shut, the child asks in person | Builder, test A6 |

## 1. Pressing Ask (0.2)

Which cover or page offers the button is `18-promise.md` table 7. "Waiting" means unanswered and not past its end (`4-promise.md` table 10). "The same question" is any question about time, or one about the same site or page.

48 combinations, 8 rows.

| | What they ask for | The laptop has joined | The same question is waiting | Five site questions wait | Home answers | What must happen | Status and source |
|---|---|---|---|---|---|---|---|
| **1.1** | a help site | any | any | any | any | **Nothing to ask.** It opens. No question is made, stored, counted or shown | DECIDED |
| **1.2** | more time / a site | no | any | any | any | No Ask button. "Ask a grown-up to join it." It could not be sent | DERIVED. PROPOSED: `18-promise.md` 7.8 |
| **1.3** | more time / a site | yes | yes | any | any | "You have asked already." **No second card.** Their first words stay | WRITTEN: ask.already, U47 |
| **1.4** | more time | yes | no | any | yes | Sent. Only then: "We have your question. Go and tell them too." Waiting site questions never block this | WRITTEN: ask.sent, `4-promise.md` 10. The words: MINE, finding 3 |
| **1.5** | more time | yes | no | any | no | "Not sent yet. You can go and ask." Kept, and sent at the next contact | WRITTEN: ask.offline. Words: `4-promise.md` 10.1 |
| **1.6** | a site | yes | no | yes | any | Refused: "A lot of questions are waiting. Go and ask." Nothing is stored, and nothing old is pushed out | WRITTEN: U47. Last part: MINE |
| **1.7** | a site | yes | no | no | yes | As row 4, for a site | WRITTEN: design 8, ask.sent. The words: MINE |
| **1.8** | a site | yes | no | no | no | As row 5, for a site | WRITTEN: ask.offline |

- **A press is one question,** however many times the button is pressed. DERIVED: design 11, one tap counts once.
- **Words are never needed.** A young child picks a picture or nothing, and no amount. WRITTEN: child-ux 4.
- **The reason picked changes nothing by itself.** "For school" on a question is what the child says, and a parent reads it. DECIDED: context decides.

## 2. Asking again after an answer, or after none

"Today" is the day that turns at 04:00.

12 combinations, 7 rows.

| | What it is about | What happened last time | What must happen | Status and source |
|---|---|---|---|---|
| **2.1** | time | no, under 30 minutes ago | **OPEN: finding 4.** Suggested: they may ask, and the card says "Sam said no at 17:10" | OPEN. Rest: WRITTEN, child-ux 4. No rest: PROPOSED, `redteam/6.md` |
| **2.2** | time | no, earlier today | May ask. The card shows the no from today, with the name and time | WRITTEN: U64, design-draft step 6 |
| **2.3** | time | no, 1 to 6 days ago / no, 7 days ago or more | May ask. The old no is not shown | WRITTEN: U64 |
| **2.4** | the same site | no, under 30 minutes ago / no, earlier today / no, 1 to 6 days ago | **OPEN: finding 4.** The drafts give different rests: until tomorrow, one evening, 7 days | OPEN: `18-promise.md` finding 7 |
| **2.5** | the same site | no, 7 days ago or more | May ask | DERIVED: the longest rest any draft has is 7 days |
| **2.6** | time / the same site | yes, now used up or ended | May ask. The earlier yes is not held against them | DERIVED: `4-promise.md` 10.6 |
| **2.7** | time / the same site | nobody answered and it ended | May ask at once. **Silence is never a no, and never a yes.** It never blocks the next question | WRITTEN: U47, design-draft step 6. Never a yes: PROPOSED, `redteam/6.md` |

## 3. A parent answers a question about time

An answer is for one question, from one child. What a gift does in each state of fun is `15-promise.md` table 5, and it is the same here.

16 combinations, 6 rows.

| | The question | The answer | The minutes could be played now | What must happen | Status and source |
|---|---|---|---|---|---|
| **3.1** | is from before 04:00 | any | any | **No card and no yes.** If a tap still arrives: "That question was from yesterday. Nothing was changed." No minutes are added | PROPOSED: `tune/15.md`, `12-promise.md` 13.3. The words: MINE. Finding 1 |
| **3.2** | is from today | yes, as asked | all | The minutes are added to today. "Alex said yes. You have 15 more minutes." | WRITTEN: yes.time, design 8 |
| **3.3** | is from today | yes, fewer | all | Added. "Alex said yes to 10 minutes." The child can see it is fewer | WRITTEN: yes.less |
| **3.4** | is from today | yes, more | all | Added. The words give the number given, not the number asked | DERIVED: yes.time |
| **3.5** | is from today | yes, as asked / yes, fewer / yes, more | not all, or none | **The parent is told before the tap** how many can be used, and is offered a later end. The child is never told they have minutes that open nothing: the words say when they can be used, or that fun is stopped | Parent: WRITTEN, policy G2; `15-promise.md` 5. Child words: MINE |
| **3.6** | is from today | no | any | Nothing opens and no minutes are lost. "Alex said no", with their words if any. A reason is never required | WRITTEN: no.now, answer.note. No reason needed: MINE |

- "Fun until" moves only the end. It gives no minutes, so **on its own it does not answer the question.** DECIDED for the end. The second part: MINE.
- "Give 15 min" pressed on the home screen while the card is on show **is** the answer. WRITTEN: parent-ux 6, rule 5; `15-promise.md` 6.7.
- A gift that reaches the laptop after its day has ended adds nothing, and the parent is told. WRITTEN: policy E64.

## 4. A parent answers a question about a site

The sheet starts from the narrowest thing: this page, then this part, then the whole site (*blocking* 9). Whether an opened page is in fact open (another rule, fun shut, homework shut) is `18-promise.md` table 10.

16 combinations, 7 rows.

| | The answer | For how long | What is opened includes the page asked about | What must happen | Status and source |
|---|---|---|---|---|---|
| **4.1** | no | any | any | Nothing changes on any list. "Alex said no to (site)", with their words if any. A no to a question does not put the site on the shut list | WRITTEN: no.site. Last part: MINE |
| **4.2** | yes, homework / yes, fun / yes, could be either | any | no | **Not accepted.** The child must never read "yes" about a page that stays shut | DERIVED: `18-promise.md` 10.1 |
| **4.3** | yes, homework | just today | yes | Open and free until the day turns. The child reads until when | WRITTEN: yes.school, yes.today, policy D1 |
| **4.4** | yes, homework | always | yes | Added to the homework list **of this child**. Free from now | WRITTEN: design 8, parent-ux 2 |
| **4.5** | yes, fun | just today | yes | Open until the day turns, and uses fun time. "It uses up your play time." | WRITTEN: yes.site, yes.today |
| **4.6** | yes, fun | always | yes | Added as fun. Uses fun time | WRITTEN: yes.site, design 8 |
| **4.7** | yes, could be either | just today / always | yes | Open. **Whether a minute there costs is asked of the one function,** page by page. The yes does not settle it | WRITTEN: design 5. DECIDED: context decides |

- **Nothing is chosen for the parent by what the child said.** Their words are shown beside the choices. MINE, finding 5.
- A question about a site is answered for the child who asked. Adding it for another child is a list change, made on purpose. MINE.
- A parent may close one document by its own address, later, without taking the site back. DECIDED.

## 5. A second tap, or a second parent

Gifts that are not answers, and two gifts, are `15-promise.md` table 6. Orders on their way to a laptop are `4-promise.md` table 11.

8 combinations, 4 rows.

| | The first answer was | The second tap is | What must happen | Status and source |
|---|---|---|---|---|
| **5.1** | any | the same tap sent again | Counts once. The same reply as the first time. No second gift and no second line | WRITTEN: design 11, policy E66 |
| **5.2** | any | other parent, agreeing / other parent, disagreeing | **The first answer stands.** The second parent reads who said what, and "Nothing was changed". The line stays on screen, and does not vanish with the card | WRITTEN: policy E67, B10. PROPOSED: `redteam/24.md` |
| **5.3** | yes | same parent, a different answer | The answer is not rewritten. To undo minutes, take them back; for a site, change the list. The child is told of the change by name | DERIVED: parent-ux 6, policy G6. Telling: PROPOSED, `redteam/24.md` |
| **5.4** | no | same parent, a different answer | The answer is not rewritten. A gift, or opening the site, is a new thing, named and shown to the child | DERIVED: `10-promise.md` 9 |

- Two taps in the very same second: one is first. Neither parent has to agree with the other. WRITTEN: parent-ux 6.

## 6. The answer reaches the child

"After 04:00" means after the day of the answer has turned. Where the child is makes no difference to those three rows.

24 combinations, 8 rows.

| | The child is | The answer | The laptop hears it | What must happen | Status and source |
|---|---|---|---|---|---|
| **6.1** | on our page or cover | yes to time / yes to a site | the same day | Shown at once, with a button back. **Nothing moves until they press it** | WRITTEN: yes.time, yes.site. `15-promise.md` 5.2 |
| **6.2** | on our page or cover | no | the same day | Shown at once, with who said it | WRITTEN: no.now, no.site |
| **6.3** | in homework or another page | any | the same day | A banner that does not cover the work, and stays until tapped. **It never pulls them out of homework** | WRITTEN: child-ux 3 and 4 |
| **6.4** | where we cannot draw | any | the same day | Shown on the next page where we can, and kept on their own page. A yes works whether or not it has been read | GUESS that we cannot draw: child-ux 3. Kept: WRITTEN, see.asks |
| **6.5** | away: shut, asleep or off the home Wi-Fi | any | the same day | The parent reads "waiting", never "done". The child reads it at the next contact | WRITTEN: design 8, ask.offline |
| **6.6** | any | yes to time | after 04:00 | **No minutes.** The child is not told "you have more minutes". Suggested: "Alex said yes yesterday. That was for yesterday. You can ask again." | OPEN: finding 2. No minutes: WRITTEN, policy E64 |
| **6.7** | any | yes to a site | after 04:00 | "Always" opens now. "Just today" has ended, and says so | WRITTEN: U47, parent-ux 4 |
| **6.8** | any | no | after 04:00 | Nothing pops up | PROPOSED: `redteam/14.md`, `4-promise.md` 10.10 |

- The answer is shown once as news, and listed on the page of the child with what they asked. WRITTEN: see.asks.
- A note is shown word for word, and can be read aloud. WRITTEN: answer.note.
- Two laptops: an answer reaches each. Minutes are one pot for the child, not one per laptop. WRITTEN: policy O1.

## 7. What a question carries, and who sees it

A list, not a table of combinations.

| | Rule | Status and source |
|---|---|---|
| **7.1** | Who, what, when, and their words if they gave any | WRITTEN: design 8, `12-promise.md` 13.2 |
| **7.2** | For a site: enough to know which page. "Your grown-ups will see which page it was" is said beside the button | WRITTEN: block.new, B9 |
| **7.3** | No search words, nothing after "?", nothing from a page that is never pictured | A search naming a help service: DECIDED not to be pictured; keeping it out of a question is DERIVED. The rest: MINE, finding 6 |
| **7.4** | Words the child types are shown as typed, to both parents. No software judges them and they change no rule | WRITTEN: ask.say. Last part: DERIVED |
| **7.5** | Both parents and that child. Never another child | DECIDED: one account per child. `10-promise.md` |
| **7.6** | Deleted with the days it belongs to, answer and note included. A deleted question never shows as waiting again | DERIVED: `5-promise.md`. Never again: PROPOSED, `FIX-QUEUE.md` NC4, NC6 |
| **7.7** | No count of the questions or noes of a child is shown as a score | WRITTEN: child-ux 5, no scores or comparison |
| **7.8** | If a site with a waiting question joins the help list later, the question goes and the rest of the page still loads | PROPOSED: `FIX-QUEUE.md` NC2 |

## Tests

Each is one file or one short sitting. None needs a load test.

| | Do | Pass |
|---|---|---|
| **A1** | Table 1 in one loop, 48 cases | Each matches its row. A help address leaves nothing in any store |
| **A2** | Table 2 with a made-up clock. Leave OPEN rows out until a parent answers | Each fits |
| **A3** | Tables 3 and 4 against a test server: asked at 23:50, answered at 00:10 and at 04:10 | Yes at 00:10, nothing at 04:10. The laptop and the parent page give the same number |
| **A4** | Table 5: every second tap, both parents, both orders | One answer, one gift at most. The slower parent reads who said what |
| **A5** | Table 6 on one test Chromebook: homework open, then a full screen video, then the lid shut until tomorrow | Work is never covered or moved. Note which case shows nothing |
| **A6** | Press Ask from a results page for "childline", a sign-in page and a page with a long query | Nothing private reaches the server |
| **A7** | Ask a child, after "We have your question": what happens now? | They say they can go and tell a parent |

U47, U64, U65, B10 and RG4 already cover the lapse, the earlier no, the races and two real phones. Do not write them twice.

## Not doing

- **Phone notices for questions.** Count first (finding 3).
- **A code typed on the laptop of the child when a parent is beside it.** child-ux and parent-ux have it. design-v3 does not, and the gaps list calls it a secret code that leaks (G40).
- **"No more asks today".** Not in design-v3. Saying no is enough.
- **A chat.** One question, one answer, one optional note.
- **Software answering.** Not even "it was quiet, so yes".

## Questions for a parent

1. No ring: a question waits until one of you opens the page. All right? (Finding 3)
2. After a no, may they ask again at once? (Finding 4)
3. May a yes after bedtime move the end of fun for that night? (Finding 1)

## Weak points

- Table 2 has the least agreement behind it.
- The words for the child in 3.5 and for the parent in 3.1 are mine and unread.
- Table 6 rests on a guess about where a banner can be drawn. Nothing was tried on a Chromebook.
- I read the other promise files only where they touch asking. Findings 1 and 2 name where they and this differ; there may be other places.
