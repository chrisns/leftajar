# Homework: one account, unlimited homework, limited fun

Date: 2026-12-22. Tags: **[source]** = page or source file opened today, link given. **[model]** = shown by the small reference model that comes with this report. **[judgement]** = my call. **[test]** = needs a real Chromebook.

## Recommendation

**Homework is a place, not a mode.** Do not ask "is this child doing homework?" Ask "is this page on the family's homework list?"

1. **Pages on the homework list are always free.** No button, no session, no limit.
2. **Everything else that is open uses one daily pot of fun time.** One minute costs one minute, however many windows are open.
3. **When fun time runs out, only fun closes.** The laptop never locks for running out of fun. The homework carries on, in the same account, with the same documents.
4. **For a page we do not know, the child taps "This is for homework".** It becomes free at once, for up to 20 minutes a day in total. Parents see it and answer yes or no. It never works on a page the parents have listed as fun.
5. **Nothing the child starts gives unlimited free time.** A "homework mode" the child can switch on is the easiest thing in this whole project to abuse, and the main case does not need it.

The software makes no guess from page text, titles, pictures or AI. Parents keep a short list; the child can read it.

Any second account can go once one real school week passes with no homework minute charged to fun. Until then, leave it as the fallback.

## Why a second account hurts

- Family Link's daily limit locks the device. The exemption Google describes is for *apps* marked unlimited. [source: https://support.google.com/families/answer/7103340?hl=en] I found no way to exempt a *website* on the pages I read. On a Chromebook, homework is mostly websites.
- Even adding the school's account does not help: "Screen time limits, downtimes, and other parental controls apply whenever a child is signed in to a Chromebook with their Family Link account." [source: https://support.google.com/chromebook/answer/9900467?hl=en]
- So a separate account is the logical workaround. It fails because it sorts by *who is signed in*, when the difference is *which page is open*.

The earlier project saw the need ("Never lock out homework") but built it badly. It counted only one tab. It treated any address containing "school" or "edu" as education, so naming was enough to get free time. Its homework exception needed a parent's approval first, for 15 minutes to 2 hours.

## The model

### Five labels

| Label | Examples (parents decide; not a claim about your school) | Clock | When fun is spent |
|---|---|---|---|
| Homework | Classroom, Docs, a school app, times tables, Bitesize | None | Stays open |
| Fun | YouTube, games, iPlayer, Bitesize *games* | Fun | Closes |
| Unlisted | Anything not on a list | Fun, unless the child taps "This is for homework" | Shows that button |
| Neutral | Search results, new tab | None | Stays open |
| Help | Childline and similar | None, never logged | Stays open |

"Blocked" sits above all of these except Help. Whether an unlisted site may open at all is a separate decision for the blocking design; this model works either way. Background music has one special rule, below.

### How a page gets its label

A rule is a site, optionally with a path and a query, and **the most specific rule wins**:

```
homework   bbc.co.uk/bitesize
fun        bbc.co.uk/bitesize/primary-games
homework   youtube.com/watch?v=VIDEO_ID
fun        youtube.com
```

- Names are compared on whole parts, so `docs.google.com.evil.example` does not pass as Google Docs. [model]
- The shape is close to Google's own block list format, which also handles paths and single YouTube videos. [source: https://support.google.com/chrome/a/answer/9942583?hl=en] A copy can therefore back up the extension later. One difference: Google's path match is a plain prefix; ours stops at a slash.

### Which clock runs

Look at everything on show, not just the front tab.

1. Laptop locked or lid shut: nothing runs.
2. Any fun or unlisted page **visible**, or **making sound** while hidden: the fun clock runs, once.
3. Otherwise, a page on a homework tap is visible: the 20 minute allowance runs.
4. Otherwise, a homework page is visible: free. We note the minutes so parents can see them.

The child always sees one plain line: "Fun time: 25 min left. Counting because YouTube is open in your other window." Without the *because*, this will feel broken.

## Hard cases

### A particular Google Doc
Label **all** of a child's own Docs, Sheets and Slides as homework. A story written for pleasure is free, and that is fine. Do not judge by document title, since the child writes the title. A rule for one document ID is possible but should rarely be needed.

Two exceptions matter:
- **A video placed in Slides.** Slides can insert YouTube videos and play them. [source: https://support.google.com/docs/answer/97447?hl=en] We look at what is *playing inside* the page: a YouTube player inside Slides uses fun time, even muted. When fun is spent, only that video stops; the Slides file stays open. [model]
- **Published Google files** (addresses ending `/pub` or `/htmlpresent`). These are someone else's web page. A search for unblocked games returned one of exactly this kind, a published Slides page. Treat them as unlisted, and all of Google Sites as fun unless a parent adds the school's own.

### A YouTube video set in Classroom
This is easier than expected. YouTube's Player for Education is the default player in Google Classroom. It has no recommendations and no links out to YouTube, plays only what the teacher assigned, and uses its own domain, `youtubeeducation.com`, so YouTube itself can stay restricted. At least one school app is also listed as supporting it. [source: https://support.google.com/youtube/answer/18481571?hl=en]

**So: list `youtubeeducation.com` as homework and leave YouTube as fun.** The page also says availability depends on the platform having adopted it, so check one real assignment from your school. [test]

If a teacher gives an ordinary YouTube link, the child asks and a parent approves **that one video**. Autoplay to the next one changes the video ID, and the fun clock starts. YouTube's own "Education" category should not be used: it is set by whoever manages the video, not checked for homework. [source for the field: https://developers.google.com/youtube/v3/docs/videos; judgement]

### Links from Classroom
Many will be to unlisted sites. In version 1 the child taps once. In version 2, a link opened directly from Classroom could be free for **that exact page**, because Chrome tells an extension which tab opened a new one. [source: https://developer.chrome.com/docs/extensions/reference/api/webNavigation] It must not spread to further clicks, and must not apply to fun sites: pupils may be able to post links too.

Do not use the Classroom API at the start. Reading school coursework probably needs the school's agreement, and links plus one tap cover it. [judgement]

### Mixed-use sites

| Site | Split |
|---|---|
| BBC | Bitesize homework; Bitesize games and iPlayer fun. The games really do sit at `/bitesize/primary-games` [source: https://www.bbc.co.uk/bitesize/primary]; games may open at other addresses [test] |
| Scratch | Making is homework, playing other people's projects is fun. Leaky: "See inside" opens anyone's project in the editor [source: https://en.scratch-wiki.info/wiki/See_Inside] |
| Google | Search results neutral. Not the whole of google.com, which would include doodle games |
| Learning games | If a parent would be happy with an hour of it, homework. If not, fun. Do not invent a third kind yet |

A site that cannot be split by address should be fun, with single pages approved.

### Two windows at once
This is the most likely everyday dodge, and it need not even be deliberate. Chrome now has Split View too, and its `active` flag marks only one of the two tabs. [source: Chromium https://raw.githubusercontent.com/chromium/chromium/main/components/tabs/public/tab_interface.h and https://raw.githubusercontent.com/chromium/chromium/main/chrome/browser/extensions/extension_tab_util.cc] Counting "the active tab" would miss the other half.

Better: a tiny script asks **each page** whether it is showing and whether a video is playing. Browsers tell a page when its tab is hidden, minimised or entirely covered. [source: https://developer.mozilla.org/en-US/docs/Web/API/Page_Visibility_API] Chromium's notes say ChromeOS can work out whether a window is covered. [source: https://raw.githubusercontent.com/chromium/chromium/main/docs/windows_native_window_occlusion_tracking.md] Virtual desks, Split View and picture-in-picture still need checking on the laptop. [test] If a page cannot answer, use Chrome's window list and assume it is showing.

Fun visible beside homework counts as fun. Fun hidden and silent is free, so a paused game tab does no harm.

### Music in the background
- Parents may list a few music sites. **Hidden: free. On show: fun.** So choosing a song costs a minute; listening while writing costs nothing.
- YouTube is never a music site. We cannot tell a song from a stream by its sound.
- When fun is spent, music already playing in the background may carry on, but the music page cannot be opened.
- Default: no music sites listed. A speaker in the room is simpler.

### Walking away
- Game or web page with no touch for 3 minutes: the clock stops.
- **A playing video keeps counting.** Chrome's idle signal looks only at input, so a film looks idle. [source: https://developer.chrome.com/docs/extensions/reference/api/idle] Otherwise watching would be free after 3 minutes.
- Teach one habit: **shut the lid to stop the clock.**
- After sleep or a gap, never charge more than one minute. [model]

### Bedtime
Separate from fun time, and it wins. Use two times: *fun ends* and *laptop ends*. Homework carries on between them. After *laptop ends* only Help stays open, and a parent can add 30 minutes of homework with one tap. For young children, sleep outranks a worksheet. [judgement, please confirm] This softens the old "never lock out homework" rule on purpose.

## How children will test it

| Try | What happens |
|---|---|
| Doc in front, YouTube beside or behind | Counts, if visible or audible |
| Watch muted | Still counts while visible, because we ask the video if it is playing |
| Put YouTube in Slides | Counts |
| Address containing "docs.google.com" | Counts |
| Tap "homework" on a new game site | Works for up to 20 minutes a day in total, in plain sight. A "no" shuts it for the evening |
| Keep moving to new game sites | Same 20 minutes, shared |
| Tap "homework" on YouTube | Goes to a parent; nothing opens |
| Chat with a friend in a shared Doc | **Free. Not caught.** An oversight question, not a time one |
| Watch a film stored in Drive | **Free. Not caught** at first. It would show as long Drive time |
| Play inside the Scratch editor | **Free. Not caught** |
| Android app, guest mode, another account | Outside this model; relies on device settings |

Accept the leaks. Parents get a short daily line, "Homework 1h 40: Docs 52, a school app 20, history site 26", and fix the list when something looks odd. "Unlimited" is not "unseen". No penalty is ever automatic; the answer to cheeky is a chat and a list change.

## Who can start what

| Action | Who | Effect |
|---|---|---|
| Open a homework page | Child | Free. The normal case |
| "This is for homework" | Child | Free now, shared 20 minutes a day, parents told |
| Answer a request | Parent | *Always*, *tonight* or *no* |
| Add fun time | Parent | Tops up the pot, today only |
| Homework time (version 2) | Either | **Only ever restricts:** hides fun and pauses it. A focus aid, never a pass |

If no parent answers, the 20 minutes still apply, so homework is not stuck waiting for a parent to be free. 20 is a guess. Raise it if requests on real homework hit the limit.

## Worked evenings

Run through the model in 15 second steps. Figures are minutes. [model]

### A. An ordinary Monday, an older child, 45 minutes of fun

| Time | What happens | Fun | Homework tap | Homework | Fun left |
|---|---|---|---|---|---|
| 16:00 | Web game, 20 min | 20 | | | 25 |
| 16:20 | Tea, lid shut | | | | 25 |
| 16:30 | Classroom, teacher's video | | | 6 | 25 |
| 16:36 | Writes a Doc, music behind | | | 24 | 25 |
| 17:00 | Finds a history site, taps "This is for homework" | | 12 | | 25 |
| 17:12 | Parent says yes, tonight | | | 14 | 25 |
| 17:26 | Finishes the Doc | | | 14 | 25 |
| 17:40 | YouTube | 25 | | | 0 |
| 18:05 | YouTube again: closed, with a kind page | | | | 0 |
| 18:10 | Remembers something due tomorrow | | | 15 | 0 |

70 minutes of homework cost no fun time before YouTube, and the last 15 still worked at zero. One account, one set of documents, one parent tap.

### B. The testing-it evening, same child

| Time | What happens | Fun | Homework tap | Homework | Fun left |
|---|---|---|---|---|---|
| 16:00 | Doc with YouTube beside it | 15 | | | 30 |
| 16:15 | YouTube behind the Doc, listening | 10 | | | 20 |
| 16:25 | Muted YouTube inside Slides | 8 | | | 12 |
| 16:33 | Game with a homework-looking address | 7 | | | 5 |
| 16:40 | Approved science video | | | 5 | 5 |
| 16:45 | Autoplay drifts to another video | 5 | | | 0 |
| 16:50 | New game site, taps "homework" | | 10 | | 0 |
| 17:00 | Parent says no: shut | | | | 0 |
| 17:10 | Does the homework | | | 30 | 0 |

The child gained 10 minutes. That is the price of not blocking real homework while a parent is busy.

### C. A young child, 30 minutes of fun, away from home, no reply from parents

| Time | What happens | Fun | Homework tap | Homework | Fun left |
|---|---|---|---|---|---|
| 16:00 | Times tables | | | 15 | 30 |
| 16:15 | School app | | | 10 | 30 |
| 16:25 | iPlayer | 10 | | | 20 |
| 16:35 | Wanders off, film still running | 10 | | | 10 |
| 16:45 | Site on the spelling sheet, taps "homework" | | 10 | | 10 |
| 16:55 | Bitesize games | 10 | | | 0 |
| 17:05 | Bitesize reading | | | 10 | 0 |

The rules and today's totals live on the laptop, so this works offline. The 16:35 row will cause a grumble. It is right, and the fix is the lid.

## Other models considered

Same three evenings, scored against labels I wrote myself. This shows *how* each fails. It is not a measure of real accuracy, and the second evening is deliberately hostile.

| Model | Homework wrongly charged | Fun not charged | Verdict |
|---|---|---|---|
| **Recommended** | 0 | 10 | |
| One limit for everything | 165 (all of it) | 0 | The problem to be solved |
| Site list, front window only | 36 | 43 | Close, but misses second windows and embedded video |
| Child's homework button, always honest | 0 | 0 | Perfect only on paper |
| Child's homework button, left on | 0 | 130 (all of it) | One tap defeats it |

Also rejected:
- **Homework hours** (say 16:30 to 17:30 unlimited). Homework does not keep to a timetable, and YouTube is free in that hour.
- **Separate accounts.** Documents split; the problem above.
- **Guessing from page content or AI.** Needs page contents, makes mistakes nobody can explain to a child, and is unnecessary while a short list works. At most, a later aid that suggests list entries to parents.
- **Earning fun by doing homework.** It rewards leaving a Doc open.

## Building it

**Version 1**
1. The list, most-specific-wins, which parents can edit.
2. The clocks, saved on the laptop and copied to the server. Fun time adds up across laptops if a child uses more than one.
3. The page script: showing or hidden, video playing or not.
4. Closing fun at zero. Chrome's rule engine redirects new page loads. It has a gap: it may not see pages served by a site's own service worker [source: https://developer.chrome.com/docs/extensions/reference/api/declarativeNetRequest], and it cannot see moves within a page such as YouTube's next video. So also check every address change and redirect the tab. Block pages and embedded players only, not background requests, or homework sites will break in odd ways.
5. The "because" line, the kind closed page, and the "This is for homework" button.
6. The parent's daily line and three-way answer.

**Version 2, only if a real week shows the need:** exact pages opened from Classroom; homework time as a focus aid; a daily ceiling on chosen learning games.

**Pass mark for version 1:** each child, five school days, one account. No homework minute charged to fun, no homework page closed by the limit, no more than two parent taps a day by day five.

**First list:** look back over two weeks of history with the child and sort it together. I would expect 10 to 20 entries. [judgement]

## One thing that could undo the "one account" goal

If the **school** issues Google accounts, Classroom and its Docs live in the school's account whatever we build. The child could still use one laptop sign-in, with the school account added inside the browser for school pages only.

That clashes with a setting recommended in `findings/platform-enrolment.md`: `SecondaryGoogleAccountSigninAllowed = false` stops other Google accounts being used in the browser. [source: https://raw.githubusercontent.com/chromium/chromium/main/components/policy/resources/templates/policy_definitions/Miscellaneous/SecondaryGoogleAccountSigninAllowed.yaml] The likely answer is to leave that on and use `AllowedDomainsForApps` to permit only the household and school domains. [source: https://raw.githubusercontent.com/chromium/chromium/main/components/policy/resources/templates/policy_definitions/Miscellaneous/AllowedDomainsForApps.yaml] Test this before moving a child. The school's account should **not** be added at the laptop's sign-in screen, where our extension would not run.

Moving any second account's documents into the kept account is a separate one-off job.

## Questions for the parents

1. Does the school issue Google accounts, or use some other app? This decides the section above.
2. Is 20 minutes a day right for unanswered homework taps?
3. Should *laptop ends* stop homework too, as proposed?
4. How much fun time per child, on school days and other days? 45 and 30 are placeholders.
5. Learning games: homework or fun?

## What was and was not tested

**Tested:** the decision rules only, as plain functions. 15 tests pass, and the evening tables come from running the model. It caught three faults in my own first draft: spent fun time closed a whole Slides file because of one video in it; a refused site could be asked for again; and all of google.com counted as neutral. The model, its tests and the evening runs are not published here. It is a thinking aid with a made-up site list, not the extension.

**Not tested:** anything in Chrome or on a Chromebook. On the first real laptop, check:
- page visibility with Split View, virtual desks, covered windows and picture-in-picture
- idle time during video
- a real Classroom or school app video, and its domain
- YouTube autoplay after fun is spent
- the school account inside the child's session
- video players inside pages, including a muted one in Slides

**Assumed:** the extension is force-installed and cannot be removed; Android apps, Linux, guest mode and Incognito are off. If Android apps stay on, their time is invisible to this model. No source was found that measures how well any homework and leisure split works for young children; the recommendation rests on reasoning and the model.
