# Challenge: homework, research or own interest

Checks `research.md` in this folder. Everything here was read on 22 December 2026.

**PROVEN**: seen in our code, or worked out from it. **DOCUMENTED**: the source says so and I opened it. **(abstract)**: abstract only. **(search)**: search summary only, so check before relying on it. **GUESS**: my reading. "Its source 8" means number 8 in `research.md`. Numbers in brackets are the list at the end of this file.

## 1. Verdict

**The main advice stands: do not build a cleverer guesser, and ask the child.** Some of the reasons are wrong, the patch does not do what it says, and the best small fix was missed.

| Its advice | My view |
|---|---|
| Drop "own interest" and "changed part way" | **Right, but go further.** Drop "may be school" too. Show facts with no verdict. Section 2 |
| The patch in its section 5 | **Do not apply it as written.** Section 2 |
| Raise the free half hour to 60 minutes | **Not first.** Stop homework eating the half hour. Section 3 |
| `findingOutPastTrust: 'stays-free'` | **No.** One tap would lift the limit on every unlisted site. Section 3 |
| "Show this to a grown-up", next to build | **Later.** The "something is wrong" button has no screen yet. Section 5 |
| "New this week" | **No.** It clashes with a list we already have. Section 5 |
| Blind check, "about six weeks" | **About ten months** at our own test rate. Section 4 |
| Ask the school | **Yes.** First find out which system it uses. Section 6 |

Still £0 a month.

## 2. The guesser: right target, wrong cut

### "4 of 15 wrong" hides which guesses were wrong

I ran our own `find` code over its 44 saved made-up sessions and set each verdict beside the answer sheet. PROVEN, on made-up sessions only.

| Verdict | Right | Wrong |
|---|---|---|
| May be school (it says keep) | 5 | 1 |
| Own interest (it says drop) | 3 | 2 |
| Changed part way (it says drop) | 3 | 1 |

- These numbers are too small to say one kind is better than another. "Keep" and "drop" cannot rest on them.
- One of the "wrong" ones is barely wrong: `maths-is-karts` was 9 minutes of karts out of 10, and it said "own interest".
- **"May be school" would already fail its own test.** Its section 9 wants 29 right out of 29. Ours has 1 wrong in 6 (`F4`: play about space).

### "It can give minutes back" is mostly not true

It keeps "may be school" because it can help the child. Under the example rules, "For school" never costs fun time (`rules/src/case.ts`, lines 77 and 78). In 5 of the 6 "may be school" sessions the child had already pressed "For school". Only one (`D5`, no button pressed) could have had fun time to give back. For the others, a parent's yes only refills the free half hour. PROVEN by reading and by the run.

So no verdict earns its place. **The parent has the pictures, the child's words and the sites with times.** `partsOf` in `parent/src/sheets/session.ts` already offers up to three of the longest sites as parts to tap. That covers most of what "changed part way" was for.

### Faults in the patch, by reading

1. **"Ask them" never appears in the session sheet.** `session.ts` line 153 shows `because` only when there are no reasons. Both dropped verdicts always have reasons.
2. **The accusing line stays.** "No mention of 'volcano' was found" still shows when a parent opens the session. The report chose that. I would not: it is the same doubt without the label.
3. **It leaves "may be school" in place,** which has little use, as above.
4. Nothing in `parent/src` uses `changedAt`, so losing it costs nothing. That point helps the report.

### Do this instead (not run)

- `parent/src/sheets/session.ts`, `suggested()`: remove the bold verdict and "Only a guess". List only reasons where `pointsTo(r.kind) === 'school'`. If there are none, show nothing.
- `find/src/look.ts`: remove `guesses`, and `guesses[says]` from the row. Build `facts` from the same filtered reasons. The row then reads: "Juniper said it was for school: 'volcano poster'. 4 different pages have 'volcano' in their name."
- Leave `suggest.ts` and the contract alone. The verdict stays inside the program and no parent sees it.
- Change the tests that look for the old row words, such as "Leftajar can't tell". New test: for all 44 made-up sessions, no row says "own interest", "change part way", "may be school" or "No mention".
- Check when built: `npx vitest run find parent`, then `node find/scripts/measure.ts --from-saved`. The verdict counts should not move, because only the wording has.

**What is lost:** a drift is no longer pointed out. The parent sees it in the strip, or misses it. If they say they miss it, bring back one neutral fact, "new site from 16:39", and never "changed".

## 3. The honesty fault is real, but it missed the simplest part

The table in its section 4 matches the code (`case.ts`, lines 77 to 81). PROVEN by reading. Four things are missing.

**1. Homework eats the curiosity allowance.** The half hour is shared. Line 77 spends it on "For school" first, although line 78 would make that page free anyway. So a child who does 30 minutes of honest homework on an unlisted site has no free curiosity left, unless a parent answers in time.

**Smallest fix (not run).** In `rules/src/case.ts`, put line 78 above line 77:

~~~ts
if (staysFree) return say(null);
if (forSchool && money.trustLeft > 0) return say(null, 'trust'); // whatever the hours are for fun
~~~

- With `stays-free`, the whole half hour is then for "Just finding out". With `uses-fun`, nothing changes.
- Tests that must change include `rules/test/worked.test.ts` lines 96, 99 and 113, and `properties.test.ts` line 64.
- `parent/src/say.ts` line 90 says the half hour is for both buttons. The words must change too.
- If a parent ever allows taking minutes away, look again: the amount that can be taken depends on those shared minutes.
- It does not close the gap after the half hour. It makes the gap come later.

**2. In the example rules it is mostly about one child.** The younger example child has `unlisted: 'ask'`. "Ask" pages have no buttons at all (`buttonsFor`, line 15), so this fault appears only on sites listed or opened as "either". PROVEN by reading. Choose the number for each child.

**3. The biggest gap is YouTube, and it says "keep YouTube as it is".** YouTube offers only "For school". What that claim should cost under `stays-free`, one video at a time, needs deciding. An honest "I just want to watch this volcano film" costs fun from the first minute. PROVEN by reading. Neither proposed fix touches it, nor does mine. **Count claimed YouTube minutes in the first fortnight, tell a parent, and let them decide.**

**4. Closing time.** Its table shows "finding out" shut after fun closes. Its new setting does not say whether that changes. Keep it shut: at night, sleep matters more. GUESS

**On its two fixes:**

- **60 minutes** is a real choice, not a free one. For the older example child it means up to 60 minutes a school night on top of 60 of fun, on any unlisted site, games included. Try the swap above first. Then record *minutes used* each day, not only "days it ran out", so a parent can pick a number.
- **`'stays-free'` for curiosity** means one tap makes any unlisted game free until fun closes, or a parent moves it to Just play. "For school" already leaves a question of this kind open. A second one does not help.
- **The option it left out:** `schoolPastTrust: 'uses-fun'` already exists and makes both buttons cost the same until a parent answers. I do not suggest it, because unlisted homework would then use fun time, against the rule that homework does not. A parent should still be told it is there.

## 4. The evidence, checked

### Wrong or one-sided

- **"The better behaved the child, the more often the software is wrong about them." Not so.** On its own figures (first words only), overall mistakes *fall*, from about 20% of moments when 44% are off task to about 7% when 5% are. What rises is the share of *warnings* that are false. That matters just as much, but it is what the sentence should say.
- **The 2026 helper test [1] is told from one side.** The report says "it annoyed". The same paper says off-task time fell (0.104 against 0.166 with a plain reminder), all but one participant reported good experiences, and 111 of 161 pieces of feedback said "correct". Negative privacy comments came from 22.7% of people about the clever version and 31.8% about plain logging, so the worry was not special to it. DOCUMENTED. The annoyance was live interruption, which Leftajar does not do. The better argument is our own: no verdict changes anything for the child.
- **"Published tests ... None found" is too broad.** The narrow claim, same page and different reason, still stands. Nearby work exists:
  - Pupils in one maths program, spotted off task from recordings: 77.6% precision, 76.4% recall. DOCUMENTED [2]. It was already in our `picture-understanding-local/research.md`.
  - One adult student's logs, learning against not learning, from program, title and address alone: 82% precision, 85% recall, after 91,424 events were labelled by hand. DOCUMENTED [3]. One person only.
  - Both support the advice: even with a known task, or a great deal of labelling, about one call in five was wrong.
- **Its source 8 (privacy invasion leads to parents knowing less) is less settled than shown.** A 2018 study of 244 Dutch teenagers found the usual link between secrecy and feeling invaded when comparing across families. *Within* the same teenager, more secrecy was followed by *less* invasion. The authors call it a Simpson's paradox. DOCUMENTED (abstract) [4]
- **Its source 9 (parents learn most from being told) is stronger than shown.** That was a single-moment study. A two-year study of 938 pupils agrees. DOCUMENTED (abstract) [5]. Both are teenagers.
- **Its source 6 also found that praise *raised* interest,** though less for children than students. DOCUMENTED (abstract). The report gives only the harm from rewards. For parents this is the useful half: say something kind about what they found, and do not pay for it.
- **Its source 13, the library study,** is about US borrowing, published in 2001. The report leaves out that at the oldest level only 50% to 62.5% was self-chosen. DOCUMENTED. UK home figures are also old: in 2011, of 8 to 11s online, 66% used it weekly for schoolwork, 51% for games and 39% for information. Among 5 to 7s, games led. DOCUMENTED [6]. That counts who, not how long. So "assume own interest" is fair for a younger child, and not shown for an older one.

### The six weeks

Its rule needs 29 "may be school" *guesses*, not 29 sessions. In our set that guess came up in 6 of 44 sessions. At five sessions a week that is about 0.7 a week, so **about 43 weeks**. The sum is sound; a real home is like the made-up set is a GUESS.

Asking a child to account for each session every evening is also a lot of watching, for a plan meant to protect curiosity. **Drop the blind check.** With no verdict there is nothing to check.

### What held up

- The 44%, the lower-rate table and the "48% to 89%" range: I redid sums from each and they match.
- Its sources 2 to 7, 9 to 12, 14 to 19, 21, 24, 26 and 27 broadly say what it claims. I read 3 to 6, 9, 12 and 14 as abstracts and 7 as a summary, as it did.
- I did not open its sources 20, 22 or 25. I saw only parts of 23 and 28.

## 5. What it says to build

**"Show this to a grown-up": good idea, wrong place in the queue.**

- The report says a child can already send a picture when something is wrong. **That is designed, not built.** The contract and server have `raiseFlag`, but I found nothing on the laptop or in a page that calls it, in the frozen 0.1 or in the 0.2 and 0.3 code. PROVEN by search. **Build "Someone was horrible to me" first.**
- "Top of the parent's page" would push happy pictures above calls for help. Put it below flags and messages.
- It is more than "small". The flag choices are a fixed list of five troubles, so it needs a contract change, storage, a child screen and a parent row.
- "It uses the strongest finding" is a GUESS. The finding is about 14 year olds telling their parents things, not a button. In the same house, turning the laptop round is free and better. The button's best use is when a parent is out.
- Its pass mark (three uses in a fortnight, or remove it) is good. Keep it.

**"New this week": no.** `find/src/look.ts` already gives parents "A site not seen on earlier days", day by day. A child could take a line off the weekly list after a parent had seen it on Tuesday. That makes the choice hollow. If a family wants a weekly look together, open the pictures and let the child pick.

**"Opened from Classroom": only if the school uses Classroom.** The Chrome event is real, DOCUMENTED [7], and 0.1 has the permission, PROVEN by reading. A link that passes through a forwarding address needs care. GUESS, for the Chromebook VM.

**"A bit of both": agreed, wait.**

## 6. Finding out what was set

This is its best section, but it starts from Google Classroom without knowing whether a school uses it. `topics/homework-model.md` still lists that as an open question.

| If the school uses | Then |
|---|---|
| **Google Classroom** | Its advice is right. Ask for the parent emails. It missed one thing: on the Education Plus edition, parents can also get a read-only link to the set work. DOCUMENTED [8] |
| **Seesaw** | It looked only at the *family* app. A family account cannot see set work, but the *child's own* login can. (search) So sit with the child for two minutes and type in the topic. |
| **Microsoft Teams** | Parents can be sent a weekly summary of assignments. See `school-accounts/research.md`, source 35. I did not reopen it |
| **Paper or a newsletter** | A parent types five words a term. That is enough |

If it is not Classroom, two rows of its section 7 and all of its section 6D fall away.

## 7. What to do, in order

1. **0.2:** swap the two lines in `case.ts` (section 3), with tests and new words.
2. **0.2:** build the child's "something is wrong" screen on the existing `raiseFlag`.
3. **0.3:** facts without verdicts (section 2).
4. **First fortnight of 0.2, count by child and day:** curiosity minutes used, minutes claimed "For school" on unlisted sites, and claimed YouTube minutes. Nothing else.
5. **Then a parent chooses** the curiosity number, and whether YouTube claims need a limit.
6. **Keep its best question,** once a month, away from the laptop: "Was there anything you did not look up because of the pictures?"

**Not worth doing:** a better guesser, a hosted model for this, the blind check, "New this week", matching pages to the curriculum.

### Questions for a parent

1. Should homework stop using up the free half hour? *Suggested: yes.*
2. May we remove every "this may be..." line, and show only facts that help? *Suggested: yes.*
3. Which system does a child's school use to set work?
4. Is unlimited "For school" on YouTube acceptable, one video at a time, for a two week trial? *Suggested: yes, and count it.*

## 8. How I checked, and limits

- **I ran two very small scripts of my own.** The first took 0.24 seconds; I did not time the second, which did less. They called `find` in the 0.2 trial copy, because the frozen copy has no installed packages. The `find`, `rules/src` and `contract/src` folders were the same in both. No product file was changed, and no test suite, build or browser was run.
- Every code change here is untested. Line numbers may have moved, so check them first.
- All 44 sessions are invented. No figure here says how often anything will happen in a real home.
- Seesaw's help pages refused to open for me as well.

## Sources

Opened 22 December 2026.

1. Choi and others, CHI 2026, revised 2 March 2026: https://arxiv.org/html/2510.14513v3
2. Nasiar, Baker and others, EDM 2026: https://educationaldatamining.org/edm2026/proceedings/2026.EDM.short-papers.246/2026.EDM.short-papers.246.pdf
3. Rochefort, Academic Time Tracker, 2021: https://miguelrochefort.com/Rochefort_2021_Academic_Time_Tracker.pdf
4. Dietvorst and others, 2018 (abstract): https://doi.org/10.1111/cdev.13002
5. Kerr, Stattin and Burk, 2010 (abstract): https://doi.org/10.1111/j.1532-7795.2009.00623.x
6. Ofcom, Children and parents: media use and attitudes, 25 October 2011, figure 27: https://www.ofcom.org.uk/siteassets/resources/documents/research-and-data/media-literacy-research/children/oct2011/children_and_parents.pdf?v=333428
7. Chrome webNavigation (date not noted): https://developer.chrome.com/docs/extensions/reference/api/webNavigation
8. Classroom emails for guardians (no date shown): https://support.google.com/edu/classroom/answer/6388136?hl=en

Seesaw, search summary only: https://help.seesaw.me/hc/en-us/articles/25114624023821-Differences-between-a-Student-account-and-a-Family-account
