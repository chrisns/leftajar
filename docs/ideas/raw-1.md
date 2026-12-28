# Raw ideas, batch 1: joined and ranked

22 December 2026. 78 ideas in. 35 were joined into the 12 kept, 15 are parked and 28 are not kept. Every idea has a row or a place, with a reason.

**How to read this.** Numbers are the order the ideas arrived in. PROVEN, DOCUMENTED and GUESS are as in the brief. "Checked here" means I opened the file or ran the rule while joining. Everything else is as its author reported, and I did not reopen their web sources.

**What stands out**

- Eight ideas propose the same thing: a grown-up is looked at before a child is. That is agreement between similar agents, not evidence. It still wins, because it is free and no plan I read does it.
- Only ranks 4 and 5 need code now. Rank 9 changes words not yet built. The rest are habits. Do not turn the habits into features.
- Almost every claim that a habit helps a child is a GUESS.
- Too many small rituals would fail the way the earlier project's hundreds of stories did. So the 12 fit into occasions already planned. See "When to do them".

## The 12

| Rank | Name | Made from | Effort | When |
|---|---|---|---|---|
| 1 | The parent goes first | 3, 8, 23, 25, 28, 50, 69, 72 | One evening, no code | 0.1, before a child joins |
| 2 | Practise telling, then swap | 4, 10, 18, 20, 26, 73 | Ten minutes a child, no code | Near the first talk |
| 3 | Even if you broke a rule | 62, 64 | One promise | Before the first talk |
| 4 | Spell it my way | 1 | Small patch and tests | 0.1, before a child joins |
| 5 | Names first, pictures second | 65 | Small patch and one test | 0.1, if the parents agree |
| 6 | Look either side, then ask | 39, 40, 45, 48 | Two sentences | First picture onwards |
| 7 | No passing remarks | 30, 43, 57 | One house rule | First picture onwards |
| 8 | Let the child see it not look | 33, 55 | Five minutes, no code | In the first talk, after RB7 passes |
| 9 | Go to the grown-up looking after you | 11 | Wording only | Before those screens are built |
| 10 | A notebook we promise not to read | 52, 66 | Two notebooks | Before pictures start |
| 11 | Every rule has a why and a look-again date | 24, 74, 76 | One sheet a child | From 0.2 |
| 12 | You said, we did | 21, 51 | One line on a card | Weekly look |

### 1. The parent goes first
One parent spends 30 minutes on the pretend child's laptop with pictures on: a recipe, a silly document, a video. No work, bank, health, mail, shopping for presents, or other people's words. The other parent goes through the pictures and asks questions. Then each child does the same and asks "What was this? Work or fun?" The parent answers honestly.
- **Why:** the planned talk shows a child a sample picture but never lets them do the looking. This finds blaming questions before a child hears one, and tries the parent page on newcomers.
- **Taken from the versions:** say plainly that it was not equal, because a parent could stop (28). Let the child guess and be wrong (50). Repeat once on 0.2 with limits on, so a parent meets the stop and the wait (72).
- **Watch for:** the page must show only the pretend child. Never hand over the parent's sign-in.
- **Pass:** each adult writes down one question they will not ask a child. **Stop:** once for 0.1 and once for 0.2 is enough.

### 2. Practise telling, then swap
A daft villain insults an invented dinosaur in a made-up document. The child practises: stop, do not answer, fetch a grown-up. Then swap, so the parent practises "Thank you for showing me. You keep your laptop." Let the parent get it wrong once and the child put them right. Ask "What should we do first? What should we not do?" and write the answer on the parents' card.
- **Why:** unkind comments are a main reason for the pictures, yet by the authors' reading only the parents rehearse today.
- **Add later, not on the same day:** six made-up cases sorted into "leave it" and "tell now" (10).
- **Rules:** always announced. Never a real event. Never "has this happened to you?". Say who else they can tell, Childline included.
- **Pass:** a week later the child can say who they would tell and what happens to the laptop.

### 3. Even if you broke a rule
Add to the promises: "If something goes wrong, tell us or ring 999, even if you were breaking a rule. We help first. That rule-break costs nothing." Closing a bad page or keeping someone safe is still allowed, and explained.
- **Why:** the present promise covers telling. It misses the child who was harmed while doing something they should not.
- **Test:** both parents say aloud what they would do about a photo request on a banned chat site. If either would not keep the promise, leave it out. A broken promise is worse than none.
- **Left out:** "we will not use the pictures to check your story" (62). In real danger a parent may need to look.

### 4. Spell it my way
Widen the help-search rule in `leftajar/contract/src/private.ts` to cover sounding out, still only for searches naming a help service.
- **Checked here (PROVEN):** I ran the Childline part of the present rule. "chiled line", "shildline", "chyldline", "chaildline" and "chilline" are all missed, so those searches would be allowed a picture. "child linen" is wrongly hidden today.
- **Smallest:** put made-up spellings in `contract.test.ts`, see them fail, widen, see them pass. Put "child linen", "child lion" and "children lines" in as searches that must stay visible.
- **Do not:** have a child dictate words yet. A made-up list is enough.
- **Accept:** one or two innocent searches hidden is a fair price. Say so in the test.

### 5. Names first, pictures second
The parent page opens on names and "last heard from". A child's picture, page title and strip load only after that child is tapped.
- **Checked here (PROVEN):** `nowCard` in `leftajar/parent/src/parent-page.ts` draws each child's latest picture and title at once, and its comment says they are shown side by side. Anyone sitting beside the parent sees another child's screen.
- **Cost:** one extra tap every time, and it undoes a deliberate layout. **The parents should choose.** Fault warnings must stay on the first screen.
- **Until then:** scroll to the child's part before they sit down.
- **Test:** with two made-up children, the first screen asks for no picture.

### 6. Look either side, then ask
Before raising a picture, press Earlier, then Later. Say only what can be seen: "A volcano page at ten past four, with a document beside it." Then ask once what was happening, and listen to the end. "I don't know" is a fair answer. Save nothing.
- **Why:** an unkind line may be a reply, a quote or a friend typing.
- **Checked here:** the five steps on the "Before you talk" card in `docs/topics/screens-child.md` never say to look either side or to ask. The "First words" table below it does have "What has been happening?" then wait, but only for a worrying find. New here: looking first, and the same manners for an ordinary puzzling page.
- **Smallest:** two sentences on that card. Try ten invented scenes, first one picture, then with neighbours.
- **Stop:** if readings never change, build nothing more. If someone may be hurt, comfort and safety come first.

### 7. No passing remarks
House rule: "Outside the agreed look we do not mention, joke about or pass on ordinary things from a picture, least of all at meals. You can." The child may call "passing remark!" and the parent says sorry.
- **Exceptions:** someone may be hurt, a house rule matters, or homework needs help. Then say "I saw this in a picture". Never pretend not to know.
- **Checked here:** the eight house rules in `docs/future/co-parent-workflow/PLAN.md` say nothing about remarks, teasing or meals.
- **Clash to settle:** that plan suggests moving "anything you want to show us?" to a meal if weekly looks lapse. That fits only if the child does the showing.
- **After four weeks:** ask each child alone, "Did we ever make you feel spied on?"

### 8. Let the child see it not look
In the talk, a parent opens an ordinary page, then Childline's front page, then an ordinary page, each for over a minute. Together they find the ordinary pictures and one "Not pictured". The parent says: "That was me. We will never ask if you use it."
- **Why:** a promise the child watched being kept should be easier to trust than a notice (GUESS).
- **Rules:** the parent clicks, never the child. Front page only, never a chat. Pretend child. Only after RB7 passes, and rehearsed first: failing in front of a child would do harm.
- **Say also:** they can ring 0800 1111 from any phone. Taken from 55, without its props.

### 9. Go to the grown-up looking after you
The drafts send an upset child to a named parent, who may be at work. Say instead: "Go to the grown-up looking after you now." For an unanswered ask, add: "This is not a no."
- **Checked here (PROVEN):** `tell.sent`, `tell.wait` and `tell.fail` in `docs/topics/screens-child.md`, and `ask.wait` and `ask.offline` in `docs/topics/child-ux.md`, name one parent. One version of `tell.wait` already adds "a grown-up you trust".
- **Also:** `here.wrong`, `ask.failed` and `sys.setup` in `child-ux.md` have the same words. Change them together.
- **Watch for:** if the worry is about that grown-up, the child needs another way. Keep "or a grown-up you trust" and the Childline line.

### 10. A notebook we promise not to read
Give each child one before pictures begin: "The laptop is seen. This is yours. We will not read it unless we think you are in real danger, and we would tell you." Brothers and sisters are bound too.
- **Checked here:** `docs/future/child-experience/PLAN.md` holds a paper diary back until a child asks, "likely from about 9". A younger child may not know they can ask.
- **Rule:** never ask what is in it or whether it is used. If either parent cannot keep the promise, do not offer it.

### 11. Every rule has a why and a look-again date
One sheet a child: each closed site or tighter limit, one plain reason, and "until end of term" or "until we change it". Once a term the child argues for one change. A line nobody can explain is checked, then offered for removal.
- **Why:** a cross evening can otherwise become permanent.
- **Rules:** nothing ends by itself while this is on paper. Help sites and adult filters are not up for debate. Do not write a frightening reason on a sheet a brother or sister may see.
- **Code:** none unless a forgotten rule is found still running. Then one optional end date on one blocked site.

### 12. You said, we did
At the planned question "Anything unfair?", write the child's moan in their own words and answer it by the next look. "No, because..." is a fair answer. Silence is not. If it was a wrong limit, add one test with made-up names.
- **Rules:** about Leftajar's rules only, never what a picture showed. Each child has their own card, apart from the parents' weekly card, which carries no names. Kept off the fridge.
- **Stop:** after a term if it stays empty, and ask why.

## When to do them
1. **Before 0.1 reaches a child, in code:** 4, then 5 if the parents agree.
2. **One evening for the parents:** 1, agree the words of 3 and 7, buy the notebooks for 10.
3. **The talk already planned, one child at a time:** the child looks at the parent's pictures (1), sees Childline not pictured (8), gets the notebook (10). This will not fit in the planned ten minutes. Split it over two sittings, and do the practice (2) on another day, still before their own account joins.
4. **Weekly look, already planned:** 6, 7, 12.
5. **With 0.2:** 9 before its screens are built, 11 once limits are live.

## Parked: good, but not in the 12

| No. | Idea | Reason, and what would bring it back |
|---|---|---|
| 7 | Spelling is never the clue | The nearest miss. A fairness test, not a feature, so give it to whoever chooses the judge in `docs/context/`. No judge should ship without it |
| 19 | The 2am page | Kind and one sentence long. The second nearest miss. Do it when the 0.2 covers are next edited, if both parents mean it |
| 42 | Our server was off | Honest, and clears a child of our fault. Take the general words in `tune/14a.md` first. Build only if gaps cause a real question |
| 56 | Show the "no" as the child will read it | Checked here: `view.ts` and `link.ts` each build the answer line. Share one function when next edited. First just mend "Not this time. Not today." |
| 68 | A late yes is given again | Fair and free. One line in the parent guide. Too rare for the 12 |
| 22 | Clear out the copies | A true gap: copies on parents' phones. Add to the termly restore check |
| 38 | No verdicts from a small week | Agree as a rule: no trends, averages or comparing the children. One line in the spec |
| 41 | What may be broken tonight | Useful once there is a real 0.2. Written now, it would describe guesses |
| 49 | Too much trouble? Stop adding things | A sound rule for the builder: three bad school days halts new features. Add to the count in `tune/19.md` |
| 27 | Take one thing away and see | A good cure for a feature pile. Only after eight weeks of 0.2 |
| 14 | The other parent's red pen | Cheap and likely to help. Fold it into rank 1, when the other parent first uses the page |
| 77 | The child's own words in the notice | Say-it-back is already planned. Mend the least understood sentence. No separate step |
| 36 | The laptop says stop, the parent says what's next | The best of the five on stopping (2, 31, 36, 54, 75). Try it alone for one week. Evidence is thin: 28 families, ages 1 to 5, 2016 |
| 67 | They see it go | The right way to end, but years away. Add the sentence to the removal page |
| 63 | The child says when it is finished | Good words for after a child has told. Add to `screens-child.md` beside "ask again in three days" |

## Not kept

| No. | Idea | Reason |
|---|---|---|
| 2 | The last bit is a tour | Stopping idea. Can feel like an inspection. 36 is simpler |
| 5 | Flick book of one afternoon | A craft. Makes lasting copies of pictures we promise will go |
| 6 | The "later" jar | Needs upkeep, and an adult can soon use it as a telling-off. A family may do it without us |
| 9 | One page to open when it ends | Kind, but a yearly habit with no use for years. The reason belongs in the notice now |
| 12 | The door clock | Nice, but not about Leftajar. Rank 9 covers the urgent part |
| 13 | Laptops in the kitchen while someone cooks | Good ordinary advice. Whether it suits a home is for the parents there. Nothing to plan |
| 15 | The child teaches the doubtful parent | Good before cutting a game, but warning of a cut makes it a trial for the child |
| 16 | The child teaches the lesson | Pleasant and harmless. Rank 1 already puts the child in charge |
| 17 | Children check the watcher | Termly testing is a chore for them. Rank 8 gives the best part once. Parents do the regular checks |
| 29 | Sticky note before homework | A paper trial of a box proposed in the context work. Do it only if that design still wants the box |
| 31 | Name your last thing | Stopping idea. Needs a parent each evening |
| 32 | "I was using this" bookmark | Turns reading into evidence. "Cannot tell" and a kind question are enough |
| 34 | The "come and look with me" token | A harmless extra to rank 2. The promise comes first, an object only if a child wants one |
| 35 | One good question, said aloud | Warm, but as a separate weekly habit it pulls against rank 7. Fine inside the weekly look |
| 37 | When Leftajar is wrong, it says so | Parents should just say it and give the time back. A message can wait for a second case |
| 44 | Sleep on it, then it is finished | Good parenting, but a day is long for a young child. "No telling-off over one picture" already stands |
| 46 | Their own Saturday | Close to something in the growing-up notes. Not needed for 0.1 or 0.2 |
| 47 | Is that really you? | Good general online safety. The part for us: Leftajar never asks a child for a password. Put that in the child's help text |
| 53 | Pictures can lie | Teaches a child to fake a page, for a point rank 1 makes with real pictures. G8 and G15 already cover it |
| 54 | Where I got to | Stopping idea. Adult evidence only |
| 58 | The worn path | Sensible, but "Always" already exists and the weekly look can raise it. Being allowed is not being school work |
| 59 | A truce word | Rank 7 removes most of the questions it would pause. Bring back if a child says there are too many |
| 60 | The youngest speaks first | A fine meeting habit. Few rules here are truly shared and open |
| 61 | Landing strip before term | Sleep advice, not Leftajar |
| 70 | Save the homework desk | A ChromeOS feature, as reported from https://support.google.com/chromebook/answer/9594869 (undated, read 22 December 2026 by its author, not reopened). A tip, not work for us. Untested on a managed account |
| 71 | Guess before you look | More paper at a look already hard to keep up. The week 8 review asks whether looks helped |
| 75 | First this, then that | Stopping idea. As reported, the end screen already has a "What next?" list |
| 78 | Laptop keepers | Chores. Fine if a child likes it, but a needed restart must not depend on a child |

## What I could not settle
- Whether the parents want an extra tap for rank 5.
- Whether any of this helps real children. None of it has been tried with one.
- How common a missed sounded-out search is. Rank 4 is kept because one failure would break a firm promise.
