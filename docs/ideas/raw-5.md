# Ideas, batch 5: joined and chosen

22 December 2026. 77 ideas came in, each from an imagined point of view. 35 went into the best 12, 10 are reserves, 17 are for later or a line in an existing note, 4 are joined to a reserve or to one of the 12, and 11 are not worth doing.

**How they were chosen.** Good done for children, for the least work. Anything that added a weekly chore lost, because the roadmap says to refuse those. Most of the best ideas need no code. Only three touch it: K1, K6 and K12.

**What was checked.** "Checked here" facts are marked PROVEN with a file and line. Other studies and web links came with the ideas and were not reopened, so treat them as leads.

**Do not start them all at once.** One paper sheet at a time. A sensible order: K8, K12 and K1 now; K10 whenever the family likes; K2 and K3 before the first talk; K7 once the help tests pass; K4 and K5 from the first real look; K9 a week before moving day; K6 with 0.2; K11 when the parents next sit down with the plan.

## The best 12

### K1. Help, however you spell it

- **From:** a child
- **Idea:** Add a short, fixed list of misspelt help-service names to the search check, so asking for help stays private. Whole words, named services only, no fuzzy matching.
- **Why:** PROVEN today by running the pattern in `leftajar/contract/src/private.ts` line 44: "cildline", "chyldline", "chiled line", "childlien", "chaildline", "samaratans" and "samaritens" all miss. "child line" and "chidline" are caught. "child lion", "chilled lime drink" and "chilled line" are rightly left alone. So a child who misspells it may be pictured.
- **Smallest version:** One test: 30 wrong spellings beside 30 innocent searches. Keep only spellings that catch no innocent one. `find/src/text.ts` in 0.3 has its own, plainer list: share one list.
- **Cost and when:** Small code. Before a real child joins.

### K2. Fetch a grown-up, practised once

- **From:** a young child; a grandparent; no software; only what Google gives
- **Idea:** One habit everywhere: hands off, no reply, cover it or shut the lid, fetch a grown-up. The grown-up says "Thank you for telling me. You are not in trouble." Practise once with a rude napkin about a turnip, then swap. One card for whoever is minding them.
- **Why:** A picture a minute finds abuse late or not at all. A child who tells is faster. The rehearsal now planned trains only the parents.
- **Smallest version:** Five minutes at tea. Promise "you keep the laptop" only if both parents will keep to it. Never a surprise test. Make the notes agree: `child-ux.md` line 198 says shut the lid.
- **Cost and when:** No code. Before pictures start.

### K3. Grown-ups are pictured first

- **From:** a data protection officer; a comedian; an ethical hacker; what if the child ran it
- **Idea:** Each parent spends 15 to 30 minutes on the pretend account. The other looks at the pictures and guesses. Then each child does the same to a parent, on the laptop's own page.
- **Why:** Parents learn how wrong a guess can be while only adults are embarrassed. It also tests the page with somebody who does not know the answer. That it changes behaviour is a GUESS.
- **Smallest version:** One sitting, no real accounts, work or messages. Each adult writes down one wrong guess and one kinder question. If guesses are often wrong, keep software suggestions quiet.
- **Cost and when:** No code. After 0.1 passes, before the first talk.

### K4. Hear them before deciding

- **From:** a lawyer (two ideas); an aviation safety engineer; a hospital alarm designer
- **Idea:** Look at the minutes either side, then ask. No telling-off or new rule until the child has had their say; tomorrow is fine. If the picture misled us, say so aloud and undo what followed. Danger comes first.
- **Why:** A picture cannot show who typed. "Ask first" is already a promise; waiting to decide, and owning a mistake, are new. Each mistake is also a good test case for the context judge.
- **Smallest version:** Two lines on the planned "Before you talk" card. For the first month, one invented line for each false worry. The same cause twice: mend the page.
- **Cost and when:** No code.

### K5. A better weekly look, no longer

- **From:** film editor; monk; game designer; prison reformer; librarian; football coach; statistician; data journalist; cryptographer
- **Idea:** Say which two days we look. The child goes first and may say "start here". On one picture they choose, the parent guesses before they explain. Harmless things are never teased about or raised in the car or at bedtime.
- **Why:** Nine ideas about one meeting. `redteam/14.md` says this look decides whether the pictures are worth keeping. The roadmap allows no new standing chore, so this changes the order and adds no time.
- **Smallest version:** Four lines, one sheet: Our two days. You first. I guess, you tell me. It stays between us. Try four looks. Never ask when you already know the answer.
- **Cost and when:** No code. From the first real look.

### K6. "After tea" is a promise

- **From:** a maker with a small e-paper screen
- **Idea:** Give a request a third answer, "Not yet, after tea", which stays on both parents' page as "You owe an answer" until one says yes or no. It never gives time by itself.
- **Why:** PROVEN by reading: "After tea" is a ready-made note in `leftajar-next/parent/src/sheets/open-site.ts` line 73, and the tests store it with `says: 'no'`. So the child reads "Sam said no. After tea" and nothing brings it back.
- **Smallest version:** First change the wording so it does not promise. Count forgotten ones for two weeks of 0.2. Two or more: build the third answer.
- **Cost and when:** Wording now, small code later. 0.2.

### K7. See the help promise for yourself

- **From:** a child who wants more privacy; a charity helpline worker
- **Idea:** Once, each child and a parent open Childline on the pretend laptop, see that no picture was taken, then find the visit in Chrome's History and clear it.
- **Why:** A child trusts what they have seen. It also tells the truth about gap G23: we keep no trace, but Chrome might.
- **Smallest version:** Parents first, alone: make a Childline gap and a blank-tab gap, and see if they look the same. Check History can be cleared on the managed account. Never start a chat. Never ask later about a gap.
- **Cost and when:** No code. After the help tests pass on a real Chromebook.

### K8. Prove, test, prove

- **From:** an electrician
- **Idea:** A "no picture" test passes only if an ordinary page before and after it WAS pictured. Start with RB7, the real Childline check.
- **Why:** PROVEN by reading TEST-PLAN.md line 352: RB7 passes on the address and the crossed sign alone. If picturing were broken, the test would still pass.
- **Smallest version:** Two lines in RB7: an ordinary page for two minutes before and after. If either picture is missing, write "not tested". Then apply it to other "no picture" rows.
- **Cost and when:** Five minutes. Next edit of the test plan.

### K9. What will I lose?

- **From:** a bank; a museum curator
- **Idea:** A week before leaving Family Link, each child lists what they would miss: games, saves, documents, early drafts. A parent marks each "moves", "stays in the old account" or "ends", and says sorry where due.
- **Why:** Android games exist only in the old account, and old versions of a document do not move. These losses cannot be mended easily afterwards. The exit plan asks the parents, not the child.
- **Smallest version:** One paper sheet per child, kept out of git. Save at most two early drafts each. Do not move until every line has an honest answer.
- **Cost and when:** No code. A week before moving day.

### K10. Where will you stop?

- **From:** a parent cooking dinner; a cook; a youth leader; a network engineer
- **Idea:** Before the last ten-minute job, walk over and ask where this bit ends. The child names a real ending; the food waits for it if it can. At the end: save, say bye, plug in.
- **Why:** Natural endings eased stopping and two-minute warnings did not, in families with children aged 1 to 5 (DOCUMENTED in the idea, washington.edu, 5 May 2016; not rechecked here). At this age a GUESS. It works today, with no new software.
- **Smallest version:** Ten school-night teas, no ticks on the child. Note only which games had no ending in time, and avoid those on school nights.
- **Cost and when:** No code. Can start now.

### K11. Pictures need a yes each year

- **From:** the family in five years; a children's rights advocate
- **Idea:** At week 8, then each September, both parents write one fresh sentence on what the pictures are still for, and the child reads it. If either cannot, they agree an end date. Year 9 stays the final end.
- **Why:** Today pictures carry on unless somebody objects. This turns the default round without any switch.
- **Smallest version:** Change one line in `growing-up/PLAN.md` and the calendar entries. Never automatic. Pictures and time limits come off together today, so agree what replaces the limits first. **This needs both parents' decision:** the picture a minute is their main feature.
- **Cost and when:** No code. A question for the parents.

### K12. Say what "40 min" counts

- **From:** a translator
- **Idea:** One sentence in the key, for parent and child: minutes count pictures with this site as the main window. They do not show who was using it, or how hard.
- **Why:** PROVEN by reading: `day.ts` line 34 prints "{n} min" beside each site, and the key at line 84 explains only gaps. A parent could quote "40 minutes" in a row as measured use.
- **Smallest version:** One sentence in `drawKey()`, a new heading ("What the minutes and gaps mean") and one test.
- **Cost and when:** Tiny code. Next page change in 0.1.

## Where the ideas disagreed

- **Lid or towel?** Either is right. The towel leaves a chat or document as it was. A shut lid is quicker for a frightened child.
- **Four kinds of guessing game.** One spoken guess on one picture wins. Sealed notes, dice and scores are extra work.
- **What happens if nobody decides?** Pictures: silence leads to an end date, not a sudden stop. A rule tightened after a bad day: silence ends it. Bedtimes, ordinary limits and safety rules: silence keeps them.
- **Looking less.** A week of not looking was dropped. If the look keeps slipping, ask K11 early.

## Every idea

| # | From | Idea | Result | Why |
|---|---|---|---|---|
| 1 | a young child | **Come and get me, no words needed.** Something horrid: drop a tea towel over the screen or shut the lid, and fetch a grown-up. The parent looks first, alone. The laptop is not taken for telling. | **K2** | Lead of K2. Settles two notes that disagree. Shutting the lid can drop a live chat or game, so the towel is the better habit, but both are right. |
| 2 | a child who loves games | **Where I got to.** One line on paper to their future self, stuck to the lid: "Ice cave, go LEFT". Never used by a parent. | Later | Kind and free, but suits few games. Try only if K10 leaves "I lost my place" as the complaint. |
| 3 | a shy child being bullied | **Leave the room, keep the homework.** If a shared document turns nasty: keep proof, then a clean copy without comments to finish in. Remove access if the child owns it, else ask the teacher. Block last. A sexual picture of a child: copy nothing, call the police. | Reserve | First reserve. It meets a main worry, but needs the ten-minute test with two pretend accounts, and is only needed on a bad day. Add the four lines to google-docs-oversight/PLAN.md once tested. |
| 4 | a child who loves making things | **Lost work: look at your pictures.** Tell the child their own pictures may show how lost work looked: a photo, not a save. | Later | No code, but only partly works and could disappoint twice. Do the 15-block Scratch test first. |
| 5 | a child with attention difficulties | **Sit near me.** A card meaning "please be near". The parent brings a dull job, sits where they cannot read the screen, and helps only if asked. | Later | Good and free. Not needed for any release. No trial found that shows it helps (GUESS). Joined with "Stuck card": one card, not two. |
| 6 | a child | **Help, however you spell it.** Add a short fixed list of misspelt help-service names to the search check. | **K1** | Lead of K1. A real privacy hole in today's code, and small to mend. |
| 7 | a child | **Take me back.** A button on a homework picture that reopens its saved address. | Not doing | Chrome's History already does most of it. Saved addresses may be trimmed, so it could fail. New button for a comfort. |
| 8 | a teenager looking back | **The last day belongs to the child.** The child reads out the removal steps, checks the sign is gone, and looks for pictures eight days later. Never say "nothing left": who looked is kept 90 days. | Later | Right, but years away. Add two lines to growing-up Part D now, so it is not lost. Nothing else to do. |
| 9 | an older sibling as helper | **Pause it, lid down, then help.** Pause, then shut the lid before leaving a laptop. A film playing still counts as use. | Later | One spoken sentence. homework-model.md already teaches "shut the lid to stop the clock"; add "pause first" there. Time it in the 0.2 trial. |
| 10 | a grandparent minding the children | **The "something horrid came up" card.** A card for whoever is minding them: thank you, turn it away, do not question or delete, ring us, 999 if in danger. | **K2** | Joined to K2: the grown-up's half of the same habit. |
| 11 | a parent at work | **Show you later, on paper.** A pad where the child jots something to show later. Earns nothing, never mentioned if blank. | Later | Pleasant, but a fourth piece of paper. K5 already lets the child show things first. |
| 12 | a parent cooking dinner | **Name your ending.** When the pan goes on, ask "Where will you stop?" The child picks a real ending. | **K10** | Lead of K10. |
| 13 | a parent who dislikes technology | **One rule for the grown-ups.** Each child picks one screen rule for the parents, kept for seven days. | Later | Fair and free. Best placed as one line on the promises page already planned. A broken promise is worse than none, so wait for a calm month. |
| 14 | two parents who disagree | **Try it until Friday week: one card.** One card: what we try, why, end date, one everyday sign, what happens if we still disagree. | Reserve | Same tool as "Yes, for one week" and "A bad-day rule ends". All three become one habit: any trial or tightening gets an end date, said aloud. Second reserve; growing-up already says tightening needs one. |
| 15 | a primary teacher | **Stuck card.** A card stood up means "I am stuck". A parent comes within ten minutes or says when. | Later | Useful only if the parent really comes. Joined with "Sit near me". |
| 16 | a school safeguarding lead | **When your friend tells you a secret.** Teach: "I'm glad you told me", promise no secrecy, tell a grown-up that day. | Later | Sound advice for an older child. Keep it for a talk nearer secondary school. Nothing to do with 0.1 to 0.3. |
| 17 | a child psychologist | **If the unkind one is ours.** Wait until calm. Talk alone. Name the act, not the child. Help them put it right. Never tell a sibling. | Later | A true gap. Best as four lines under "If you find something", using K4's steps, not a separate card. Agree it before a real child joins. |
| 18 | a child psychologist | **My next thing, on a sticky note.** "When fun ends, I will...", on paper, never checked. | Joined | Same moment as K10. A second question at the start of fun is one too many. Swap in if K10 fails. |
| 19 | a paediatric sleep doctor | **Is bedtime too early?.** If settling takes ages, try lights out 15 minutes later for two weeks. | Not doing | Not about Leftajar, thin evidence for this age, and later bedtimes can cost sleep. A family or GP question. |
| 20 | a children's rights advocate | **Pictures end unless both say yes.** At week 8 and each September, pictures stop unless both parents say yes. | **K11** | Joined to K11. Week 8 kept as the first asking. |
| 21 | a data protection officer | **Grown-ups go first.** Each parent is pictured for 30 minutes on the pretend account. The other guesses what was going on. | **K3** | Lead of K3. |
| 22 | an ethical hacker | **Frame me.** Ten made-up pictures that look bad but are not. Each parent judges alone, and says how sure they are. | **K3** | Joined to K3 as an optional second step. The child version waits. |
| 23 | a librarian | **Not on our shelves, but we can get it.** When a parent says no to a site, they offer a swap: another site, a book, ten minutes together. | Later | Good manners, free. Say it aloud for three refusals in 0.2. No field needed: the note box already takes it. |
| 24 | a librarian | **What you read stays at the desk.** No jokes, teasing or telling others about harmless things seen in the pictures. | **K5** | Joined to K5 as its one promise. |
| 25 | a game designer | **Guess first, then ask.** The child picks a picture. The parent guesses what it was before the child explains. | **K5** | Joined to K5. Best of four versions of the same guess: one picture, no score. |
| 26 | a behavioural economist | **Settle the usual ask in a calm hour.** Agree the usual answer to the commonest ask beforehand, and tell the child. | Reserve | Third reserve. Fits ROADMAP row 21. Wait for 0.2 to show what is really asked. Lead of "The answers we already gave". |
| 27 | a philosopher of trust | **Watch it forget.** Note the minute of a harmless picture. Two weeks later show it is gone from both pages. | Later | Good proof of a promise. First do it once with the pretend child, beside ROADMAP row 27. Say that backups and kept copies are not covered. |
| 28 | a football coach | **No match report on the way home.** Do not raise a picture in the car, at bedtime or in the first half hour after school. | **K5** | Joined to K5 as "when and where". |
| 29 | a cook and mealtimes | **Ask where it ends before the pasta goes in.** Ask before the last ten-minute job, and time the food to it if you can. | **K10** | Joined to K10: the food may move too. Coin tosses and ticks dropped. |
| 30 | an artist: calm displays | **A last page the child drew.** The child's own drawing on the "fun is used up" page. | Not doing | Needs storage, upload and a rule for when it shows. May make their art tell them off. Paper version is harmless if a child asks. |
| 31 | a home automation engineer | **Grown-ups' phones go to bed first.** Parents' phones charge on the same shelf, first. | Later | Fair, free, not our software. Could be the child's pick under "One rule for the grown-ups". |
| 32 | an electrician: physical buttons and lights | **Prove, test, prove.** "No picture" passes only between two ordinary pages that were pictured. | **K8** | Lead of K8. |
| 33 | a maker with a 3D printer | **The pretend child: a board that types.** An ESP32-S3 types numbered lines so each picture shows its own minute. | Not doing | A toy to build before the simple way has failed. Type numbered lines by hand for 20 minutes first. |
| 34 | a maker with a small e-paper screen | **"After tea" is a promise, not a no.** Make "After tea" a third answer that stays on the parents' page until answered. | **K6** | Lead of K6. |
| 35 | an accessibility designer | **The tired parent test.** Do M7.3 at 10pm on a phone, one thumb. Add: give 15 minutes, then undo it. | Reserve | Fourth reserve: make M7.3 harder rather than add a test. Ten minutes each. Giving and undoing exist only in 0.2, so split it. |
| 36 | a speech interface designer | **Never speak unless the child presses.** Leftajar never talks by itself. | Reserve | Fifth reserve. child-ux.md lines 72 and 150 plan to speak a younger child's 10 minute warning. A real choice for the parents: a child who cannot read yet loses out. Ask when speech is built. |
| 37 | a statistician: tiny data | **One picture is a fact, a pattern is a guess.** Do not say "always" or "getting worse" from the week that suggested it. | **K5** | Joined to K5 as a reminder. Harm or fear: act at once. |
| 38 | a data journalist: telling the week's story | **One good minute first.** Start with one kind, stubborn or curious minute. | **K5** | Joined to K5, but optional and after the child speaks. Never pretend. |
| 39 | a film editor: a day in ten seconds | **The child opens the weekly look.** The child scrolls first on their own page and says "start here". | **K5** | Lead of K5. |
| 40 | an aviation safety engineer | **Four checks before a hard talk.** Seen the minutes either side, know who was there, calm, not bedtime. Either side may say "go around". | **K4** | Joined to K4. Keep the first three checks. The stop phrase is optional. |
| 41 | an aviation safety engineer | **Three lines, no culprit.** After a bad evening write what happened, what made it easy, what we change. | Not doing | A form after a row will not get filled in. K4 covers saying sorry and mending the rule. |
| 42 | a hospital alarm designer | **Wrongly worried.** Note one line when a picture worried a parent and was innocent. Twice the same: mend the page. | **K4** | Joined to K4, for the first month only. Same note as "Say so when the picture misled us". |
| 43 | a prison reformer: dangers of watching | **Ask before you open.** Before opening the day ask "Anything to show or tell us first?" Never when you already know. | **K5** | Joined to K5. The question is already planned in co-parent-workflow; the new part is the order and the no-trap rule. |
| 44 | a museum curator: keeping good work | **Print the early drafts before the move.** Old versions do not move with a document. Ask which early drafts matter and save them. | **K9** | Joined to K9: one more line on the same sheet. It cannot be done easily afterwards. |
| 45 | a youth leader: badges and responsibility | **Save, say bye, plug in.** Three spoken steps at the warning. | **K10** | Joined to K10 as the words for the last three minutes. Goodbye matters in online games. Never ticked. |
| 46 | a bank: allowances and budgets | **What will I lose? One sheet before moving day.** Each child lists what they would miss. A parent marks moves, stays or ends. | **K9** | Lead of K9. |
| 47 | a lawyer | **No decision until they have been heard.** No telling-off or new rule until the child has had their say. Tomorrow is fine. | **K4** | Lead of K4. |
| 48 | a lawyer | **Say so when the picture misled us.** "You were right. The picture misled us." Undo what followed. Add an invented version to the test sessions. | **K4** | Joined to K4. Also gives the context judge its best hard cases. |
| 49 | a site reliability engineer | **A week of not looking.** For one week pictures carry on but parents do not browse. | Not doing | A safety look skipped on purpose, and redteam/14 fears the look will slip anyway. K11 asks the same question more cheaply. |
| 50 | a compiler writer: rules that cannot contradict | **The school year on one sheet.** Print every day to August for each child and check by eye against the school's page. | Reserve | Sixth reserve. A wrong date gives a wrong evening. Do with ROADMAP row 20 (days off), using planFor(). Try the planted mistakes first. |
| 51 | a cryptographer | **The parent's sealed guess.** The parent writes a guess about the week before the child speaks. | **K5** | Joined to K5, but the spoken guess on one picture wins: no paper. |
| 52 | a browser engineer | **Homework keeps its borrowed parts.** A listed homework page with an outside picture and quiz frame must show both when fun is shut. | Reserve | Seventh reserve: put this test in the same change as the mend for U42. Confirmed that every rule in enforce/src/network.ts is main_frame, so today it should pass; it guards the mend. |
| 53 | an Android engineer | **Practise the ending, for laughs.** Act out the 10 and 3 minute warnings and the stop page with paper cards. | Reserve | Eighth reserve. Do once per child just before 0.2 reaches them. It tests our words, which is worth ten minutes. |
| 54 | a network engineer | **Ask before the end.** At the start ask what they want to finish, and to ask early for more. | **K10** | Joined to K10 as one sentence. The extra start-of-fun ritual is dropped. |
| 55 | a translator | **Say what "40 min" really counts.** Say in the key that minutes count pictures with that site as the main window. | **K12** | Lead of K12. |
| 56 | a comedian: humour with children | **The grown-up goes first.** A parent is pictured on the pretend laptop. Each child looks and guesses. | **K3** | Joined to K3 as step two, replacing the sample picture in the planned talk. |
| 57 | a gardener: slow growth | **A new freedom in three steps.** One freedom in three dated steps. | Not doing | growing-up already goes one change at a time, a month apart. Each step is another edit by hand. |
| 58 | a historian of childhood | **One case a month, parents first.** A monthly sitting where the child may challenge one rule. | Not doing | A standing chore, which ROADMAP says to refuse. Ask "anything not fair?" inside the weekly look. |
| 59 | a monk: silence and rest | **Say which days we look.** Tell each child the two days we look. Other days only if asked or worried, and we say so. | **K5** | Joined to K5 as its first line. Two looks a week is already ruled in ROADMAP. |
| 60 | a travel agent: holidays | **Five phrases on a card.** Five local phrases on the back of the emergency card. | Not doing | Pleasant, nothing to do with Leftajar. The trip note can mention it. |
| 61 | a doctor on call: emergencies | **The ambulance game: locked phone, front door.** Find Emergency on a parent's locked phone, open the door, name two landmarks. Never dial. | Later | Worth more than most software, but not a Leftajar job. A family can do it any teatime. |
| 62 | a charity helpline worker | **What would help? Four cards.** Cards: Just know, Sit with me, Help me answer, Not tonight. | Not doing | A nice prop, but another set of cards. A parent can offer the four choices aloud. |
| 63 | a charity helpline worker | **Two gaps, one good day.** Make a Childline gap and a blank-tab gap, and see if anyone can tell them apart. | **K7** | Joined to K7. Parents alone first. |
| 64 | a police online safety officer | **You be the trickster.** The child invents a trick to get a parent's pudding. Name the trick together. | Later | Good teaching, once, on paper. Not tied to any release. No surprise fake strangers. |
| 65 | a child who wants more privacy | **Find the help button together, once.** Open Childline together, see no picture, then see it in Chrome's History and clear it. | **K7** | Lead of K7. |
| 66 | the family in five years | **It ends unless we both say why.** Each September both parents write one fresh sentence on what the pictures are for. | **K11** | Lead of K11. |
| 67 | the family with the server switched off | **One rehearsed evening with the server off.** Stop the server on the pretend laptop: homework, unlisted homework, ask for time. Watch what the child does. | Reserve | Ninth reserve. Do inside ROADMAP row 27's power cut, not as a separate evening. The trap it names (unlisted homework shut, no yes can arrive) should go to whoever writes the context decision. |
| 68 | no software at all: habits and furniture | **The mean-comment rehearsal.** A rude comment about a turnip on a napkin. Hands off, no reply, fetch a grown-up. Then swap. | **K2** | Joined to K2 as the practice: cheapest version, no account needed. The unannounced second napkin is dropped: close to a surprise test. |
| 69 | only what Google already gives for free | **Robin practice, child's turn.** The same rehearsal in a made-up Doc. | **K2** | Joined to K2. Use only if the napkin was easy. |
| 70 | what if pictures did not exist | **The missing fourth judge.** Rerun the blind judges with titles, set work and the child's words, but no page words or pictures. | Reserve | Tenth reserve. The only idea that measures what pictures add to homework judging. Hand it to the docs/context work. It says nothing about unkind messages. |
| 71 | what if the child ran it | **Grown-ups guess, child marks.** Both parents, apart, guess three stretches. Only adults are scored. | **K3** | The pretend-week part is joined to K3. With a real child it becomes the single guess in K5: no scoring. |
| 72 | what if the child ran it | **Yes, for one week.** A child's argued rule change is tried for a week with a "failed if" line. | Joined | See "Try it until Friday week". |
| 73 | what if children shared one plan | **No child is the lookout.** "We will not ask you to check on each other." Telling about danger is always right. | Later | A good sentence. Add it to the promises page when that is next edited. No work of its own. |
| 74 | what if it cost nothing in parent time | **The answers we already gave.** A paper card of the repeated questions and the agreed answers. | Joined | Same as "Settle the usual ask", with more lines. Start with one. |
| 75 | what if it had to last twenty years | **The other parent does the yearly check.** A parent who did not set it up does the yearly key check alone from the page. | Later | Right. Change the name on one calendar entry after ROADMAP row 25 is done. |
| 76 | what if it had to fit on one page | **A bad-day rule ends unless we say why.** A tightening gets an end date that day, and lapses by default. | Joined | See "Try it until Friday week". The best sentence of the three. |
| 77 | what other countries do | **Bedtime was our choice (France).** A line to the teacher: "We stopped this at bedtime. Please ask us, not them." | Not doing | Any parent would write this when needed. Keep only the signal: twice in two weeks means closing time is too early. |
