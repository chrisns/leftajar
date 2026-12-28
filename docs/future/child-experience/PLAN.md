# Plan: what each child is told about the pictures, and why

**Verdict: build one line of text and mend one untrue sign, both before the first real child. Do the rest by talking. Never build an agreement feature.**

Written 22 December 2026, then checked against the live code and later notes. Nothing was run and no child has been asked.
**PROVEN**: read in our code. **DOCUMENTED**: a linked page says so; opened during the research on 22 December, not again for this plan. **GUESS**: the project's judgement.

## Background

Leftajar is a replacement for Google Family Link: a Chrome extension, a server at home and a parent page. It pictures a child's Chrome windows once a minute, homework included. The child can see the same pictures. 0.1 is pictures only and is for a **pretend child**. 0.2 adds limits. A real child joins only when 0.2 is proven. 0.3 also copies and searches messages.

| What we know | Mark |
|---|---|
| Of 12 US children aged 7 to 12, 9 accepted parents seeing searches but only 5 accepted parents reading messages [1]. Our pictures show messages | DOCUMENTED, tiny study |
| Children this age want reasons for rules, and want parents to keep them too [2] | DOCUMENTED |
| Pre-school children told that a camera would watch an activity were later less interested in it [3] | DOCUMENTED, short, not at home |
| A trial of a family media plan (1,520 pairs, ages 12 to 17) made no difference to its main measure, which was what teenagers said [4]. A page of parents' promises is untested too | DOCUMENTED |
| No study was found of routine screen pictures at home. Each family has to find out for itself | Looked twice |
| The notice says what is pictured and never says why | PROVEN, `parent/src/words.ts` |
| After `remove-laptop`, or if home loses its records, the sign says "Pictures are not working" while pictures are still taken, kept up to 7 days, and sent if the laptop rejoins for the same child | PROVEN, `sign.ts`, `worker.test.ts` |

## Smallest useful version

1. **A reason in the notice** (step 2).
2. **A true sign** when home has forgotten the laptop (step 3).
3. **Two guide edits**: talk before promote, and what `remove-laptop` does not do (step 4).
4. **One talk, one page of parents' promises, one tried way to pause** (steps 5 to 7). No code.

**Never build:** an agreement builder, signatures or an "I agree" button (it would pretend there was a choice), mood pop-ups, cartoons, a counter of what a child tells you, or a claim that pictures "keep you safe".
**Not now:** a "private time" button or a pictures-off switch for one child. See "When to stop".

## Prove first

| What | How | If not |
|---|---|---|
| Both faults are still there | Write the tests below and see them fail | They pass: skip that step |
| Which files are the product | Check before editing. Today: `leftajar/` and the 0.2 trial copy. One writer in each | Unclear: find out first |
| The reasons are true | Parent question 1 | Change the words, not the parent |
| A pause works | Step 7, pretend child, before moving day | No real child yet |


## Steps, in order

**1. First land the plainer notice list (called T13.1 here).** It rewrites the same list in plainer words and adds `parent/test/notice.test.ts`, which caps its length. Earlier research was written against an older proposal, so **ignore its word limits** (215, 220, 316, 320). The live list has since changed: it has a new line about searching for a help service. T13.1 may need fitting by hand. Keep that fact, make room for it, and recount. **T13.1 as written fails a live test:** "the words are true of what a Chromebook really does", in `leftajar/parent/test/pages.test.ts`, asks for "search for a help service by name" and "other searches". Change that test with the list, on purpose.

**2. Say why.** `parent/src/words.ts` in `leftajar/` and in the 0.2 trial copy, in `notice`, as the second line, straight after the one starting "This laptop takes a picture":

~~~diff
+  'Your grown-ups want to help if someone is unkind. They also want to see what is homework and what is fun. Both are fine.',
~~~

That is 24 words, longest sentence 12. T13.1's lists are full, at 158 of 160 words and 259 of 260. They become **182 and 283** by its own way of counting (checked). So in `notice.test.ts` change `most` from 160 to **185**, and in trial from 260 to **285**. It costs 16 more seconds of reading aloud, and the reason is judged worth it. Do not raise the cap again: the next line must push one out. **Not settled:** other plans keep T13.1's limit of 160. It is an open question. The help names, cards and calls lines have to fit too, and added one by one they go past 185. A joined list of 185 words has been drafted. Nobody has written the same for 0.2 and 0.3. The setup page and the child's page both draw this list, so both get it.

**3. Make the sign true.** Use the words already judged. If they have landed, skip this. `leftajar/extension/src/sign.ts`:

~~~diff
   bad: 'Pictures are not working. It is not your fault.',
+  forgotten: 'Pictures are on, but home has forgotten this laptop. A grown-up can click here.',
@@
-  const title = !data.joined ? signs.new : data.refused || failing(state) ? signs.bad : signs.on;
+  const title = !data.joined ? signs.new : failing(state) ? signs.bad : data.refused ? signs.forgotten : signs.on;
~~~

In the 0.2 trial copy of `sign.ts` the test is spelt `data.failedInARow >= failingAfter` in place of `failing(state)`. Real failure still comes first. **Do not stop the pictures themselves:** keeping them is deliberate, for a server that lost its records. A separate fix (T12.4) mends the page this sign opens, so do both together. Other notes reword `bad`: leave that to them. Two other queued fixes change this sign too, before 0.1 ships. Do this after them, by hand if the lines have moved.

**4. Two edits to guides and help text.**
- `leftajar/INSTALL.md` and the 0.2 install guide, the row "Give it to a child when the trial is happy". Add under the table:

> **If the new version watches anything more, talk first.** Read the child the new lines before you put it on the server and before you run `promote`. Updates install themselves, so this is the last moment you can.

- `server/src/admin.ts` in both, at the end of the `remove-laptop` help line: `. The laptop goes on taking pictures and keeping them, so this is not a way to pause`.

**5. The talk.** The child alone, about ten minutes, on a calm day, **before their own account is joined**. Use the pretend child's laptop, so a real picture can be shown while none is taken of the child's own work:
1. **Why.** Both reasons, in your own words. "This is for now" only if you have agreed when it ends (`docs/future/growing-up/`).
2. **Show it.** Wait for one picture and find it together.
3. **The hard part.** Type a silly message and find it. Ask: "How do you feel about us seeing what you and your friends write?" Give them the line for friends: "My laptop takes pictures of the page, so my grown-ups might see this." Tell the parents of regular friends.
4. **Read the list, then ask the check questions (M7.1)**, plus **"Why do we do it?"** and "There is a gap here. Are you in trouble?" Do not help.
5. **Offer one real choice** and keep to it, such as which day you look together. Do not offer what you will not give.
6. **Read them the promises** (step 6).

If they say no: the decision is yours, but ask which part they mind most and try to change that part. Do not say "if you have nothing to hide", or "is that OK?" when no is not on offer.

**6. The parents' page.** On paper. Parents sign. The child does not, because they were never free to refuse. It replaces the child-facing lists in other notes. What the parents owe each other is a separate list.

> 1. The laptop never takes pictures in secret. We may look when you are not there. Ask us any time if we have, and we will tell you.
> 2. You will not lose the laptop for telling us something, or because someone was unkind to you.
> 3. We will ask before we decide what a picture means.
> 4. We will not tell you off for moaning about us.
> 5. We will not show your pictures to another child.
> 6. We will never ask whether you used Childline.
> 7. If we want to watch more, or keep pictures longer, we will tell you first.
> 8. You chose: ______. We will look at this page again on ______.

Strike out any line you doubt: a broken promise is worse than none (GUESS). The older wording, "We will never look in secret", fails the first time a parent opens the page on a phone. It can come back when "Alex looked at this day" is on the child's page (designed for 0.2).

**7. A way to pause one child.** There is no switch. `remove-laptop` does not stop pictures. Removing the extension also removes 0.2's limits and loses waiting pictures. So: **the child signs out of the new account and uses their old one, with Family Link's limits put back first.** Follow "To go back tonight" in `docs/future/family-link-exit/PLAN.md`, but leave the new account on the laptop. Share any homework made meanwhile between the two. Keep this way back until the week 8 check is done. Pictures already waiting from before the pause still arrive later: say so.

**8. Afterwards.** Put these in the parents' calendars:

| When | Ask or do | Worry if |
|---|---|---|
| Week 1 | "What does the laptop do? Why?" | "Because I was naughty", or no reason |
| Weeks 2, 4, 8 | "If a friend had a laptop like yours, what might they not do on it?" Then the same about them | Something harmless they have given up |
| Week 8, parents | Which looks led to a kind talk, and which to a telling-off? Of the pictures that led to a talk, how many showed something up for five minutes or more? | Mostly tellings-off. If nearly all were long, consider fewer pictures |

## Tests
**Fail today.** Not run.
- `parent/test/notice.test.ts`, both copies: `expect(notice(7)[1]).toContain('Your grown-ups want to help')`.
- `extension/test/worker.test.ts`, both copies, in "keeps pictures when the server forgets it": change `signs.bad` to `signs.forgotten`. Leave `signs.bad` in every other test: those are real failures.
- `grep -c 'talk first' INSTALL.md` and `grep -c 'not a way to pause' server/src/admin.ts`, in both trees: 0 now, should be 1.

**Run:** `npm run check` in `leftajar/` and in the 0.2 trial copy. Then `node parent/test/browser.ts` in `leftajar/`, and look at the setup page once.

**By a parent, pretend child, real Chromebook:**

| Do | Pass |
|---|---|
| Run `remove-laptop`, use the laptop for 3 minutes, hover over the sign, then join again for the same child | The sign says pictures are on. The 3 minutes arrive |
| The pause, with the old account **already removed** from a parent-owned laptop, as after moving day (a project ruling, 22 December 2026): put its limits back, allow it and add it, use it for 10 minutes, sign back in. Time it: over ten minutes means plan the switch sooner | No picture for those minutes, and one Family Link limit was seen to bite |

**By the child:** a child old enough answers every question in step 5 alone. A younger one can say what it takes, why, who sees, what to do if something is horrible, and that a gap is not trouble. A miss means change the words and try another day. **Do not join their account until then.**

## What needs a parent
1. **Are both reasons true for you?** The line says you want to help if someone is unkind, and to see homework and fun. "Both are fine" must be true as well.
2. **Will each parent keep promise 2 on a bad day?** If not, strike it out.
3. **What one choice will the child get?**
4. **Do you agree the stopping rule below, now, while nobody is upset?**

## Cost, privacy, undoing it
- **Running cost: £0.** No server load, storage or model. About 20 minutes of talks to start, then about 5 minutes a week for each child.
- **Privacy:** better. Nothing new is collected, and the child is told more. Keep the answers from step 8 out of Leftajar. Friends' words are still in the pictures, and only their parents can be told.
- **Undo:** take the line out, put the caps back, and release. The sign likewise. The talk cannot be undone, so do not promise what you have not agreed.

## When to stop
- **Pause that child's pictures** if they ask more than once to stop, are upset about it, start avoiding the laptop, or name something harmless they have given up. Either parent can call it alone. Come back with something changed, or not at all. GUESS. Do not count tellings: at about 5 a fortnight, chance alone gives a false drop about 71% of the time.
- **Second real pause:** build the pictures-off switch for one child. `docs/future/growing-up/PLAN.md`, Part D, says what it must do.
- **Before 0.3 reaches a child:** hold step 5 again, about messages only. Copying messages needs its own off switch for each child first.
- **A child asks for private space** (likely from about 9): try a paper diary you promise not to read, before any code.
- **Reread this** when the UK's screen advice for parents of 5 to 18s appears, announced for the New Year [5]. **Close this topic** when every child has passed week 8 with no pause.

## Links
1. McNally and others, April 2018: https://pearl.umd.edu/wp-content/uploads/2018/08/2018-McNally-CHI-ParentalMobileMonitoring-Paper.pdf
2. Joan Ganz Cooney Center, winter 2026, paid for by a phone company: https://joanganzcooneycenter.org/wp-content/uploads/2026/02/jgcc_familytechcycle.pdf
3. Lepper and Greene, 1975, abstract only: https://doi.org/10.1037/h0076484
4. Moreno and others, 25 January 2021: https://pmc.ncbi.nlm.nih.gov/articles/PMC7835954
5. UK government, 17 December 2026: https://www.gov.uk/government/news/reclaiming-childhood-young-people-at-heart-of-governments-plan-for-britain
