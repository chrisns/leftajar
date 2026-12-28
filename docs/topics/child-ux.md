# Child-side experience: time, warnings, block page, asking, homework and what parents see

Date: 22 December 2026. For children on Chromebooks, with a simpler view for young children. Design only: nothing here has run on a laptop or been tried with a child.

Labels: **[source]** = I opened the page. **[assume]** = platform behaviour to prove on a real laptop. **[choice]** = my design judgement.

## 1. The answer in one page

1. **One set of rules, two ways of showing it.** An older child sees minutes and short sentences. A young child sees a shrinking bar, a picture, very few words, and everything read aloud on a tap. A parent picks the view for each child. It is one setting, not two products.
2. **Homework needs no switch.** When a homework site is in front, the play clock stops by itself and the clock picture becomes a book. There is no "homework mode" button for a child to press, because a button that makes time free is the first thing a bright child will press. [choice]
3. **Warn twice, then stop at a natural end.** At 10 and 3 minutes, plus one five-minute "Finish my go" a day that needs no parent.
4. **The child is never told off by a page.** No red screens, no "blocked", no "denied", no counting of tries. "You are not in trouble" appears where a child might worry.
5. **An unanswered ask never becomes a no.** It says "No answer yet" and suggests walking over to a parent.
6. **What parents see is one tap away, and is the same list.** The page is built from the live settings, so it cannot drift from the truth. If screen pictures or live view are switched on, the page and the sign change before recording starts.
7. **Help is always open.** A heart link on every page of ours, at bedtime, at time up, and offline.

**Smallest useful first version:** toolbar clock and sign, My laptop page, two warnings, one "not now" page with its states, ask for time, ask for a site, answers, help page. Section 9 lists what waits.

## 2. What the evidence says, and what I did with it

| Finding | Effect on the design |
|---|---|
| Families with children aged 1 to 5 kept diaries of screen time ending. A parent's two-minute warning was linked to more upset. Routines and natural stopping points made it easier. The researchers left open whether a warning from the device itself, with a next activity named, might help. 28 families; reports by parents, not a trial. [source: S1] | No lone two-minute warning. The first message says "one more go", not a number. Parents can add what comes next ("Next is tea"). One free "Finish my go". Turn off autoplay on play sites if the platform allows. Watch whether warnings help the younger child, and drop one if not |
| In the same study, stopping went better when "the technology was to blame" and the parent was not the one withholding. [source: S1] | "Play time is done" is neutral. Real decisions by a parent still carry that parent's name, because hiding who decided would be dishonest |
| The ICO children's code asks for a clear, obvious sign while monitoring is active, at every age. For 0 to 5 and for 6 to 9 it suggests audio or video to explain that parents are told what they do online. A home project is not bound by it; it is a good standard. [source: S2] | Permanent sign in the toolbar. First talk is read aloud. Every message has a Read it to me path |
| In 736 app store reviews by children and teenagers, about 79% gave parental control apps two stars or fewer. Main complaints: too restrictive, invades privacy, replaces talking. These are people who chose to post, mostly not young children. [source: S3; the caution is in the prior-research findings] | Homework always free, same list for both sides, and "go and talk" offered on every no |
| In the English maths curriculum, telling the time to five minutes and knowing how many minutes are in an hour are Year 2 content (age 6 to 7). [source: S4] | A young child is not shown a number of minutes. An older child is |
| The Year 1 spelling list has words such as "ask", "friend", "today", "school", "said". [source: S5] | Copy leans on short common words. "Homework", "laptop", "minutes" and names stay, backed by a picture and sound |
| GOV.UK says Childline is on 0800 1111, free, and does not show on the bill from a landline or most mobile networks. [source: S6] | Used in the help page. Childline's own site refused my automated reads, so its wording was not checked |
| Family Link already warns before locking, lets a child ask for a site "in person" or "in a message", and unlocks offline with a parent code. [source: S7, S8] | That is the floor. We match all three |

## 3. Where the child meets it

| Place | What it is | Limits |
|---|---|---|
| **Toolbar clock and eye** | Always there. Badge shows minutes for an older child ("42m"), nothing for a young one. Clock picture for play, book for homework, moon for bedtime. The eye never goes away | Policy can force the button to stay pinned [source: S9]. Chrome advises four characters or fewer on a badge [source: S10] |
| **My laptop page** | Opens from the button. Four tiles: My time, Ask, What {grown} can see, My rules. Heart in the corner | Our own page, so it works offline |
| **Banner in the page** | Warnings and answers. Slides in at the top, does not cover the page, stays until tapped | Cannot appear on Chrome's own pages, and may be hidden by full-screen video [assume] |
| **System notification** | Back-up for the banner | Two buttons at most; can be set to stay until dismissed [source: S11]. May be silenced by Do Not Disturb [assume] |
| **Full page** | Time up, bedtime, site not open | Must be a real page of ours, not a layer over the site, which the old build showed can be deleted (old-extension-enforcement findings) |

Use banner **and** badge for every warning, with the system notification if the banner could not be shown. If a full-screen game hides all three, the child gets no warning before the stop. This is the most important child-side test on the real laptop.

### My time, sketched

~~~
Older                                  Younger
+----------------------------------+   +----------------------------------+
| (clock) 42 minutes left     (eye)|   |  (sun)  You can play        (eye)|
| [##############------]           |   |  [##############------]          |
| Homework is free                 |   |                                  |
| Bedtime is at 7 o'clock          |   |  (hand) Ask      (book) Homework |
| [Ask for more time] [Homework]   |   |                                  |
|                          (heart) |   |  (speaker) Read it to me  (heart)|
+----------------------------------+   +----------------------------------+
~~~

## 4. How each part behaves

### Time left
- Older view: whole minutes, rounded **down**, so the clock never ends sooner than it said. Above 90 minutes show hours and minutes.
- Younger view: the bar, plus three phrases only: "You can play", "Nearly time to stop", "Play time is done".
- The bar shrinks in one direction and never flashes. Its length and words carry the meaning, not its colour.
- If more time arrives, the bar grows and we say why. If parents cut time, that appears at the next use, not mid-game (except Pause).
- If the time left cannot be worked out, say so. Never show a made-up number.

### Warnings
- 10 minutes: "one more go". 3 minutes: save. Bedtime uses 15 and 3 because there is no grace.
- Each warning shows once per day per limit. If time is added, warnings reset.
- If the child starts with under 10 minutes left, show the current figure at once.
- No warnings while on homework, since the clock is stopped.
- Younger view: the 10 minute message is spoken once. Parents can turn speech off. The older view is silent.
- **Finish my go** gives five minutes, once a day, at play limits only. Children will use it every day, so treat a 60 minute limit as 65. Parents can turn it off.

### When time ends
- Play sites go to our page. Homework, always-free and help sites carry on.
- We remember the page they were on. If more time comes, one tap goes back. Unsaved work in a web form or game can still be lost, which is why the 3 minute message says save.
- Two doors on the page: do homework, or ask. Below them, picture ideas chosen by the parents.

### Which message wins
Show one page only, picked in this order: help page, harmful site, parent Pause, bedtime, homework (always opens), site not open, homework first, play time done. So a child whose time is up and who opens a refused site is not invited to ask for time that would not help.

**Homework at bedtime is a family decision.** I have written it as: bedtime closes homework too, and the child can ask. That bends the old rule "never lock out homework", because sleep matters more for young children. If parents disagree, only the text of bed.now changes.

### Homework
- Automatic, by site. Homework tiles come from the parents' list, with "I need a new site" beside them.
- For a video or page that is both school and fun, the child asks and taps "For school". The parent decides whether it is free. The child's tap alone never makes it free.
- "Homework first" is optional and set by parents. Play stays shut until a set time, or until a parent agrees it is done.
- One account now does everything. If there was a second homework account, one card says when it has gone (homework.move). Do not show it until the files are truly there.

### Asking
1. Tap Ask. 2. Pick a picture reason. 3. In the older view, the child may pick an amount and add up to 80 letters. 4. Sending. 5. We asked.

- A young child finishes in two taps and types nothing.
- "We asked" appears only when the server has taken it.
- One open time ask, and one open ask for each site. "Stop asking" removes it.
- After a no to time, 30 minutes before the next ask. After a no to a site, 7 days. Parents can also tick "No more asks today". There is no fixed count of asks, unlike the old two-a-day rule.
- The old build turned silence into a no after 10 minutes. Not here. Time asks end at bedtime with "No one said no". Site asks wait.
- Answers show as a banner. They never pull the child out of homework.
- **In person:** "A grown-up is here" opens a code screen. Use a changing code from the parent's phone, not a fixed PIN a child can watch and learn. It must work with no internet.

### What parents see
- Same entries, same words, same number of days. If the parent page shows it, so does this one.
- Each child sees only their own.
- Refused pages are listed plainly with "It is OK. This helps us fix the list."
- In the older view a child can mark a line "I went here by mistake" or "This was not me".
- Help visits must leave no trace here, not even a "private visit" line or a gap that parents would notice, since either would give the visit away.

### Someone to talk to
- Starts with a trusted adult for a young child, and Childline for all. Short UK-first list, checked by a parent.
- Opening the help page, or tapping its links, is never stored, never counted as time, and never sent.
- **Do not over-promise.** Our software can keep quiet; other things may not. Chrome keeps its own history. A Google search for help may be saved to the account. A home DNS filter may log the name. If the child's account is managed, an admin may be able to see some of this [assume]. So the link goes straight to the site with no search, and copy says "We do not keep".
- Our extension could remove these pages from Chrome's history: the API has a call for one address [source: S12]. A policy that stops history being deleted might also stop this [assume]. Test it before removing the Chrome sentence from help.limits.
- If bedtime is enforced by a device-wide schedule instead of our page, no page opens and help is out of reach on that laptop. The platform findings say such a schedule needs an enrolled device. Either let our page run bedtime, or tell the children how to call from another phone.

## 5. Writing rules

1. One idea in a sentence. At most 12 words, or 10 for the younger view.
2. Say what happens, then what to do next. Never stop at "no".
3. Use "you" for the child and "we" for the laptop helper. Name the parent who decided.
4. Never use: blocked, denied, not allowed, request, access, limit, monitor, restricted, inappropriate, permission, error, caught, secret. Parents may see these words; children do not.
5. No praise for stopping, no streaks, points, badges or trust score. No comparison with anyone else.
6. Never repeat a refused search or full address on screen.
7. No exclamation marks and no emoji. Pictures are our own line drawings, each with a text label.
8. Say "private", never "secret".

**Names filled in:** {grown} the parents, as the child says it ("Mum or Dad"); {who} the parent who acted; {site} a friendly name, falling back to the domain; {n} minutes; {time} spoken clock ("7 o'clock", "half past 7"); {day} "tomorrow" or "on Friday"; {next} what comes next; {thing} a phrase from a fixed list. Use "minute", not "minutes", when {n} is 1.

## 6. Full copy

96 messages. Bold is the heading. The same text is in child-ux-copy.json, ready to load. Buttons are the same in both views unless noted. Read it to me speaks heading, text, then buttons.

### Time left

| Id | When | Older child | Younger child | Buttons | Build note |
|---|---|---|---|---|---|
| clock.play | Play clock is running | **{n} minutes left** Your play clock is on. | **You can play** The clock is on. | [My laptop] | Younger view shows the shrinking bar, never a number. |
| clock.low | 10 minutes or less left | **{n} minutes left** Pick a good place to stop. | **Nearly time to stop** Find a good place to stop. | [Ask for more time] |  |
| clock.homework | Front tab is a homework site | **Homework is free** Your play clock has stopped. You still have {n} minutes to play. | **Homework is free** Your play clock has stopped. | none | Book picture replaces the clock. |
| clock.free | Site is set to never count | **This one is free** It does not use up your play time. | **This one is free** The clock has stopped. | none |  |
| clock.nolimit | No limit is set today | **No play clock today** Bedtime is still at {time}. | **No clock today** You can play. | none |  |
| clock.noplay | Limit today is zero | **No play time today** You can still do your homework. You can play again {day}. | **No play today** You can do homework. | [Ask for more time] | Shown at first use that day, so it is no surprise. |
| clock.idle | Lid shut, or nobody using it | **Your clock has stopped** It starts when you use the laptop. | **The clock has stopped** It starts when you play. | none |  |
| clock.unsure | Cannot work out the time left | **We can not see your time** This is not your fault. Show {grown} this page. | **The clock is stuck** Go and get {grown}. | none | Never guess a number. |

### Warnings

| Id | When | Older child | Younger child | Buttons | Build note |
|---|---|---|---|---|---|
| warn.10 | 10 minutes left | **10 minutes left** Finish this go. Then find a good place to stop. | **One more go** Then it is time to stop. | [OK] | Read aloud in the younger view. |
| warn.next | Extra line on the 10 minute message, if parents set what comes next | **Next is {next}** | **Next is {next}** | none | Examples: tea, bath, park. |
| warn.3 | 3 minutes left | **3 minutes left** Save what you are doing now. | **Time to stop soon** Finish up now. | [OK] [Finish my go] |  |
| warn.bed15 | 15 minutes before bedtime | **The laptop goes to bed at {time}** That is in 15 minutes. Save your work. | **Nearly bedtime** The laptop goes to bed soon. | [OK] |  |
| warn.bed3 | 3 minutes before bedtime | **3 minutes to bedtime** Save your work now. | **Bedtime now** Say night night to the laptop. | [OK] |  |
| grace.on | Child taps Finish my go, once a day | **You have 5 more minutes** This is to end your go. You get this once a day. | **Finish your go** Then we stop. | [OK] | Not offered at bedtime. No parent needed. |
| grace.used | Finish my go is already used | **You have used this today** You can ask {grown} for more time. | **Not again today** You can ask {grown}. | [Ask for more time] |  |

### Time is up

| Id | When | Older child | Younger child | Buttons | Build note |
|---|---|---|---|---|---|
| end.time | Play limit reached and a play site is open | **Play time is done** You can still do your homework. You can play again {day}. | **Play time is done** What will you do now? | [Do homework] [Ask for more time] | No blame, no sad face, no countdown to tomorrow. |
| end.ideas | Picture ideas under the message (parents edit the list) | **What next?** Draw. Build. Read. Go outside. Help make tea. | **What next?** Draw. Build. Play outside. | none |  |
| end.back | More time arrives while this page is open | **You have more time** We kept your page for you. | **You can play** Tap to go back. | [Go back to my page] | The child taps. The page never jumps by itself. |

### Bedtime and pause

| Id | When | Older child | Younger child | Buttons | Build note |
|---|---|---|---|---|---|
| bed.now | Bedtime has started | **It is bedtime** The laptop is off until {time}. Your work in Docs is safe. | **Night night** The laptop is asleep. See you in the morning. | [Ask a grown-up] | Drop the Docs line unless Docs had finished saving. |
| bed.early | Opened before the morning start | **It is too early** The laptop wakes up at {time}. | **Too early** The laptop is still asleep. | [Ask a grown-up] |  |
| lock.now | A parent pressed Pause | **{who} has paused the laptop** Your play time is safe. Go and see {who}. | **Time to stop for now** Go and see {who}. | none | The clock stops too. |
| lock.lifted | Pause ends | **You can use the laptop** You have {n} minutes to play. | **You can use the laptop** Off you go. | [OK] |  |

### Homework

| Id | When | Older child | Younger child | Buttons | Build note |
|---|---|---|---|---|---|
| hwfirst.on | Parents have set homework first | **Homework comes first** Play time opens at {time}. Homework is open now. | **Homework first** Then you can play. | [Do homework] [I have done it] | I have done it asks a parent to open play time early. |
| hwfirst.sent | Child tapped I have done it | **We told {grown}** Go and show them your work. | **We told {grown}** Go and show them your work. | [OK] |  |
| homework.home | Homework page, from the button | **Your homework** These are free. They do not use up play time. | **Homework** Tap a picture. | [{site}] [I need a new site] | One tile for each site on the parents list. |
| homework.leave | Child moves from homework to a play site | **Your play clock is on** You have {n} minutes left to play. | **Play time** The clock is on. | none | Small, 5 seconds, no sound. |
| homework.mixed | Homework in front, game or video sound still on behind | **A play page is still on** So your play clock is on too. Shut it to stop the clock. | **A play page is still on** Shut it to stop the clock. | [Shut it] | Only if the time counter really works this way. |
| homework.move | First sign-in after a second homework account is retired, if there was one | **Your work is all in one place** You do not need to swap names for homework now. | **All your work is here** You do not need to swap. | [Show me my work] | Show only after a parent has checked the files moved. |

### Site not open

| Id | When | Older child | Younger child | Buttons | Build note |
|---|---|---|---|---|---|
| block.new | Site is not on the list | **This site is not open yet** {site} is new to us. Do you want to ask for it? | **This one is not open** You can ask {grown}. | [Ask for it] [Go back] |  |
| block.no | A parent has said no to this site | **{who} said no to this one** You can talk about it with {who}. | **Not this one** You can ask {who} why. | [Go back] | No ask button for 7 days after a no. Show the reason if a parent wrote one. |
| block.kind | Site is of a closed kind (adult, gambling and so on) | **This site is for grown-ups** You are not in trouble. It is easy to land here by mistake. | **Oops, not this one** You are not in trouble. | [Go back] [Tell a grown-up] | Never name the kind. Never show the full address. |
| block.danger | Site is known to be harmful | **This site could harm the laptop** You did not do a bad thing. Go back now. | **Not safe** You are not in trouble. Go back now. | [Go back] | No ask button. |
| block.search | Search is not allowed | **We can not look for that** Try some other words. Or ask {grown} to help you look. | **Try other words** Or get {grown} to help. | [Try again] [Tell a grown-up] | Never repeat the words on screen. |
| block.video | Video or channel is not open | **This video is not open yet** Is it for school? You can ask for it. | **This one is not open** You can ask {grown}. | [Ask for it] [Go back] |  |
| block.app | App or add-on is not allowed | **This app is not open yet** Ask {grown} if you need it. | **This app is not open** You can ask {grown}. | [Ask for it] [Go back] | Only if Chrome lets us show our own page here. |
| block.check | Cannot check a new site: offline or home server down | **We can not check this site now** The sites you use most still work. Try this one later. | **Not just now** Try a page you know. | [Go back] [Try again] |  |
| block.adult | Child tapped Tell a grown-up | **We told {grown}** You did the right thing. You can shut the lid and go to them. | **Well done for telling** Shut the lid. Go and find {grown}. | [Show me something else] | Parents get: {child} would like you to come. No page address is sent with it. |

### Asking

| Id | When | Older child | Younger child | Buttons | Build note |
|---|---|---|---|---|---|
| ask.why | Ask for time, step 1 | **Why do you want more time?** | **Why?** | [To finish my game] [To finish my video] [It is for school] [I just want to play] | Picture buttons. All answers are fine. |
| ask.much | Ask for time, step 2 (older view only) | **How much time?** {grown} will pick in the end. | (not shown) | [10 minutes] [20 minutes] [30 minutes] | Younger view skips this. |
| ask.site | Ask for a site | **What is {site} for?** | **What is it for?** | [For school] [For fun] [My friend told me] [I do not know] |  |
| ask.say | Extra words (older view only) | **Do you want to say more?** {grown} will see this. | (not shown) | [Send] [Skip] | 80 letters at most. |
| ask.sent | Server has taken the ask | **We asked {grown}** You do not have to wait here. | **We asked {grown}** You can go and play. | [OK] [Stop asking] | Show only after the server confirms. Until then: Sending. |
| ask.wait | Child opens an ask still waiting | **No answer yet** You can go and ask {grown}. | **No answer yet** Go and find {grown}. | [OK] [Stop asking] | Never turns into a no by itself. |
| ask.already | Same ask is already open | **You have asked for this** We will tell you when they answer. | **You have asked** We will tell you. | [OK] |  |
| ask.rest | Asked again within 30 minutes of a no | **{who} said not now** You can ask again after {time}. | **Not now** You can go and talk to {who}. | [OK] |  |
| ask.closed | A parent ticked No more asks today | **No more asks today** You can still talk to {grown}. | **No more asks today** You can talk to {grown}. | [OK] |  |
| ask.expired | Time ask still open at bedtime | **Your ask has ended** No one said no. You can ask again {day}. | **Your ask has ended** You can ask again. | [OK] | Site asks stay open until answered. |
| ask.offline | No internet | **We can not send this yet** Go and ask {grown}. Or we will send it later. | **Go and find {grown}** The laptop can not ask for you. | [A grown-up is here] [Send it later] |  |
| ask.failed | Internet works, home server does not answer | **That did not send** It is not your fault. Go and ask {grown}. | **That did not work** Go and find {grown}. | [Try again] [A grown-up is here] |  |

### Answers

| Id | When | Older child | Younger child | Buttons | Build note |
|---|---|---|---|---|---|
| yes.time | Yes to time | **{who} said yes** You have {n} more minutes. | **{who} said yes** You can play some more. | [OK] [Go back to my page] |  |
| yes.less | Yes, but less than asked | **{who} said yes to {n} minutes** That is less than you asked for. Use it for the best bit. | **{who} said yes** You can play a bit more. | [OK] [Go back to my page] |  |
| yes.site | Site opened, counts as play | **{who} said yes to {site}** It uses up your play time. | **{who} said yes** You can go there now. | [Open it] [Not now] |  |
| yes.school | Site opened as homework | **{who} said yes to {site}** It is for homework, so it is free. | **{who} said yes** It is free. | [Open it] [Not now] |  |
| yes.today | Site opened for today only | **{who} said yes for today** {site} is open until {time}. | **{who} said yes for today** You can go there now. | [Open it] [Not now] |  |
| no.now | Not now | **{who} said not now** You can ask again after {time}. | **{who} said not now** You can go and talk to {who}. | [OK] |  |
| no.after | After something | **{who} said after {next}** Ask again when that is done. | **After {next}** Then you can ask again. | [OK] |  |
| no.today | Not today | **{who} said not today** You can play again {day}. | **{who} said not today** You can go and talk to {who}. | [OK] |  |
| no.site | No to a site | **{who} said no to {site}** You can ask {who} why. | **Not this one** You can ask {who} why. | [OK] |  |
| no.talk | Come and talk | **{who} wants to talk about it** Go and see {who}. You are not in trouble. | **Go and see {who}** You are not in trouble. | [OK] |  |
| answer.note | Parent added a note | **{who} says** "{note}" | **{who} says** "{note}" | [Read it to me] [OK] | Word for word. |

### A grown-up is here

| Id | When | Older child | Younger child | Buttons | Build note |
|---|---|---|---|---|---|
| here.start | Parent answers on the laptop, works offline | **Give the laptop to a grown-up** | **Give the laptop to {grown}** | [I am the grown-up] [Go back] | The code screen after this is for the adult, in adult wording. |
| here.wrong | Wrong code | **That is not right** Try again. Or go back. | **That is not right** Go and find {grown}. | [Try again] [Go back] | No alarm and no threat. Slow down repeats. |

### What grown-ups see

| Id | When | Older child | Younger child | Buttons | Build note |
|---|---|---|---|---|---|
| see.sign | Tooltip on the toolbar sign, always there | **{grown} can see the sites you use** Tap to see the list. | **{grown} can see this** Tap to see more. | none | An open eye beside the clock. |
| see.top | Top of the page | **What {grown} can see** You can see it too. It is the same list. | **{grown} can see this** You can see it too. | [Read it to me] |  |
| see.sites | Setting: site history on | **The sites you go to** And how long you stay. | **Where you go** | none |  |
| see.search | Setting: searches on | **What you look up** The words you put in a search box. | **What you look up** | none |  |
| see.asks | Always | **What you ask for** And the answer you got. | **What you ask for** | none |  |
| see.stop | Setting: refused pages listed | **Sites that did not open** It is OK. This helps us fix the list. | **Pages that did not open** | none |  |
| see.pics | Only if screen pictures are switched on | **Pictures of your screen** The camera sign shows when we take one. You can see them all here. | **Pictures of your screen** You can see them too. | none | Leave out when the feature is off. |
| see.live | Only if live view exists, all the time it is on | **{who} can see your screen now** This sign goes when they stop. | **{who} can see your screen now** | none | Banner on every page. Never late, never hidden. |
| see.not | Always | **What we do not keep** What you type in games or chats. Your passwords. Your voice. Your face. The help pages for kids. | **We do not keep** Your voice. Your face. Your passwords. | none | Each item must be true of the build. |
| see.why | Always | **Why?** To help keep you safe. To know when to help you. | **Why?** To help keep you safe. | none |  |
| see.keep | Always | **We keep it for {keep} days** Then it is gone. | **Then it goes away** We do not keep it for long. | none | Number comes from the real setting. |
| see.sib | Always | **This list is just yours** Someone else can not see it here. | **This is your list** {grown} can see it too. | none |  |
| see.wrong | Beside each line, older view | **Is this wrong?** Tell {grown} and we can fix it. | (not shown) | [This was not me] [I went here by mistake] | Adds a note parents see. Changes nothing else. |

### Rules

| Id | When | Older child | Younger child | Buttons | Build note |
|---|---|---|---|---|---|
| rule.time | Limit changed | **Your play time has changed** It is now {n} minutes. Ask {who} why. | **Your play time has changed** Ask {who} why. | [OK] | At next use, never in the middle of a go. |
| rule.bed | Bedtime changed | **Bedtime has changed** The laptop now goes to bed at {time}. | **Bedtime has changed** Ask {who} why. | [OK] |  |
| rule.see | More is about to be recorded | **{grown} will see more from now on** They will see {thing} too. Go and talk about it. | **{grown} will see more now** Go and talk about it. | [Show me] | Must appear before the new recording starts. |
| rule.list | My rules page | **My rules** Play time: {n} minutes. Bedtime: {time}. Homework: free. | **My rules** Play a bit. Sleep at night. Homework is free. | [Can we change a rule?] |  |
| rule.ask | Child taps Can we change a rule? | **Which rule?** We will tell {grown} you want to talk. | **Which rule?** We will tell {grown}. | [Play time] [Bedtime] [A site] [What {grown} can see] |  |

### Someone to talk to

| Id | When | Older child | Younger child | Buttons | Build note |
|---|---|---|---|---|---|
| help.button | Small heart link on every page of ours | **I need to talk to someone** | **I am sad or scared** | none | Same corner always. Works at bedtime, at time up and offline. |
| help.page | Help page | **You can talk to someone** Call Childline on 0800 1111. It is free. They help with big and small things. | **You can tell someone** Tell a grown-up you trust. You can call Childline on 0800 1111. | [Go to Childline] [Shut this page] | Number is stored on the laptop so it shows offline. |
| help.private | Privacy line | **This is private** We do not keep a list of this page. We do not tell {grown}. | **This is just for you** We do not tell. | none | Use only once the live test in section 10 has passed. |
| help.limits | Second privacy line, older view | **Good to know** Chrome may still list the page. If you are in danger, Childline may need to get help. | (not shown) | none | Drop the Chrome sentence only if removal is proved on the laptop. |
| help.999 | Last line of the help page | **In danger now?** Call 999. | **In danger now?** Call 999. Or shout for help. | none |  |

### First talk

| Id | When | Older child | Younger child | Buttons | Build note |
|---|---|---|---|---|---|
| hello.1 | Card 1, read together | **Hello {child}** This is how your laptop works now. Read it with {grown}. | **Hello {child}** Let us look at this with {grown}. | [Read it to me] [Next] |  |
| hello.2 | Card 2 | **You have play time** A clock shows how much is left. We tell you before it ends. | **You have play time** The bar gets small. Then we stop. | [Next] |  |
| hello.3 | Card 3 | **Homework is free** It does not use up play time. | **Homework is free** It stops the play clock. | [Next] |  |
| hello.4 | Card 4 | **You can ask** Ask for more time or a new site. {grown} can say yes or no. | **You can ask** Tap the hand. | [Next] |  |
| hello.5 | Card 5 | **{grown} can see where you go** You can see the same list. Tap the eye to look. | **{grown} can see where you go** You can see it too. | [Show me] [Next] |  |
| hello.6 | Card 6 | **You can always get help** If you feel sad, scared or mixed up, tap the heart. | **You can always get help** Tap the heart. | [I have heard this] | Not consent and not a gate. |

### When things break

| Id | When | Older child | Younger child | Buttons | Build note |
|---|---|---|---|---|---|
| sys.offline | No internet, known rules still work | **No internet** Your clock and your rules still work. | **No internet** Some pages will not work. | [OK] |  |
| sys.old | Rules on the laptop are over 24 hours old | **We have not had news from home** You can use the same rules as before. | (not shown) | none | On My laptop only. Younger view says nothing. Parents get the alert. |
| sys.setup | No rules on this laptop yet | **The laptop is not ready** Ask {grown} to set it up. | **Not ready yet** Go and find {grown}. | [A grown-up is here] | Built-in help page still opens. |
| sys.oops | Our page has a fault | **Oops, this went wrong** It is not your fault. Try again, or go and get {grown}. | **Oops** It is not your fault. Go and get {grown}. | [Try again] |  |
| sys.clock | Laptop time looks wrong | **The laptop has the wrong time** Go and get {grown} to fix it. | **The laptop is mixed up** Go and get {grown}. | none | Do not hint that the child changed it. |


### Short messages with no page of their own

| Where | Copy |
|---|---|
| Sending an ask | Sending |
| Nothing in the list yet | Nothing here yet |
| Close button | Shut |
| Read aloud button | Read it to me |
| Stop reading | Stop |
| Badge, screen reader text | 12 minutes of play time left |
| Bar, screen reader text | About half of your play time is left |
| Eye, screen reader text | Mum or Dad can see the sites you use. Tap to see the list |

### Parent reply buttons (they decide what the child reads)

| Parent taps | Child sees |
|---|---|
| Yes: 10, 20, 30 minutes | yes.time or yes.less |
| Not now | no.now |
| After... (tea, homework, bath) | no.after |
| Not today | no.today |
| Come and talk | no.talk |
| Open it: as play, as homework, today only | yes.site, yes.school, yes.today |
| No to this site | no.site |
| Add a note | answer.note, under any of these |

Tell the parent beside the note box: "Read aloud to your child, word for word."

## 7. First talk, about five minutes

Six cards on the laptop (hello.1 to hello.6), read with a parent. "I have heard this" is not consent and turns nothing on or off: rules apply whether or not the cards are read. Repeat when something new is recorded, and at each birthday.

Suggested words for parents:
- "This helps us keep you safe, and it helps you stop when it is time."
- "We can see where you go on it. Here is the list. You can look any time."
- "If something odd or scary comes up, come and tell us. You will not lose your laptop for telling."
- "Homework does not use up play time."
- "You can ask us to change a rule. Sometimes we will say no, and we will say why."
- "If you ever want to talk to someone who is not us, tap the heart."

The third line is a promise. Do not make it unless you will keep it.

## 8. Size, sound and access

- Buttons at least 64 pixels high in the younger view and 48 in the older. WCAG's stricter target is 44 by 44 [source: S13].
- Text 28 pixels for the younger view, 20 for the older. Plain sans-serif, left aligned, short lines.
- One main button. "Go back" is always there and always safe.
- Everything works by keyboard, trackpad and touch. Nothing depends on dragging, speed or colour.
- Respect the system setting for less motion. No looping animation.
- Speech uses Chrome's built-in voice, which works on ChromeOS [source: S14]. Check for a British voice that works offline [assume]. If the names sound wrong, add a spelling for speech.
- ChromeOS also has Select to Speak, which reads chosen text on any page [source: S15]. Worth turning on for a young child.

## 9. Build order

**First version**
1. Copy file, name filling, two views, read aloud button.
2. Toolbar sign and My time.
3. Not-now page with states: time up, bedtime, pause, site not open, cannot check.
4. Two warnings and Finish my go.
5. Ask and answers, with offline and failed states, plus the in-person code.
6. What parents see, built from settings. Help page. First talk cards.

**After a real week of using that:** homework first, mark a line as wrong, Can we change a rule, next activity line, per-video messages, Tell a grown-up from the block page (until then, leave that button off block.kind and block.search).

**Only if parents choose the feature:** see.pics, see.live.

**Leave out:** points, streaks, trust scores, chat with parents, voice messages, child-made schedules, avatars, signatures, a child-operated homework mode.

## 10. Tests before trusting it

**On the real laptop**
1. Full-screen video, full-screen game, and a Chrome settings page in front at 3 minutes: does the child see or hear any warning?
2. Homework site in front: clock stops within a minute. Back to a game: it starts, and the child can tell.
3. Time ends while typing in Google Docs as homework: nothing happens.
4. Time ends in a game, parent says yes: one tap returns to the same page.
5. Wi-Fi off, new site, then ask: right page, no spinner, in-person code works.
6. Home server off, internet on: ask.failed appears, not "We asked".
7. Open the help link at bedtime and offline. Then search parent page, server store, logs, Chrome history, Google account activity and home DNS for it. Write the privacy copy to match what is found.
8. Turn on each kind of recording: the child's page changes first.
9. Restart, close the lid overnight, change time zone: no odd time left.

**With each child, ten minutes, parent watching and not helping**
1. "How long have you got?" 2. "Make it ask for more time." 3. "What happens to your clock on homework?" 4. "What can we see?" 5. "This page came up. Are you in trouble?" 6. "Who could you talk to if you were sad?"

Pass: an older child answers all six alone; a young child does 1, 2 and 5 with sound on. Change the words, not the child, when one fails.

**Checked by script today:** 96 unique messages. No sentence over 12 words (older) or 10 (younger); longest found are 11 and 9. No banned words from the list in the script, no long dashes. Average sentence 4.5 and 3.6 words, buttons included. Flesch-Kincaid grade came out below zero for both, which only shows the text is short; the formula is not reliable on text this brief and does **not** prove that a young child can read it. Reading it with the children is the real test.

## 11. Decisions for the parents

1. Does bedtime close homework too? Written as yes.
2. Is Finish my go wanted, given it adds five minutes to every day?
3. May the children keep help visits fully private, or would you want to know? Written as private. Whatever you choose, tell them.
4. Which names go in for {grown}, and what goes in the picture ideas list?
5. Are screen pictures or live view wanted at all? The child pages are honest either way, but the first talk is different.
6. Are 30 minutes and 7 days the right waits after a no?

## 12. What I could not settle

- No device test. Full-screen warnings, silenced notifications, offline voice and history removal are all open.
- No child has read any of this.
- Childline and NSPCC pages returned a bot check. I did not go round it. The number comes from GOV.UK. A parent should open the Childline link and check it suits a young child.
- The homework, blocking, oversight and parent designs were not finished when I wrote this. Match these to them: what counts as homework, days kept, whether searches are recorded, whether background sound counts as play, how bedtime is enforced.
- Evidence on warnings is from children aged 1 to 5. It fits a young child loosely and an older one barely.

## Sources

Opened 22 December 2026.

- S1 University of Washington, 5 May 2016, on the CHI 2016 study: https://www.washington.edu/news/2016/05/05/two-minute-warnings-make-kids-screen-time-tantrums-worse/
- S2 ICO children's code, standard 11: https://ico.org.uk/for-organisations/uk-gdpr-guidance-and-resources/childrens-information/childrens-code-guidance-and-resources/age-appropriate-design-a-code-of-practice-for-online-services/11-parental-controls/
- S3 University of Central Florida, 2018: https://www.ucf.edu/news/apps-keep-children-safe-online-may-counterproductive/
- S4 National curriculum, mathematics, Year 2: https://www.gov.uk/government/publications/national-curriculum-in-england-mathematics-programmes-of-study/national-curriculum-in-england-mathematics-programmes-of-study
- S5 National curriculum, English Appendix 1, Spelling: https://assets.publishing.service.gov.uk/media/5a7ccc06ed915d63cc65ce61/English_Appendix_1_-_Spelling.pdf
- S6 GOV.UK, Report child abuse: https://www.gov.uk/report-child-abuse
- S7 Google, Manage your child's screen time: https://support.google.com/families/answer/7103340?hl=en-GB
- S8 Google, Manage your child's account on Chromebook: https://support.google.com/families/answer/7680868?hl=en-GB
- S9 Chromium policy file, ExtensionSettings (toolbar_pin: force_pinned): https://raw.githubusercontent.com/chromium/chromium/main/components/policy/resources/templates/policy_definitions/Extensions/ExtensionSettings.yaml
- S10 Chrome action API: https://developer.chrome.com/docs/extensions/reference/api/action
- S11 Chrome notifications API: https://developer.chrome.com/docs/extensions/reference/api/notifications
- S12 Chrome history API (deleteUrl): https://developer.chrome.com/docs/extensions/reference/api/history ; related policy: https://raw.githubusercontent.com/chromium/chromium/main/components/policy/resources/templates/policy_definitions/Miscellaneous/AllowDeletingBrowserHistory.yaml
- S13 W3C, Target Size (Enhanced): https://www.w3.org/WAI/WCAG22/Understanding/target-size-enhanced.html
- S14 Chrome tts API: https://developer.chrome.com/docs/extensions/reference/api/tts
- S15 Google, Hear text read aloud: https://support.google.com/chromebook/answer/9032490?hl=en-GB

Local findings used: vision.md, old-extension-enforcement.md, prior-research.md, platform-enrolment.md. Old child wording was read in the earlier project's design documents, stories and extension code. All copy above is new.
