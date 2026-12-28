# The notice and the child's page: what the code does

Read on 22 December 2026, with no uncommitted change in either tree. Checked again on 23 December: both trees are unchanged and every fingerprint in section 14 still fits. No opinions here: only inputs, values and outcomes.

- **L** is an earlier copy of 0.1. **T** is `leftajar-next/trial/`, version 0.3.0. **LT** means both, at the same line.
- "cp:33 / 37" is L line 33, T line 37. Short names are in section 14.
- In every table the first row that fits wins, unless it says "all that fit".
- Everything is **PROVEN by reading** the source. Nothing was run.
- **Not repeated here:** what each gap means and when it is made (`3-code.md`), when things are deleted (`5-code.md`), the rest of the set-up page (`6-code.md` 2), the toolbar sign (`8-code.md`).

## 1. Where the child is told anything

| Place | Shows the notice? | Tree | Line |
|---|---|---|---|
| Set-up page, laptop not joined | Yes, above the join form | LT | setup:19 |
| Set-up page, home no longer knows the laptop | Yes, below "The server no longer knows this laptop..." | LT | setup:18-19 |
| Set-up page, laptop joined | No. "This laptop has joined. It belongs to (child)." and a button "See the pictures" | LT | setup:15-16 |
| My pictures (`day.html`) | Yes, under the pictures, every time it is drawn | LT | cp:39-40 / 45-46 |
| My pictures, when drawing it fails | No (section 3.4) | LT | cp:30 / 34 |
| Stand-in page and "My time" (`not-open.html`) | No (section 11) | T | our:69-83 |
| Chrome's own page about the extension | One line: "Takes a picture of this laptop's Chrome windows once a minute. The child who uses it can see them all." | LT | manifest:4 |

### 1.1 Around the notice on the set-up page

| Thing | Value | Line |
|---|---|---|
| Line above | "For a grown-up and a child, together. Read this out loud first. Pictures start when the laptop joins." | setup:19 |
| Heading | "What this laptop does" | dom:26 |
| Button that joins | "We have read this. Join and start pictures". It can be pressed as soon as the form is drawn | setup:42 |
| Proof of reading | None. No tick box, no wait, and nothing is saved or sent about it | setup:46-54 |
| Childline's number | Not on this page. The notice names Childline as a page left out | words:27 / 29 |

### 1.2 The notice again later

| Event | Outcome | Line |
|---|---|---|
| An update changes the words | The new words are on My pictures the next time it is loaded. No page opens and nothing pops up | worker:234-236 / 249-251 |
| The same laptop joins again | The set-up page shows it again, then the first picture is tried | setup:18-19, worker:215 / 228 |

## 2. The notice, word for word

L has 8 lines, T has 11. Same function for both pages. words:22-31 / 22-34.

| # | Line | L | T |
|---|---|---|---|
| 1 | "This laptop takes a picture of your Chrome windows once a minute, while it is being used. It does this for homework too." | 23 | 23 |
| 2 | "The pictures show all that is on the page. That means what you type, and what your friends type. The name and address of the page are kept with them." | 24 | 24 |
| 3 | "On Google documents it copies the comments that are showing, so that your grown-ups can read them. It does not copy what you have not sent yet." | none | 25 |
| 4 | "A computer at home reads the words in the pictures. It does not send them to anybody else." | none | 26 |
| 5 | "It never uses the camera. It does not look at you." | 25 | 27 |
| 6 | "Your grown-ups can see the pictures. So can you, all of them." | 26 | 28 |
| 7 | "It leaves out help pages like Childline, bank pages, and pages where you type a password. It does not say which one it was." | 27 | 29 |
| 8 | "It leaves out a search for a help service by name too, like "Childline". It does take pictures of other searches." | 28 | none |
| 9 | "Pictures miss a lot, so please tell a grown-up if something is wrong." | 29 | 30 |
| 10 | How long they are kept (2.1) | 30 | 31 |
| 11 | "It counts the minutes you spend on fun. Homework does not use them up. It does not count or note help pages." | none | 32 |
| 12 | "When your fun time is gone, or it is late, fun pages shut. You are told before. Help pages never shut." | none | 33 |

My pictures adds one more line at the end: "A gap does not mean you did anything wrong." cp:40 / 46.

**Nothing but the number of days ever changes a line.** T shows lines 3, 4, 11 and 12 whether or not:

| | Is it looked at? |
|---|---|
| The parents have set any limits | No |
| The server reads the words in pictures | No. "To look at" says so when it does not (section 9) |
| The laptop runs T but the server is older | No |
| Which child, or what age | No |

### 2.1 The line about days

| Page | Number used | Outcome |
|---|---|---|
| Any | Not known | "The pictures are kept for a while and then go." |
| Any | 1 | "The pictures are kept for 1 day. Then they go." |
| Any | 0, or 2 or more | "The pictures are kept for 7 days. Then they go.", with that number |

| Page | Where the number comes from | Line |
|---|---|---|
| Set-up, first join | Not known | setup:19, state:26 / 21 |
| Set-up, home no longer knows the laptop | The last number home gave this laptop | setup:19 |
| My pictures, no day drawn yet | Not known, though the laptop may have it saved | cp:40 / 46 |
| My pictures, a day from home | Home's, in that answer | cp:40 / 46 |
| My pictures, a day from the laptop (section 5) | The number saved when this page was loaded | day:21, 39 / 22, 40 |

The server takes only whole numbers from 1 to 30 (server household:24-25).

## 3. Opening My pictures

### 3.1 Ways in

| Input | Laptop | Outcome | Line |
|---|---|---|---|
| Sign on the toolbar pressed | Joined, and home knows it | My pictures. If that very page is already open in a tab, that tab and its window come forward. If not, a new tab, or a new window if a tab cannot be made | worker:223-230 / 238-245 |
| Sign pressed | Not joined, or home has said it does not know this laptop | Set-up page, in the same way | worker:224 / 239 |
| Chrome's `onInstalled`, reason `install` | Not joined | The set-up page opens by itself | worker:234-236, 223-230 / 249-251, 238-245 |
| `onInstalled`, reason `install` | Joined | No page opens | worker:235 / 250 |
| `onInstalled`, any other reason | Any | No page opens | worker:235 / 250 |
| "See the pictures" on the set-up page | Joined | My pictures, in the same tab | setup:16 |
| The address of the page | Any | 3.2 | |

### 3.2 The page starts

Read once, when the page loads. A later change to the joining, the token or the number of days is not seen until it is loaded again. day:9-14 / 10-15.

| Input | Outcome | Line |
|---|---|---|
| Not joined | Goes to the set-up page | day:12 / 13 |
| Chrome gives the managed server address within 3,000 ms | That address is used | address:11, 30-34 |
| Chrome answers with no managed address, or with an error (address:11) | The address typed at joining | address:34 |
| Chrome does not answer in 3,000 ms, an address was used before | The last one used | address:30-32 |
| Chrome does not answer in 3,000 ms, none was used before | Page fails to start (3.4) | address:31 |
| No address from any of these | Page fails to start | address:35 |
| The address is not `https` (`http` is allowed only for localhost, 127.0.0.1 and [::1]) | Page fails to start | address:17-24 |
| Joined, but home no longer knows it | The page starts. Home then refuses (section 4) | day:12 / 13 |

### 3.3 What is on the page, from the top

| Part | When | Tree | Line |
|---|---|---|---|
| Heading | "(child)'s pictures" once a day is drawn. Before that "My pictures" | LT | cp:34 / 38 |
| "Your laptop takes a picture each minute while you use it. Your grown-ups can see them. These are the same ones." | Always | LT | cp:35 / 39 |
| Time card | Section 7 | T | cp:40 |
| Problem line, with a button "Try again" | While there is a problem (section 4) | LT | cp:36 / 41 |
| "One moment" | No day and no problem | LT | cp:37 / 42 |
| Day buttons, "To look at" (T), pictures, "What the gaps mean" | A day is held (sections 6 and 9) | LT | cp:38 / 43 |
| "Your limits" | The laptop holds at least one set of limits (7.4) | T | cp:44, cn:163 |
| The notice | Always | LT | cp:39-40 / 45-46 |
| "Want to talk to someone else? Call Childline on **0800 1111**. It is free." and a button "Go to Childline" | Always. The button opens `https://www.childline.org.uk/` in a new tab and tells it nothing of where it came from | LT | cp:41-42 / 47-48 |

### 3.4 When the page itself fails

| Failure | All that is left on the page | Childline's number? | Line |
|---|---|---|---|
| It cannot start | "This page did not work. Please tell a grown-up. It is not your fault. You can call Childline on 0800 1111. (the error)" | Yes | day:51-53 / 52-54 |
| It cannot be drawn | "This page has gone wrong, so do not trust what is not here. It is a fault of ours. Reload it to try again." | No | cp:28-31 / 32-35, words:34 / 37 |

A page that could not be drawn is tried again at the next draw. The error in the first row is shown as it came.

## 4. Asking home for the day

### 4.1 When it asks

| Event | Asks? | Line |
|---|---|---|
| Page loaded | Yes | cp:86 / 93 |
| Every 60,000 ms, page on show | Yes | cp:83 / 90 |
| Every 60,000 ms, page hidden | No | cp:83 / 90 |
| Page comes back on show | Yes, at once | cp:84 / 91 |
| "Day before", "Day after" or "Try again" | Yes, at once | cp:79-80 / 86-87 |
| A newer ask has begun | The older answer or failure is dropped | cp:60, 64 / 67, 71 |

It asks for the day last chosen, or today if none (or if "today" was chosen). It gives up after 20,000 ms (day:16 / 17).

### 4.2 What comes of it

"A day from home" is one home sent. "A day from here" is made from pictures still waiting on this laptop (section 5).

| Home | Day on the page now | Pictures waiting here? | Day shown | Words | Line |
|---|---|---|---|---|---|
| Answers | Any | Any | Home's | Problem cleared | cp:61 / 68 |
| Silent for under 1,500 ms | Any | Any | No change | No change | cp:57 / 64 |
| Silent for 1,500 ms | From home | Any | No change | No change | cp:47 / 53 |
| Silent for 1,500 ms | None, or from here | Yes | From here | "Home is slow to answer. It is not your fault. These are the newest ones still waiting to go home." | cp:46-52, 57 / 52-58, 64 |
| Silent for 1,500 ms | None, or from here | No, or they cannot be read | No change | No change: "One moment" if there was no day | cp:48-49 / 54-55 |
| Refuses this laptop (unauthorised) | From home | Any | No change | "This laptop is not joined up any more. Please tell a grown-up." | cp:66-67 / 73-74 |
| Refuses this laptop | None, or from here | Yes | From here | The same, then "These are the newest ones still waiting to go home." | cp:50, 68 / 56, 75 |
| Refuses this laptop | None, or from here | No | No change | The same, without the last sentence | cp:49, 68 / 55, 75 |
| Any other failure, or 20,000 ms of silence | As the three rows above | | As above | "We cannot get your pictures right now. It is not your fault.", with the same last sentence or none | cp:67 / 74 |

- "Any other failure" is no network, a server fault, too many asks, an answer the page cannot read, and an old or wrong server, all alike.
- **A day chosen that then fails:** if a day from home is up, that old day and its date stay, with the problem line. The chosen day is remembered: "Try again" and the next 60,000 ms ask for it. The day buttons still count from the day on show. cp:47, 59, 79 / 53, 66, 86.
- **After pressing a day button** nothing on the page says it is loading while a day is already up. cp:37 / 42.
- **Once home answers**, the laptop's own day is replaced whole.

### 4.3 What home sends (myDay)

| Question | Answer | Line (server/src) |
|---|---|---|
| Whose day? | The child this laptop's token belongs to. The page cannot name a child | handlers:22-23 / 23-24 |
| Which laptops? | All of that child's, not only this one. One joined now is always there for today. Any other only if it has a picture or gap that day | day-view:22-30 |
| Is it what a parent gets? | Yes, the same function and the same shape | day-view:15-16, contract views:6-14 |
| Is looking noted? | Yes: "opened-day", with laptop and date, at every ask, so about once a minute while on show. Each picture fetched is noted too | handlers:24, 54 / 25, 55 |
| Another child's picture, by its id | "No such picture", the same as one deleted | handlers:46-53 / 47-54 |

## 5. The day from here: pictures not sent yet

day:20-40 / 21-41. Read from the laptop's store each time it is needed.

| Input | Outcome |
|---|---|
| `keptDays` was not known when the page loaded | Nothing to show |
| No picture waiting for this laptop's place | Nothing to show, though gaps may wait |
| Otherwise | The newest 30 waiting minutes, cut to the day asked for |

| Part | Value |
|---|---|
| Today | The laptop's clock, put right by the last known difference from home |
| Time zone | **L:** the household's, if known, else the laptop's. **T:** always the laptop's. day:27 / 28 |
| Days to move between | Only days with one of those 30 minutes, and today |
| Day asked for has none of them | An empty day: "No pictures yet today." or "No pictures on this day." |
| Laptops | One, called "This laptop". Its name does not show, as there is only one |
| Gaps | Up to 500 unsent ones are read. Shown if they end after the oldest of the 30 minutes and began on the day shown |
| "No word" | Never: only home works that out |
| Pictures | Opened from the laptop, not from home, until the page is loaded again. A small one that was never made is opened full size. day:34-46 / 35-47 |
| Its age | Not checked by the page |

## 6. The day, as drawn

Same code for a parent. `3-code.md` 10 has the gaps.

### 6.1 Moving between days

day-draw:62-69 / 63-70.

| Input | Outcome |
|---|---|
| Days offered | Those home lists, today, and the one on show, in order. Days with nothing are passed over. Which days home lists is in `5-code.md` 5.1 |
| None earlier, or none later | That button is off |
| "Day after" leads to today | Asks for "today", so it moves on by itself at midnight |
| Any move | "Show earlier strips" is folded up again. cp:79 / 86 |
| Name of the day | "Today", "Yesterday", or like "Saturday 19 December". No year. times:20-21 |

### 6.2 Strips

| Input | Outcome | Line |
|---|---|---|
| No pictures on any laptop | "No pictures yet today." or "No pictures on this day." Gaps still follow | day-draw:15 / 16 |
| Order | Newest strip first. Inside a strip, oldest picture first | day-draw:17 / 18 |
| More than one laptop | Each has its name above its strips | day-draw:22 / 23 |
| More than 4 strips on one laptop | The newest 4, then "Show 2 earlier strips" (or "Show 1 earlier strip"). Pressed: all, on every laptop, until the day is changed or the page is loaded again | day-draw:9, 19-24 / 9, 20-25, cp:78 / 85 |
| What ends a strip | A gap of 5 minutes or more, or 5 minutes with neither picture nor gap | strips:17, 60-64 |
| Heading of a strip | "10:00 to 10:20" and the number of pictures (windows, not minutes) | day-draw:33 / 34, strips:76 |
| Sites under it | Up to 3, most minutes first, each "(site) 4 min". Then "and 2 more". One minute of pictures is 1 min, by the main window only | day-draw:34-35 / 35-36, strips:77, 84 |
| One site in the strip | Words only. With more, each is a button that slides the strip to where it was used; pressed again, the next place | day-draw:34, 72-81 / 35, 73-82 |
| Main window of a minute | The one in use, else the first pictured | strips:31 |
| Pictures in a row on one address | Grouped under the page's title, or its site if it has no title | strips:79-80, day-draw:41 / 42 |
| More than one window that minute | "2 windows" beside the time. Those left out count too | day-draw:53-55 / 54-56 |
| Times | The household's clock, 24 hours. 5 above is the exception | times:6-12 |

### 6.3 A picture

pictures:5-52.

| Input | Outcome |
|---|---|
| Within 200 px of being on show | Fetched. Not before |
| No small one | The full one is used |
| Home no longer has it | "This picture could not be opened". Not tried again |
| Any other failure, or 20,000 ms | The same words. Tried again at the next draw |
| Kept in memory | The last 16 full and 800 small, and any on the page |

### 6.4 One picture at a time

Opened by pressing a picture or a short grey gap. A gap with its own line cannot be pressed. viewer:12-132.

| Input | Outcome |
|---|---|
| Earlier, Later, arrow keys, the slider, or a swipe over 50 px and more than twice as far across as up or down. At full size, arrow keys and swipes do not | Moves one stop, or to where the slider is. Gaps are stops too. Stays inside one laptop and one day |
| First or last | That button is off |
| A minute with one window | That picture, its title and its address (site and path, never what follows "?") |
| A minute with more | The whole screen, each window where it was, the one in use on top. One left out is a grey "Not pictured". Press one to see it alone |
| Press the picture of one window | Full size. Press again: fits |
| Any window was left out that minute | "1 other window: not pictured.", with the number. viewer:145 |
| Something outside Chrome was in front that minute | The long words for "Outside Chrome", under the picture. viewer:146 |
| A gap | Its short words, its times and length, and its long words. viewer:129-132 |
| Close, Escape or Back | Back to the page, at the same place |
| A new answer from home, same date | Stays on the same stop, or the nearest before it. If that laptop has no stops left, it shuts. viewer:109-110 |
| A day from here arrives, or another date | The open picture does not change |

## 7. T only: the time card

The page asks this laptop's worker, not home, and waits at most 5,000 ms (my-controls:8). It asks at every refresh in 4.1. It does not wait for home, so the card can be there while pictures say "One moment". cp:61, cn:64-68.

### 7.1 Is there a card?

| Input | Outcome | Line |
|---|---|---|
| Not asked yet | No card, no words | cn:146 |
| The last ask failed or took over 5,000 ms | "We cannot show your time right now. It is not your fault." No card and no ask buttons. "Your limits" stays if it was there | cn:66, 145 |
| No limits are in force today (none saved, first ones start tomorrow, or saved ones cannot be read) | No card and no words | cn:147-148, fun:42-43 |
| Otherwise | The card (7.2) | cn:149-153 |

### 7.2 The big number

A day of play runs from 04:00 to 04:00. "Left" is the minutes allowed, with those given and taken, less those used on every laptop that home knows of and those not sent yet from this one. fun:41-66, cards:10-26.

| State, first that fits | Big | Small | Line under it |
|---|---|---|---|
| 0 minutes allowed today after gifts, and not stopped by a parent's order | None | of fun today | "No fun time is allowed today" |
| Fun can be used now | Left | of fun left | "Fun shuts at 20:00", or "Stops at 19:10, by (parent)" if a stop is coming |
| Fun hours are open, no stop is running, nothing left | 0 min | of fun left | "All used" |
| A stop is running | Stopped | until 17:00, by (parent) | "(left) of fun kept" |
| Before fun opens | Left | of fun today | "Fun opens at 08:00" |
| Otherwise | Shut | for fun today | "It shut at 20:00" |

| Detail | Value | Line |
|---|---|---|
| Stop until 04:00 | "until the end of today" | cards:27 |
| Two stops running | The one that ends last is named | fun:55 |
| Opens | The later of "fun opens" and "laptop opens" | fun:47-49 |
| Shuts | The earlier of "fun closes" and "laptop closes", or a later "fun until". Never sooner than the limits say | fun:50-53 |
| "Laptop closes" not after "laptop opens" | Both are ignored | fun:48 |
| Left does not fit before fun shuts, by 60 s or more | One more line: "Only 30 min of it fits". Time stopped by a parent is taken off first | cards:22, fun:59, 64 |
| Always the last line | "Homework at any time." or "Homework from 07:00 until 21:00." (or only one of those), then "It never uses your fun time." | cn:151, say:80-82 |
| How minutes are written | Rounded down. 1 to 59 seconds is "under 1 min". 5,400 seconds is "1 h 30 min" | say:9-16 |
| Between refreshes | The number does not tick. It is drawn again at each refresh or press | cn:60, 147 |

### 7.3 What was asked and what was decided

Under the buttons, if there is anything. cn:178-187, my-time:19.

| Item | Shown while | Words |
|---|---|---|
| Ask for time, no answer | The day of play it was asked | Not sent: "Not sent yet. It goes when this laptop is back in touch with home. You can go and ask." Sent, or refused by home as badly made or as a clash: "Your grown-ups have it. No answer yet? Go and ask them." (link:103-108) |
| Ask for a site, no answer | Under 7 days | The same |
| Ask answered | The day of play it was answered | "(parent) said yes." or "said no.", then their note in quotes |
| More than 5 of these | The last 5 asked | |
| Each parent's order that this laptop holds | Until home stops sending it | Table below, with who and when. Newest first |

| Order | Words (say:38-49) |
|---|---|
| Give | "15 min more fun". For tomorrow, "tomorrow" is added |
| Give back, take off | "5 min given back", "5 min taken off". The same |
| Stop | "Fun stopped until 17:00", or "Fun stops at 12:10 until 13:00". 04:00 is "the end of today" |
| Fun until | "Fun may go on until 21:00" |
| Open a site | "(site) open as fun until 17:00", or homework, could be either, and so on |

### 7.4 "Your limits"

Shown if the laptop holds any limits, even if none start until tomorrow. cards:108-122, say:71-92.

| Line | Words |
|---|---|
| Today | "2 h of fun, between 08:00 and 20:00. Homework at any time." or "No fun time." or "No limits today. Nothing is counted or shut." |
| Tomorrow, same | "Tomorrow, Wednesday 23 December is a holiday, and the same." |
| Tomorrow, different | The day, its kind (a school day, the weekend, a holiday), and its hours in full |
| Free minutes | "20 min a day are free for the buttons "For school" and "Just finding out". After that, ..." with one of two endings |
| Sites on no list | One of three sentences, by the parents' setting |
| Changing tomorrow | "From tomorrow: ..." for each of the last two that differs |

## 8. T only: asking and saying

### 8.1 The two asks

| | Ask for more time | Ask for a site |
|---|---|---|
| Choices | 5, 10, 15 or 30 min. 15 at first | An address, then, if it has a path, one of up to 3: "All of (site)", "Only (site)/(first part)", "Only (site)/(whole path)" |
| Chosen at first | 15 | The narrowest |
| Why | Up to 300 characters. May be empty | The same |
| Button off | Never | No address, not an address, or a help site |
| Line | cn:76-91 | cn:92-111 |

| Address typed | Outcome | Line |
|---|---|---|
| Nothing | No words, button off | typed-site:8 |
| Not an address | "That is not the address of a site. Try something like bbc.co.uk/bitesize". Button off | typed-site:13 |
| On a help site, or as wide as one (org.uk) | "You do not need to ask. That one is always open, and it is not noted." Button off. Not kept | cn:96-101, 47 |
| A YouTube video (`/watch`, or youtu.be) | "One video cannot be chosen by itself yet. This is all of YouTube." | typed-site:16-18 |
| Anything else | Site and path. What follows "?" is never sent | typed-site:19-22, cn:106 |

### 8.2 The button is pressed

The worker saves it first, then sends it when it can. my-time:25-32, worker(enforce):304-308.

| Case | At the laptop | What the child sees |
|---|---|---|
| Saved, home reached or not | Kept, marked not sent | The question shuts. It is listed (7.3) |
| Same id again | Nothing changes | As saved |
| A time ask is already waiting, whatever its size | Refused | "This may not have got through.", and "Try again" |
| The very same site address is already waiting | Refused | The same |
| 5 asks are already waiting | Refused | The same |
| The worker fails in any other way | Refused, or not known | The same |
| No answer from the worker in 5,000 ms | Not known | The same |
| Still waiting for the worker | Not known yet | "Sending". The boxes and the button are locked. sheet:34-38 |

- The worker's own words ("You have asked already. It is waiting for an answer." and "A lot of questions are waiting already.") do not reach this page: only an error from home counts as a refusal, and this one comes from the laptop. sender:29-31, my-controls:10. They do show on the stand-in page (section 11).
- After "This may not have got through." the boxes are locked. "Try again" sends the very same ask, with the same id. Closing and opening the question starts a new one. sheet:34-38, 59.
- "Waiting" ends at 04:00 for time and after 7 days for a site. The child may then ask again. my-time:8-11.

### 8.3 Half-typed words

Kept in this page's own store, so they outlive a shut question, a reload and an update. cn:32-48, 59, 113.

| Input | Outcome |
|---|---|
| Each key pressed in either ask | Both the reason and the address are saved. A help address is saved as empty |
| Asked with success | Cleared, for both kinds of ask |
| The laptop's place is now another child's | Deleted when the page opens. Never shown |
| Saved by a version before 0.3, which did not say whose | Taken as this child's |
| Words typed in "What was this?" | Not kept |

### 8.4 "What was it?"

| Condition, all needed | Line |
|---|---|
| The strip is on **this** laptop | cn:159 |
| The laptop holds limits | cn:159 |
| Home gave the notes for the same day | cn:156-157 |

| Input | Outcome | Line |
|---|---|---|
| "Which part?" | Only if there is more than one: "All of it", then up to 3 longest stretches on one site, each 2 minutes or more | cn:125, session:142-155 |
| "It was" | "For school" or "Just finding out". None chosen at first. "Tell them" is off until one is | cn:126, 129 |
| "What for?" | Only for school. Up to 300 characters, may be empty. If typed and then "Just finding out" is chosen, the words still go | cn:127, 134 |
| Always shown | "Your grown-ups will see this. If they say it was school, they can give you the fun time back. You never lose minutes for saying it." | cn:128 |
| "Tell them" | Saved on the laptop, then sent. It changes no count. It carries the times and no address | my-time:33-38, cn:134 |
| Said twice for one strip | Both are kept | cn:134 |

## 9. T only: what was said, counted and found

Asked of home (myNotes) after the time, for the same day. cn:69-73.

| Input | Outcome |
|---|---|
| No answer in 20,000 ms, a failure, or a server too old | Nothing from this section. No words say so. The pictures are not affected |
| Notes for another day than the one on show | Not shown |

**Under each strip** (told:8-27), all that fit, in this order:

| Item | Words |
|---|---|
| Each thing the child said | "You said: for school, "volcano poster". 16:00 to 16:20, said afterwards." |
| Minutes counted | "Counted: 12 min fun, 3 min free as marked, 5 min homework." or "Nothing was counted." |
| Each parent's answer | "(parent) said school at 18:00, for 16:00 to 16:20.", or own interest, or not sure |
| Minutes moved | "(parent) gave 10 min back." or "took 10 min off." |
| The computer's guess, unless it cannot tell | "Only a guess, from page names: this may be school.", or own interest, or changed part way |

**"To look at"** (look:15-69), above the strips. The same function and words as a parent's.

| Input | Outcome |
|---|---|
| No rows, no messages and no searches | Not shown |
| Rows | Picture, kind, times and reason. Kinds: Flagged, Messages, Marked for school, Not marked, New, Picked by chance |
| The rest | Behind "Show 3 more pages". Once pressed, open until the page is loaded again |
| Rows cut off | "(kind): 3 more, not shown here. They are in the pictures below." |
| No computer reads the pictures | "No computer reads the words in the pictures here. ..." |
| One does | "A computer at home reads the words in the pictures, and it misses some. Chat in games is not listed.", then how many are not read yet or could not be, or "All of these have been read." |
| Messages copied from a document | Under the page's title: who wrote it, or "No name shown"; the words; Comment, Reply, Suggested change or Chat; the time shown and the time of the picture. If so: "There 3 times.", "Later it was not showing.", and "On the family's list: (word)". look:59-68 |
| Messages read from a picture | The line, and "Read from a picture at 18:00, so nobody knows who wrote it." look:63 |
| Pictures of that page not read | "Not read in 2 pictures, so there may be more. Look at them." look:55 |
| A message or row whose picture is still held | A button that opens that minute. Without one, no button. look:42-45 |
| Each search a parent made that day | "(parent) searched for "(words)" at 18:00." |
| The parents' full list of words | Sent to the page and not drawn. Only a word that was found is |

## 10. What the child can do here, and cannot

| Act | L | T |
|---|---|---|
| See every picture home holds of them, from all their laptops | Yes | Yes |
| Delete, hide or answer for a picture | No | No |
| Pause pictures | No | No |
| See when a parent looked | No | Only searches |
| Ask, or say what something was | No | Yes |
| Raise a flag | No | No button. Home has a call for it (contract routes:68) |

## 11. T only: the stand-in page and "My time"

`not-open.html`. With a web address (`http` or `https`) after "#" it stands in for a page that is shut. With anything else, or nothing, it is "My time". our:12-101.

| How a child comes to see "My time" | Line |
|---|---|
| A shut page with another kind of address, such as `data:`, was moved off. The address is passed on, but is not a web address | our:17, deliver:75 |
| By typing the page's own address. No button or sign leads there: the sign opens My pictures | worker:239 |

| Input | Outcome | Line |
|---|---|---|
| Inside a frame | Empty. It does nothing | our:95 |
| The worker answers in 4,000 ms | Its answer is shown | our:22, 29 |
| It does not | The page judges for itself from what is saved, and adds "Leftajar is not answering, so nothing new can open. Homework still works. Please tell a grown-up: turning the laptop off and on may mend it." | our:30-39, 80 |
| The page it stands for is open now | Goes there by itself, at most 2 times in 60,000 ms. After that: "This page should be open now" and a button "Open it" | our:52, 71, 76, 87-92 |
| The same, but the worker is silent and the page is fun | Stays shut: "This page cannot open just now" | our:36-37, 71 |
| Drawing fails | "This page is not open. Homework still works. Please tell a grown-up. (the error)" | our:93 |

What it says, by why it is shut (cover-words:7-15):

| Why | Title | Under it | Can ask for |
|---|---|---|---|
| No fun left | "Today's fun time is used up" | "Homework still works, and never uses fun time." | 15 more minutes |
| Outside fun hours | "Fun is closed now" | "Homework still works." | 15 more minutes |
| A parent's stop | "A grown-up has stopped fun for now" | "Homework still works. If you are not sure why, go and ask." | Nothing |
| Ask first | "This site needs a yes first" | "Nobody has said no. It is not on the list yet." | This site |
| Shut site | "This site is closed" | "If you need it for school, or it looks like a mistake, you can ask." | This site |
| Laptop hours over | "The laptop is closed for the night" | "What you were doing is kept here." | Nothing |
| Our fault | "Leftajar has gone wrong" | "It is not your fault. Homework still works. Please tell a grown-up, and try turning the laptop off and on." | Nothing |
| "My time" | "My time" | | 15 more minutes |

| Other part | Value | Line |
|---|---|---|
| Above the title | The site's name, without "www.". Nothing on "My time" | our:70 |
| Opens again | "It opens at 16:00.", "16:00 tomorrow" or "09:00 on Saturday". Looked for up to 14 days on. None for a shut site or ask first | view:20, words(enforce):23-28, outlook:9 |
| Time left | "Fun left today: 1 hr 30 min. Free time for finding out: 20 min.", rounded **up** | our:73, words(enforce):5-9 |
| No limits today, or limits that cannot be read | "No limits have been set." | our:73, view:16, 23 |
| Buttons | "For school" and "Just finding out", only where one would open the page | our:74, decide:28 |
| Why | "Say why, if you like", up to 300 characters | our:60-63 |
| After asking | "Asked. The answer will pop up here." or the reason it was refused | worker(enforce):266, box:32 |
| What you asked for | The last 5, as in 7.3. "(parent) said yes." or "(parent) said not this time." or "no answer yet" | view:24-25, our:78 |
| What has changed | The last 5 orders | view:26, our:79 |
| Childline | "Childline is always open, and nothing here records it: 0800 1111 or childline.org.uk". Not there if drawing fails | our:64-68, 81, 93 |
| For a grown-up | The last fault noted, if any | our:82 |
| Drawn again | Every 30,000 ms, and 300 ms after an order, answer, limit, ask or claim changes. Not if nothing changed, nor while words are in the box and the cursor is in it | our:53-55, 99-100 |

## 12. Where L and T differ

| Subject | L | T |
|---|---|---|
| Lines in the notice | 8 | 11 |
| Searches that name a help service | A line says they are left out | No line |
| Comments copied, words read, minutes counted, fun shutting | Not mentioned | A line each |
| "Outside Chrome" and "Picture lost", long words | words:13, 15 | Other wording, words:13, 15 |
| Time zone while home is away | The household's, if known | The laptop's |
| Silent days in the day buttons | Listed | Not listed. A day with only a parent's search is |
| Time, asks, limits, notes, stand-in page | None | Sections 7 to 11 |

Two of T's own pages say the same thing differently:

| Subject | My pictures | Stand-in page and "My time" |
|---|---|---|
| Minutes left | Rounded down, "1 h 30 min", "under 1 min" | Rounded up, "1 hr 30 min", "1 min" |
| A no | "said no." | "said not this time." |
| No limits | Nothing is shown | "No limits have been set." |
| Sizes of time ask | 5, 10, 15, 30 | 15 |

## 13. Every number in one place

| Number | What |
|---|---|
| 1,500 ms | Home is called slow |
| 3,000 ms | Wait for Chrome's managed address |
| 4,000 ms | Stand-in page waits for the worker (T) |
| 5,000 ms | My pictures waits for the worker (T) |
| 20,000 ms | Wait for home, for a day, notes or a picture |
| 30,000 ms, 300 ms | Stand-in page redraws (T) |
| 60,000 ms | My pictures refreshes |
| 2 in 60,000 ms | Stand-in page goes back to the real one (T) |
| 30 minutes, 500 gaps | Read from the laptop when home is away |
| 4 strips, 3 sites | Shown before "more" |
| 5 minutes | Ends a strip |
| 200 px; 16 and 800 | Pictures fetched ahead; kept in memory |
| 5 waiting, 5 shown, 30 kept | Asks (T) |
| 7 days | A site ask waits (T) |
| 300 characters; 2,000 | Reasons and "What for?"; an address asked for (T) |
| 5, 10, 15, 30 min | Sizes of a time ask. 15 only on the stand-in page (T) |
| 3 stretches of 2 min or more | Offered in "Which part?" (T) |
| 14 days | How far "It opens at" looks ahead (T) |
| 50 px | Shortest swipe to the next picture |
| 1 to 30 days | How long pictures may be kept |
| 04:00 | A day of play turns (T). A day of pictures turns at midnight |
| 0800 1111 | Childline |

## 14. Short names and fingerprints

- cp `parent/src/child-page.ts`, day-draw `parent/src/day.ts`, words `parent/src/words.ts`, and strips, viewer, pictures, times (the same in both), cn `child-now.ts`, fun, cards, say, told, look, sheet, sender, typed-site, session `sheets/session.ts`: all `parent/src/`.
- day `extension/src/day.ts`, and setup, dom (the same in both), state, address, worker, my-controls: `extension/src/`. manifest: `extension/static/`.
- our `our-page.ts`, view, my-time, cover-words, "words(enforce)", "worker(enforce)", box `page/box.ts`: `extension/src/enforce/`. link, deliver: also there. decide, outlook: `rules/src/`.

First 12 characters of SHA-256:

| File | L | T |
|---|---|---|
| parent/src/child-page.ts | 6b37e20b7ff3 | 83b0a3a9f315 |
| parent/src/words.ts | e462a98f8c6c | 61eebf418d98 |
| parent/src/day.ts | a5d38e3d4e48 | 8b2db8ba02c6 |
| extension/src/day.ts | 974df754ae14 | 1ab0891e20d7 |
| extension/src/setup.ts | ea45da182a97 | the same |
| extension/src/dom.ts | 6aaad40192c7 | the same |
| parent/src/child-now.ts | | 0805b814f142 |
| parent/src/fun.ts | | e09f7aeaa658 |
| parent/src/cards.ts | | 524ab39f5bae |
| extension/src/enforce/our-page.ts | | 9f0dd8bb6138 |
| extension/src/enforce/my-time.ts | | 6fa7fceec2f9 |
