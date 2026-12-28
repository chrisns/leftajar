# Parent experience: ten jobs, on a phone, for two parents

Date: 2026-12-22. Design work only. Nothing here has been used on a phone or a Chromebook. The one thing executed was a small in-process check of the two-parent rules (section 6).

Labels: **[fact]** has a source I opened. **[target]** is a design aim, untested. **[assume]** depends on something not settled. Names in examples (Sam, Alex, Ava, Ben) are invented. "Play" means leisure time throughout, because that is the word a child sees (child-ux.md). Both sides should use the same word.

## 1. Answer

1. **Build one small web app, phone first, and make it do all ten jobs on its own.** Three screens: Today, Week, Look back. No settings maze, no dashboards.
2. **A home automation system, if a household has one, is an optional shortcut, never the only way.** It saves about one tap on the two most common jobs. It adds no job.
3. **The everyday jobs should take one to three taps.** Family Link's own help lists six steps to give bonus time and four to lock a device.
4. **Homework is fixed by labelling sites, not by a second account.** "This is homework" is a parent job in its own right, reachable from any site the parent is looking at.
5. **Never show a stop as done until the laptop says so.** Every action shows "waiting" and then "on the laptop, 17:04".
6. **With two parents, first answer wins, and nothing is added twice by accident.** Seven short rules cover it.
7. **Notify about very little.** Six kinds; only two make a sound.

**Ship first:** requests (jobs 1 and 3), give 15 minutes (2), stop (5) and the Today screen that carries "see now" (4) and "is it working" (10). Homework labelling (6) comes with job 3 because it is the same sheet. Then stop and use it for a week. Jobs 7, 8 and 9 follow; until then the weekly rules can sit in one plain form.

## 2. What the parent sees

### Today (opens here)

    +------------------------------------------+
    | 1 request                                |
    | Ava wants 15 more minutes     16:58      |
    | "Finishing my level"                     |
    | [ Give 15 ]  [ Other ]  [ Not now ]      |
    +------------------------------------------+
    | AVA            play left: 4 min          |
    | Now: Scratch (homework) since 16:41      |
    | [ +15 ]      [ Stop ]      [ Tonight ]   |
    | Laptop checked in 12 seconds ago         |
    +------------------------------------------+
    | BEN            play left: 30 min         |
    | Laptop shut or offline since 15:20       |
    | [ +15 ]      [ Stop ]      [ Tonight ]   |
    +------------------------------------------+
    |   Today        Week        Look back     |
    +------------------------------------------+

- All the children are on one screen. There is no child picker, so one step fewer than Family Link on every job.
- Play left is the only big number. Homework is shown as a label, never as something running out.
- "Laptop shut or offline" is a normal state, in plain grey. It is not an alarm.
- "Other" opens the reply list in the child design: 10, 20 or 30 minutes, after tea, not today, come and talk, and a note that is read aloud to the child word for word.
- Buttons are at least 44 by 44 CSS pixels, the larger of the two W3C target sizes [fact: W1].

### Request sheet for a site

    Ben asked for  example.org
    "Miss said to use it for fractions"
    [ Look at it on my phone ]

    Count it as:  (o) homework   ( ) play
    Covers:       (o) this site  ( ) only this page
    For:          (o) Ben        ( ) everyone

    [ Just today ]   [ Always ]   [ Not this one ]

The choices arrive filled in, so the usual answer is one tap. "Homework" is preset when the child said it was for homework. "Only this page" is preset for one video on a play site such as YouTube. If the child has already opened it with "This is for homework", the sheet says so: "Open now, free for up to 20 minutes today" (homework-model.md).

The same sheet opens from any site in Today or Look back, with "Block" added. One sheet to learn, three routes to it.

### Week

    School week, starting Mon 4 Jan     [ Change week ]
         Mon    Tue    Wed    Thu    Fri    Sat    Sun
    Ava  School School School School School Wkend  Wkend
    Ben  School School School School School Wkend  Wkend

    Tuesday for Ava means:
    Play 45 min, between 16:00 and 19:00
    Homework until the laptop ends at 19:30

- Three day types to start: School day, Weekend, Holiday. Each holds a play amount, play hours and a "laptop ends" time. The numbers above are examples.
- Tap a day to change its type. "Make this week holiday" covers half term. A single day covers an INSET day or illness.
- Day types beat weekday-only rules; prior art noted this too (findings/prior-research.md, Allow2 row).
- The sentence at the foot is the safety check. A parent reads what the rule means before leaving.

## 3. The ten jobs, with taps

Counting rule: opening the app or tapping the notification counts as one. Phone unlock and typing do not count. Ours are **[target]**. Family Link figures are **steps I counted in Google's help pages**, not timed on a phone. The app may remember the last child, which would save one.

| # | Job | Our web app | With home automation | Family Link, from its help pages |
|---|---|---|---|---|
| 1 | Answer "more time?" | 2: notification, Give 15 | 1: button on the notification | No equivalent request flow on the pages I opened. Bonus time instead: see 2 |
| 2 | Give 15 minutes unasked | 2: open, +15 | 1: widget | 6: open, child, Screen time, Bonus time, set amount, Done [F1] |
| 3 | Answer a site request | 2: notification, one choice | 1, for "Just today" only | Notification, then approve or deny; steps between not documented [F2]. Unprompted: 6 plus typing (open, child, Controls, Chrome and Web, Approved sites, Add a website) [F2] |
| 4 | See what is happening now | 1: open | Status only, no site names | App time is viewable [F3]. I found no live "now" view in the pages opened, which does not prove there is none |
| 5 | Stop | 3: open, Stop, "in 5 minutes" or "now" | 1: widget, always "in 5 minutes" | 4: open, child, Screen time, Lock [F1] |
| 6 | Mark a site as homework | 4: open, tap the site, homework, Always | None, on purpose | 8 to make an app unlimited [F4]; that is for apps, and I found no equivalent for a website |
| 7 | Tonight is different | 3: open, Tonight, "bedtime 30 min later" | None at first | 7: open, child, Screen time, Schedules, Downtime Tonight, set times, Done [F5] |
| 8 | Plan a school week | 0 for a normal week. 4 for a holiday week: open, Week, make holiday, each child | Read-only day type | 8 for the first day of the daily limit, about 3 for each further day or one "apply to all days" [F1]; Downtime and School time are separate schedules [F5]. Repeat per child |
| 9 | Look back over the week | 2: open, Look back | None | App time only on the pages opened [F3] |
| 10 | Know it is still working | 1: open, bottom line of each card | Status sensor | Not found on the pages opened |

### Where Family Link's model is the problem, not its tap count

- **Limits are per device.** Google's example: a two-hour limit gives two hours on each device [F1]. Ours is one play-time balance per child, ready for other devices later.
- **Unlimited time is an app feature.** Google says Unlimited time apps "are only supported for children signed-in on Android 7+ devices" [F4], though its screen time page mentions them more generally [F1]. Either way it is apps, not sites. A 2026 review says app limits do not reach websites in a browser tab [F6, secondary]. Homework on a Chromebook is mostly websites.
- **School time is not homework time.** It limits which apps are available on a schedule [F5]. It is not a way to make homework free, so do not read it as an equivalent.
- **Bonus time wording.** Google says it can be added while the device is "locked or soon to be locked" [F1]. One App Store reviewer complained of exactly that in April 2025, because work was lost at the lock [F7, one anecdote]. Our +15 is always available.
- **What to match.** Family Link lets a child ask for a site in person or by message [F2], works on both iPhone and Android for parents [F7], and a second parent can hold most powers [F8]. Those are the parity bar.

## 4. What each action does

Every action is a stored fact with an end time, held by the server and copied by the laptop. It is not a one-shot command. OSM's one-shot commands are lost if one reply is lost, while its compared-state settings repair themselves (findings/osm.md, section 4). Copy the second idea.

| Action | Exact meaning | Ends |
|---|---|---|
| Give 15 | Adds 15 minutes of play to today. Homework is untouched | When play ends that day |
| Give 15, close to "play ends" | Does not move that time by itself. The app says "Play ends in 6 minutes" and offers "Move it too" | Same |
| Stop play, in 5 minutes or now | Play sites stop. Homework continues. Unused minutes are kept | Time chosen: 1 hour, until I say, or rest of today. Never beyond today |
| Pause the whole laptop | For tea time. Homework stops too. Confidential help still opens | 1 hour unless changed |
| Just today | Site or page opens today, as homework or play | Laptop ends |
| Always | Same, on the standing list. Homework never uses play time | Until edited |
| Tonight | Moves today's "play ends" or "laptop ends" time, or adds 30 minutes of homework. The week is unchanged | Tomorrow |

**Two kinds of stop is deliberate.** "Stop play" is the big button because it cannot break homework. Family Link's manual lock also shuts off unlimited apps by default [F4], which is the sort of surprise to avoid.

**Two evening times, not one.** The homework design uses "play ends" and "laptop ends", with homework carrying on between them. Where this report says bedtime it means "laptop ends". Homework stops then too, which is a parent decision to confirm.

### Laptop offline or away

| Situation | Parent sees | Laptop does |
|---|---|---|
| Online | "On the laptop, 17:04" | Applies it. Target under 15 seconds, **[assume]** on the transport chosen |
| Shut or offline | "Waiting. Laptop last heard 16:52" | Applies what is still in date when it returns |
| Stop, laptop offline | "Not confirmed. If Ava is using it, you may need to go and look" | Keeps the last rules it has |
| Home server down | "Can't reach home. Laptops are using their last rules" | Same |

**In-person code: yes, second slice.** Family Link has an offline parent code [F1], and the child design asks for one when a parent is standing there. A fixed PIN is out, because a child will watch it being typed. A changing code from the parent's phone solves that.
- Open, "In-person code": two taps, and it must show with no signal.
- It does one small thing: 15 minutes, or one site for today. It cannot change a standing rule.
- Each code works once. Several wrong tries mean a short wait. Each parent has their own, so the record shows who. Minutes given by code while offline are added to the record when the laptop reconnects, and stand even if the other parent also gave some.
- It also covers the home server being down. Until it exists, a phone hotspot is the workaround, which only helps if the server is up.

## 5. Notifications and quiet hours

Six kinds. If something is not in this table, it does not notify.

| Kind | In the day | In quiet hours | Goes to |
|---|---|---|---|
| More time request | Sound | Not sent to that parent. If both are quiet, the child is told at once | Both |
| Site request, or a site the child opened as homework | Silent. Several from one child share one notification | Held, one summary in the morning | Both |
| Other parent already answered | Replaces the original where the platform allows. No new sound | Same | The other parent |
| Rule change by the other parent | Silent | Morning | The other parent |
| Laptop evidence of a problem | Sound, once per incident | Silent, on the lock screen by morning | Both |
| Weekly note | Silent, Sunday, one line and a link | n/a | Each can turn it off |

**Quiet hours** are per parent, suggested 21:00 to 07:00, plus an optional "at work" block that silences rather than holds. Nothing ever breaks through Do Not Disturb. Some apps can send critical alerts that ignore mute, but those are meant for smoke alarms and the like. A child wanting ten more minutes is not that.

**What the child sees matters as much:**
- Sent: "Sent to Sam and Alex, 16:58."
- Ten minutes, no answer: "No answer yet. You could go and ask them."
- Both parents in quiet hours: "It's too late to ask on here. Ask in the morning, or come and find us."
- No: the parent's name and the reply they picked. The child design owns the final wording of all of these.

**Stop requests becoming a slot machine.** One open time request per child, one per site. After "Not now", the next time request can be sent in 30 minutes. A refused site can be asked for again after 7 days. A parent can tick "No more asks today". Unanswered time requests end at bedtime; site requests wait. These match the child design, except that the homework design lets a "no" lapse after one evening. Settle on one; I would use the evening for homework pages and 7 days for play.

### "Laptop has gone quiet" is not an alert on its own

A closed lid, no Wi-Fi and a broken extension all look alike from the server. The old extension treated ordinary background shutdown as a possible tamper signal (findings/prior-research.md, "A failure the research should have prevented"). So:
- **Show, don't notify:** shut or offline, with the time.
- **Notify:** the laptop returns and its own record shows use without our rules; it reports old or missing rules; or it has been silent for three school days running.
- Words: "Ben's laptop was used for 40 minutes without our rules today. This is often a fault. Check together." Tell the parent, punish nobody.

### Wording and privacy

- Notifications say who and what kind, not the detail: "Ben asked for a website". The address and reason appear after unlock.
- One strong reason: notification contents may pass through an outside push service in a form it can read.
- **Confidential help sites never appear anywhere**: not in Today, Look back, notifications, counts or a home automation system. Do not print "private site", because that gives it away. Use one bland label, **"Laptop in use"**, for these and for new tabs, settings and other unlabelled pages, so it proves nothing. Those minutes never come off play time, and Look back shows no total for unlabelled time. The children should be told this works.
- Each time a parent opens a closer look, if the oversight design has one, the child's page records "Alex looked at 17:10". Opening Today is not logged.

## 6. Two parents at once

Equal powers. No "main parent", no approval of each other, no rota.

1. **A request is answered once. First answer wins.** The later parent sees "Sam already gave 15 minutes at 17:04" and one link, "Change this".
2. **Every tap carries a unique ID.** A retry on bad signal gives the same answer and no second effect.
3. **Unasked minutes do not silently stack across parents.** If the other parent changed today's time since your screen loaded, the app asks: "Sam gave 15 minutes 2 minutes ago. Add 15 more?" A widget has no screen, so it refuses within ten minutes of the other parent's gift and says why.
4. **One parent tapping +15 twice means 30.** That is deliberate.
5. **Giving minutes answers an open time request.** See below for why this rule exists.
6. **Stop beats give.** Minutes given during a stop are kept for later: "Stopped by Alex until 18:00. 15 minutes saved for after." If both stop, the longer applies. Either can lift it.
7. **Standing rules: last save wins, but never blind.** If the rule changed since you opened it, you see the other version first. Each change shows who, when, before and after, with Undo.

Undo stays available while it still makes sense. Taking back minutes never cuts a child off mid-sentence: the balance stops at zero and the usual three-minute warning runs.

**Playing one parent off against the other** is a likely case. The answer is visibility: a request shows "Alex said not now at 16:40" if that happened today. It is information for the parent, not a block.

**Check performed.** I wrote a small model of rules 1 to 6 and ran every ordering of nine small groups of actions, 44 runs, including retries. The first version failed one: Alex gives 15 unasked, then Sam approves the still-open request, and the child gets 30. Rule 5 fixes it, and all 44 then passed. This tests the logic only. It does not test a database, a network, or real people. Rule 7 and lifting a stop were not modelled. Turn these cases into the first server tests.

## 7. Web app, widgets and home automation

### Platform facts

| | iPhone | Android |
|---|---|---|
| Web app notifications | Yes, but only once added to the Home Screen and permission is given by a tap [P1] | Yes |
| Buttons on web notifications | **No** support listed for Safari [P2] | Listed for Chrome [P2] |
| Long-press icon shortcuts from a web app | **No** support listed on iOS [P3] | Listed from Chrome 84 [P3] |
| Silent web push to tidy up old notices | **Not allowed.** WebKit requires a visible notice each time and may cancel the subscription otherwise [P4] | Not checked |

### What follows

- **The gap is one tap.** On an iPhone the web app path is notification, unlock, Give 15. A home automation app with notification buttons, if a household has one, removes the middle. Pleasant, not essential. A native app is not worth building for it.
- **iPhone web app cannot quietly remove an answered request.** So the notice stays. Tapping it opens "Sam already answered". Rule 1 makes that harmless.
- **Widgets are for doing, not for looking.** A "minutes left" figure on a widget can be well out of date, which is worse than none. If shown, show the end time of a fixed fact ("Bedtime 19:30"), or the time it was read.
- **Lock screen buttons do only small, reversible things:** Give 15, Just today, Not now. Permanent choices need the app open.
- **Require unlock for anything that loosens.** Children pick up parents' phones. Ask for unlock on Give and Just today, and on any +15 widget. Whether web notification buttons on Android can require unlock was not established, so there the notification should open the app, with no buttons, until tested.

### A home automation system, if a household has one and wants it

| Expose per child | Keep out |
|---|---|
| Laptop in use: yes or no | Site names, titles, searches, pictures |
| Play left, stopped or not, today's day type | Request text and reasons |
| Number of open requests | Rule editing and site lists |
| Buttons: +15, Stop play in 5 minutes | Whole-laptop pause, anything permanent |

- The core keeps every rule. The home automation system sends "give 15, from this person, this tap ID" and shows the answer. If it is switched off, nothing is lost.
- If its button events say who tapped, the core can record which parent acted. Reject any event with no known parent. A shared screen therefore gets status only, no +15.
- **Do not expose +15 to voice assistants.** A child will find that sentence within a day.
- Possible extra: a light that warms at five minutes left. Fun, costs little, and shows the child nothing new.

### Shape of the web app

- One server-rendered site with a small script for buttons and web push. Three pages and one sheet. No app store.
- Sign-in: each parent has their own login and stays signed in on their own phone. A fresh fingerprint or face check before a permanent change, not before +15.
- Phones must reach the server when out, or the notification arrives and the tap fails. The laptops need the same reach, so solve it once. Whether that is a public address or a private network is another design's decision **[assume]**.
- When an action cannot be sent, say so and stop: "Not sent. Try again." Do not queue a "give" on the phone to fire an hour later.

## 8. Not building

Percentages, scores, trends against other children, or comparisons between siblings. A live wall of the screen. Chat. Trust levels. Per-site timers at first. Logins for other carers: they can ring. An on-call rota. Email. A native app. Child location.

The earlier project's early notes already had it right: "start simple" and "notify only when attention needed" (findings/vision.md, "What the author cared about most").

## 9. How to prove it

**Before any code:** put paper or clickable versions of Today and the site sheet in front of each parent. Ask them to do jobs 1 to 6. If either hesitates over "Stop play" against "Pause the whole laptop", rename them.

**First working slice:** one child, one laptop, both parents' phones, jobs 1 and 2 only. Request on the laptop, notification on both, one answers, the laptop shows the minutes. Test on home Wi-Fi, on mobile data, and with the lid shut at the moment of approval.

**One week in use, then decide:**

| Measure | Aim |
|---|---|
| Give 15, phone unlocked | Under 5 seconds and 2 taps |
| Answered requests | Half within 3 minutes in the day |
| Notifications per parent | 5 a day or fewer |
| Actions shown as done that were not | None |
| False "problem" alerts | None in the week |
| Both parents used it without being shown twice | Yes |
| Second account needed for homework | No |

Keep Family Link available until this passes. How the two can overlap is for the platform design, since one session cannot have both (findings/platform-enrolment.md, "The hybrid that does not work").

## 10. Questions for a parent

1. Which phone does each parent use? An iPhone gets no web notification buttons, so a home automation app, if there is one, is worth more there.
2. Should homework stop at "laptop ends" too?
3. Quiet hours: is 21:00 to 07:00 right for each parent?
4. May each parent loosen standing rules alone? This design says yes, visibly.

## 11. Assumptions about the other designs

- Rules are enforced on the laptop from a stored copy, and the laptop confirms what it applied.
- Pages carry the homework design's labels: homework, play (its "fun"), unlisted, neutral, help, with blocked above. Unlisted counts as play until someone answers. A site approval must also bring the helper addresses that site needs; the parent should see one name, not twelve.
- One child account each, managed. Accounts, enrolment and cost are not settled here.
- No screenshots assumed. If the oversight design adds any, they sit behind a tap from Today and are shown to the child as looked at.
- **Checked against homework-model.md** too. It aims for no more than two parent taps a day by day five; the preset answers are there to make that possible. It calls leisure "fun" and the child copy calls it "play". Pick one word before building.
- **Checked against child-ux.md.** Aligned: the word "play", replies, waits, bedtime stopping homework, the changing code.
- **Two things for the child design to pick up.** It has "Pause" but no message for a parent stopping play while homework carries on; it needs one that names the parent. It also has no message for quiet hours.
- **One point to settle together.** The child design wants help visits to leave not even a gap. My answer is one bland label shared with ordinary unlabelled pages, because showing the previous site as still open would be untrue.
- ai-triage.md suggests a daily digest. I suggest a weekly note, with Look back always there. Parents can pick.

## Sources

All web pages opened 2026-12-22. Google Help pages carry no article date.

- F1 Manage your child's screen time: https://support.google.com/families/answer/7103340?hl=en-GB
- F2 Chrome and your child's account: https://support.google.com/families/answer/7087030?hl=en-GB and Chromebook version https://support.google.com/chromebook/answer/7680868?hl=en-GB
- F3 Get started with Family Link: https://support.google.com/families/answer/7101025?hl=en-GB
- F4 App time limits and Unlimited time: https://support.google.com/families/answer/15957417?hl=en-GB
- F5 Set a schedule: https://support.google.com/families/answer/15938652?hl=en-GB
- F6 Starry Hope, 16 June 2026 (secondary): https://www.starryhope.com/chromebooks/family-link-chromebook-parental-controls-2026/
- F7 App Store listing and reviews: https://apps.apple.com/gb/app/google-family-link/id1150085200?see-all=reviews and Play listing https://play.google.com/store/apps/details?id=com.google.android.apps.kids.familylink&hl=en_GB
- F8 Add a parent, and parent privileges: https://support.google.com/families/answer/7295768?hl=en-GB
- P1 Web push on iOS (February 2023): https://webkit.org/blog/13878/web-push-for-web-apps-on-ios-and-ipados/
- P2 Browser support data, notification actions: https://raw.githubusercontent.com/mdn/browser-compat-data/main/api/ServiceWorkerRegistration.json
- P3 Browser support data, manifest shortcuts: https://raw.githubusercontent.com/mdn/browser-compat-data/main/manifests/webapp/shortcuts.json
- P4 Declarative Web Push: https://webkit.org/blog/16535/meet-declarative-web-push/
- W1 Target size: https://www.w3.org/WAI/WCAG22/Understanding/target-size-minimum.html
- Local: findings/vision.md, prior-research.md, osm.md, platform-enrolment.md

## Not verified

- Which phones a parent would use.
- Real Family Link behaviour and taps today. Its app was not opened. Google's help pages for activity, notifications and the parent access code returned 404 at the addresses I tried, so nothing here relies on them.
- What a second parent sees in Family Link when both answer one request.
- Whether bonus time works on a Chromebook exactly as on Android; the help text says "Android device".
- Notification speed and reliability on a parent's phone, and lock screen button behaviour on Android web notifications.
- That a web app notice with the same tag replaces the old one on iPhone.
- Every tap count and timing for our design.
