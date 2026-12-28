# When a picture is taken and when not: what the code does

Read on 22 December 2026 from two trees, with no uncommitted change in either.

- **L** is an earlier copy of 0.1. **T** is `leftajar-next/trial/`, version 0.3.0.
- "min:34" is `extension/src/minute.ts` line 34. The other short names: `page`, `worker`, `windows`, `gaps`, `state`, `send`, `shelf`, `db` (shelf-database.ts), `sign` in `extension/src/`; `private`, `address`, `laptop` in `contract/src/`; `srv` is `server/src/minutes.ts`; `day-view` is in `server/src/`.
- Where L and T are not told apart, they do the same. Two line numbers are given then, L first: "min:35 / 30".
- Every row is what the source says. Section 5.2 and 5.3 were also run: 60 addresses and 7 frame addresses through both versions, and all answered as written. So were L's rules for windows behind others (3.2) and missed time (7), with a few cases each. The rest was read, not run. What Chrome itself does is only as the code expects it, and nothing here was tried on a Chromebook.
- In every table, rows are tested from the top and the first that fits wins, unless it says otherwise.

## 1. What starts a minute

| Input | Outcome | L | T |
|---|---|---|---|
| The `minute` alarm fires. Period 1 minute | A minute is tried | worker:232 | worker:247 |
| The laptop has just joined | A minute is tried at once | worker:215 | worker:228 |
| Browser start, install or wake | The timer is checked. No picture by that alone | worker:62, 233 | worker:65, 248 |
| Window focus, page committed, tab turned to, or any message to the worker | L: no minute. T: asks if one is due (1.2) | worker:243-246 | worker:258-265 |
| Every 20,000 ms while the worker is awake | L: nothing. T: asks if one is due (1.2) | none | index:15, worker:263 |

### 1.1 The alarm is checked at every worker start and every minute

| The alarm now | Outcome |
|---|---|
| Exists, period is 1, due no later than now + 65,000 ms and later than now - 120,000 ms | Left alone |
| Anything else | Made again, first due at the later of now + 1,000 ms and last minute + 60,000 ms (now + 1,000 ms if there was none, or if it is in the future) |
| As the row above, and we had run before in this browser session, and it was missing or still in the future | Also noted as "timer lost": the missed time is then not explained (section 7) |

L worker:68-79. T worker:74-85.

### 1.2 T only: is a minute due without the alarm?

"Quiet" is the time since the last try, or since this worker woke if later, by a clock that only goes forwards. T worker:91-102.

| Input | Outcome |
|---|---|
| Last try under 20,000 ms ago | No |
| No minute has ever begun here | No |
| Quiet for 75,000 ms or more (58,000 once the alarm has been found not to come, until it next does) | Yes |
| The laptop's clock is more than 5,000 ms before the last minute's start | Yes |
| The last minute began over 90,000 ms ago by the laptop's clock | Yes |
| Otherwise | No |

### 1.3 May the minute go ahead?

| Input | Outcome | L | T |
|---|---|---|---|
| Not joined | No picture, no gap | worker:84 | worker:107 |
| Another minute is still running, for under 90,000 ms | No picture. L: if it began 30,000 ms ago or more, a note and one more failure in a row. T: neither | worker:86-91 | worker:108 |
| Another minute is still running, for 90,000 ms or more | L: given up, it saves nothing, a new one starts. T: no picture, however long | worker:86, 93, 157 | worker:108 |
| Last minute began under 30,000 ms ago (and not in the future) | No picture, no gap | worker:133 | worker:142 |
| T only: a minute before was cut short and its gap cannot be saved | No picture: the error comes before the camera. One more failure in a row | does not apply: worker:146, gaps:55 | worker:148, 111-113 |
| The server has refused our token, or cannot be reached | Goes ahead. Pictures are kept | state:22, worker:131 | state:16, worker:141 |
| T only: a limit has shut the page, or fun time is gone | Not looked at by the camera (section 3.3) | none | min:27-56 |
| Otherwise | Goes ahead (section 2) | worker:156 | worker:161 |

## 2. Is the laptop in use?

Idle is Chrome's own answer for 120 seconds with no input. min:12.

| Chrome says | A window on show is playing (2.1) | Any tab in any window makes sound | Outcome | L | T |
|---|---|---|---|---|---|
| `locked` | any | any | No picture. Gap `not-in-use` | min:35 | min:30 |
| `active` | any | any | In use | min:43 | min:38 |
| `idle` | yes | any | In use | min:43 | min:38 |
| `idle` | no | yes | In use | min:43 | min:38 |
| `idle` | no | no | No picture. Gap `not-in-use` | min:44 | min:39 |

### 2.1 What counts as playing

Asked in every frame of the page and inside open and closed shadow roots. page:53, 63-64 / 47, 57-58.

| Input | Playing? |
|---|---|
| The page has a floating (picture-in-picture) video, paused or not | Yes |
| A `<video>` that is not paused, not ended, with ready state 3 or 4, and not both muted and looping | Yes |
| As above, but muted and looping | No |
| Any other `<video>`, or a game or animation with no video | No |
| The page could not be looked into | No |

### 2.2 Is something outside Chrome in front?

| Input | `otherAppInFront` |
|---|---|
| One of the open windows (3.1) has focus | false |
| None has, or there are none | true. Pictures of windows on show are still taken |

L min:45. T min:40.

## 3. Which windows are pictured

### 3.1 Is the window open at all?

Kinds asked for: normal, popup, app, panel, devtools. min:148-157 / 136-147.

| Input | Outcome |
|---|---|
| Minimised | Left out, and not listed |
| No active tab, no id, no position, or no width or height | Left out, and not listed |
| Its page says `visibilityState` is `hidden` | Left out, and not listed (min:40 / 35) |
| Its page could not be looked into | Taken as not hidden (page:33 / 28). Goes on to 3.2, then is listed as not pictured |
| Otherwise | Goes on to 3.2 |

### 3.2 Is it on show, and in what order?

Order from the front: always-on-top windows, then the window with focus, then last used first (the newest 50 are remembered, worker:221 / 236), then those never used. windows:32-41, the same file in both.

| Input | Outcome |
|---|---|
| No part of it is on any display | Left out, and not listed |
| 1% or less of the part that is on a display shows from behind the windows in front of it | Left out, and not listed |
| More than 1% shows | On show |
| Chrome will not name the displays within 1,500 ms | Every window is taken to be on a screen (min:158-161 / 148-150) |

Only the first 8 displays are used. A window is measured by its outer rectangle.

| Place in the order | Outcome |
|---|---|
| 1 to 40 | Tried in turn. Pictures stop at 8 (4.1) |
| 41 and on | Not tried, and not listed (min:51 / 45) |
| Split window | One try, of the half Chrome gives as the active tab. The other half is always added to the list as not pictured (min:58 / 50) |

### 3.3 Things that do not change the answer

- **The site, its kind and the child's button.** Homework, fun and unlisted sites are treated alike. The camera asks only what is in sections 4 and 5.
- **T's cover.** A page shut while it is open stays at its own address with a box drawn over it (T `enforce/page/curtain.ts`:9-67), so it is pictured with the box. A page that Chrome sends to `not-open.html` (T `enforce/network.ts`:48) is one of our own pages, so it is not pictured (5.2, first row).

## 4. One window, step by step

L min:82-124. T min:70-107.

| Step | Input | Outcome |
|---|---|---|
| 4.1 | 8 pictures already taken this minute | Listed as not pictured |
| 4.2 | More than 40,000 ms since the minute began | Listed as not pictured |
| 4.3 | First look (section 5) says `no` | Listed as not pictured |
| 4.4 | First look says `not-yet`, and nothing has waited this minute | Wait 3,000 ms, look again. If it is still not `yes`: listed as not pictured |
| 4.5 | First look says `not-yet`, and one window has already waited this minute | Listed as not pictured |
| 4.6 | `yes` | Take the picture (4a), then look again (4b) |

### 4a. Taking it

| Input | Outcome | L | T |
|---|---|---|---|
| Any | JPEG at quality 60. Tries start at least 550 ms apart | min:9, 96, 133 | min:9, 82, 121 |
| Over 4,000,000 characters of base64 | Once more, at quality 30 | min:96-99 | min:82-85 |
| Still over 4,000,000 | A failure, "too big" | min:95, 114 | min:81, 91 |
| Chrome says too many a second | Wait 1,100 ms, one more try, then a failure | min:140-143 | min:128-131 |
| No answer in 5,000 ms, an empty answer, or any other error | A failure. No other try | min:97, 135-137 | min:83, 123-125 |

### 4b. The look after

| Input | L | T |
|---|---|---|
| The second look is not `yes` | Thrown away. Listed as not pictured. Not a failure (min:104) | The same (min:90) |
| Over 60,000 ms since the minute began (the laptop slept) | Thrown away. Not a failure (min:79, 104) | Not checked |
| The tab's address or the tab itself changed | First time this minute: wait 1,000 ms and do all of section 4 again (min:105-110). Second time: a failure (min:111-117) | Thrown away. Not a failure, no other try (min:90) |
| Another tab was turned to in this window and back | As the row above (min:85, 105) | Not checked |
| Only the title changed | Kept, with the later title (min:123) | The same (min:106) |
| The picture failed (4a), and the page is the same and still `yes` | One failure, and a note without the address (min:114-117) | The same (min:91-94) |
| This minute's pictures and small copies now pass 16,000,000 characters together | Thrown away, listed as not pictured, not a failure. So is every later one that minute (min:120-121) | The same (min:97-98) |
| Otherwise | Kept (min:122-123) | Kept (min:99-106) |

The small copy is up to 320 pixels wide and 60,000 characters. If it cannot be made, the picture is kept without one (`shrink.ts`:4-18).

## 5. May this page be pictured?

The camera and the sign by the address bar ask the same code. page:23-47 / 18-41.

| Input | Answer | L page | T page |
|---|---|---|---|
| The tab has no id | `no` | 26 | 21 |
| Chrome does not list its frames, or cannot look inside it, within 4,000 ms | `no` | 29-30, 38 | 24-25, 33 |
| Any one frame gives no answer | `no` | 39 | 34 |
| A password box is on show in any frame (5.1) | `no` | 39 | 34 |
| The tab is on its way to an address that may not be pictured (5.2) | `no` | 40 | 35 |
| The page, where it is going, or any frame is on our own server | L: `no`. T: not checked | 41 | none |
| Its address may not be pictured, or a frame is a help site (5.2, 5.3) | `no` | 42-43 | 36-37 |
| Still loading | `not-yet` | 45-46 | 39-40 |
| The page's own address is not the tab's | `not-yet` | 45-46 | 39-40 |
| The tab is on its way to another address that is allowed | `not-yet` | 45-46 | 39-40 |
| The tab showed a new page under 1,000 ms ago | `not-yet` | 12, 44-46 | 12, 38-40 |
| Otherwise | `yes` | 46 | 40 |

The reason for a `no` is not kept or sent.

### 5.1 What counts as a password box

It must be an `<input>` that is visible and takes up room. Shadow roots are searched. page:56-62 / 50-56.

| Input box | Password box? |
|---|---|
| Type `password` | Yes |
| `autocomplete` holds `password` or `one-time-code` | Yes |
| Type `text`, and its name or id holds passwd, password or passcode, in either case | Yes |
| Any of these, but hidden or with no size | No |
| Anything else | No |

### 5.2 The address

L private:82-97. T private:38-49. "Yes" means this table does not stop the picture.

| Address | L | T |
|---|---|---|
| `about:` `chrome:` `chrome-extension:` `chrome-untrusted:` `devtools:` `file:` | No | No |
| `data:` `view-source:` or anything that is not `http`, `https` or a `blob:` of one | No | No |
| A help site or any part of one: 18 domains, the same in both (private:7-12) | No | No |
| A money site or any part of one | No, 35 domains (14-20) | No, 26 domains (14-19) |
| A sign-in site: 12 hosts, the same in both | No (21-24) | No (20-23) |
| A whole part of the path is login, log-in, signin, sign-in, signup, sign-up, register, password, passwords, reset-password or forgot-password | No (26) | No (25) |
| The same with "_" for "-", or with an ending such as `.php`; or logon, log-on, sign-on, wp-login or forgotten-password | No (26) | Yes |
| One of those after "#/" or "#!/" | No (87, 89) | Yes |
| The first part of the host is login, log-in, logon, log-on, signin, sign-in, signon, sign-on, sso, auth, idp, account or accounts, and two or more parts follow | No (28) | Yes |
| A search that names a help service (5.3) | No (45-49) | Yes |
| `google.com/url` or `google.co.uk/url` that leads to a help site, up to 4 steps | Yes | No (28, address:31-42) |
| A copy of a page that may not be pictured, inside Google Translate, web.archive.org, AMP or Google's `/amp/`, up to 3 deep | No (52-70, 84) | Yes |
| Any other `http` or `https` page | Yes | Yes |

In L, the help, money, sign-in, path, host and search rows are asked of the copied page as well as the outer one. "Money site", L but not T: barclaycard.co.uk, capitalone.co.uk, coventrybuildingsociety.co.uk, danskebank.co.uk, hyperjar.com, mbna.co.uk, tescobank.com, ulsterbank.co.uk, ybs.co.uk.

| Address of a frame inside the page | L | T |
|---|---|---|
| A help site | Stops the picture (84) | Stops the picture (42) |
| A copy of a help site, as above | Stops it (72) | Does not |
| `google.com/url` leading to a help site | Does not | Stops it (28) |
| A bank, a sign-in site, a `/login` path or a search for help | Does not | Does not |

### 5.3 L only: a search that names a help service

Both the place and the words must fit. L private:34-49.

| Where | What is looked at |
|---|---|
| Google `/search`; Bing search, images, videos, news; any DuckDuckGo page; YouTube `/results` and `/search`; Ecosia; Brave; Yahoo search | The words searched for, and the page's title |
| Any other page, a YouTube video included | Nothing. It is pictured |

| Words | Left out? |
|---|---|
| Childline with common slips and spaces, child or children's helpline, NSPCC, Samaritans, Kooth, CEOP, Young Minds, Winston's Wish, Nacoa, Kidscape, Give us a shout, 0800 1111, 116 123, 85258 | Yes |
| Any other, such as "refuge", "papyrus" or "i am sad" | No. It is pictured |

## 6. What the minute becomes

First row that fits. L min:60-64. T min:52-55.

| Pictures kept | L slept (over 60,000 ms) | Failures | Other app in front | L | T |
|---|---|---|---|---|---|
| 1 to 8 | any | any | any | A minute, with every tried window listed | The same |
| 0 | yes | any | any | Nothing yet. The next minute explains this one (worker:171-175) | Not checked |
| 0 | no | 1 or more | any | Gap `failed` | Gap `failed` |
| 0 | no | 0 | yes | Gap `other-app` | Gap `other-app` |
| 0 | no | 0 | no | Gap `not-pictured` | Gap `not-pictured` |

A window listed as not pictured carries its window id, position, size and whether it was in front. Nothing else, whatever the cause (laptop:71-74 / 64-67).

| Error outside one window's picture | L | T |
|---|---|---|
| Something threw while looking for windows | Gap `failed` (worker:164-169) | Gap `failed` (worker:175-179) |
| The laptop could not save the minute, and the error says "quota" | Gap `no-room` | Gap `no-room` (worker:170-173) |
| The laptop could not save the minute, any other error | Gap `failed` | Gap `no-room` |

The list can hold up to 80 entries (40 windows and 40 other halves). The contract takes 1 to 50 (laptop:81 / 74). A minute over that is dropped when it is sent and becomes a `failed` gap (send:72-76 / 80-84).

### 6.1 Failures in a row

At 10 the parent page is told pictures are failing and the sign turns to "!" (send:13-14, sign:17-19 / send:14, sign:16-18).

| This minute | L | T |
|---|---|---|
| The front window failed, though another worked | +1 (min:60) | Back to 0 (min:52) |
| At least one kept, and the front one did not fail | Back to 0 | Back to 0 |
| None kept, 1 or more failed | +1 | +1 |
| None kept, none failed | No change | No change |
| Something threw | +1 (worker:167, 178) | +1 (worker:178) |
| The minute could not be saved | +1 | Back to 0, and +1 if the gap could not be saved either (worker:162, 170-180, 113) |
| Laptop settings could not be saved to disk | Told as failing at once, whatever the count (send:14) | Not checked |

## 7. Minutes that never happened

Made when the next minute begins, only within one run of the browser. After a browser restart nothing is said, and the server shows `no-word`. More than one row can apply: the first is asked by itself, and the rest in order.

| Input | L (worker:137-150, gaps:13-35) | T (worker:144-155, 185-194) |
|---|---|---|
| The minute before was cut short | `failed` for its 60,000 ms, +1 failure in a row; or, if the laptop slept during it, that time is explained by the sleep row | `failed` for its 60,000 ms, unless its pictures had been saved |
| "Timer lost" (1.1) | Nothing said | Nothing said |
| No event of any kind for over 90,000 ms | `not-in-use` for that stretch | As the last row |
| Up to 45,000 ms missing after the last minute's end, and no sleep | Nothing said | As the last row |
| Over 45,000 ms missing, with signs of life | `failed` | As the last row |
| T: the last minute began over 90,000 ms ago | Does not apply | `not-in-use` from its end to now. At once if both clocks agree within 30,000 ms, else after the server has next told the time, and only if over 30,000 ms is left |

A gap grows, rather than a new one starting, if the reason is the same, it follows within 45,000 ms (T 30,000 ms) and the whole stays under 6 hours. L gaps:39-48. T worker:197-205. A minute with a picture ends it.

## 8. Taken, then lost or left out

### 8.1 On the laptop

| Input | L | T |
|---|---|---|
| Over 3,000 pictures or 300,000,000 characters waiting | Oldest dropped, gap `no-room` (shelf:32, 44-52; db:71-79) | The same (shelf:45, 67-75; db:63-71) |
| Waiting too long | Over 7 days, or over the household's days if fewer, before or after now. Checked every minute, home or away (shelf:42, worker:118-122) | Over 7 days, only after the server has told the time (shelf:54, send:53, db:84-85) |
| This version cannot read it, or the server answers `bad-request` | Dropped, gap `failed` (send:72-84) | The same (send:80-92) |
| Offline, refused or "too many" | Kept (send:86-87) | Kept (send:94-95) |
| The laptop joins again for another child | What waits is deleted (worker:212) | The same (worker:218) |
| It joins again as a new laptop for the same child | Moved to the new place (worker:211) | Deleted (worker:218) |

### 8.2 On the server

First row that fits. L srv:18-45. T srv:18-45.

| Input | L | T |
|---|---|---|
| Body over 17,000,000 bytes | `bad-request` (`family.ts`:75, 97) | The same (`family.ts`:117) |
| Dated over 600,000 ms ahead of the server | `conflict`. The laptop keeps it for later (srv:20) | Accepted, dated when it came (srv:20-21) |
| Older than the days kept (1 to 30, `household.ts`:25; the example says 7) | Accepted, but not kept (srv:21) | The same (srv:22) |
| Same minute id from the same laptop | Accepted, but not kept again (srv:21) | The same (srv:22) |
| A window's page fails 5.2 by its address | Its picture is dropped. Listed as not pictured (srv:24-25) | The same, by T's table (srv:24) |
| A window's page fails 5.3 by its title, or is on our own server | The same (srv:24) | Kept |
| No picture left after that | Gap `not-pictured` for 60,000 ms (srv:27) | The same (srv:26) |
| A picture does not start as a JPEG | `bad-request` (srv:28) | The same (srv:27) |
| Minutes received from this laptop in the last 24 hours | At 2,880: `too-many` (srv:7, 30) | At 4,500: `too-many` (srv:7, 29) |
| A picture id was used before | `bad-request` (srv:75) | The same (srv:74) |
| Otherwise | Kept | Kept |

The server never sees frames, password boxes or words after "?" or "#", so it cannot check those again. Pictures are deleted at the first hourly clean-up after their days are up, and are not shown in between (`clean-up.ts`:12-18, `family-main.ts`:21-23, `handlers.ts`:47-49).

### 8.3 Silence, as the day is shown

| Input | Shown | Where |
|---|---|---|
| 45,000 ms or more with no minute and no gap, since the laptop joined | `no-word` | day-view:55-69 |
| The same, up to now | `no-word` only from 150,000 ms | day-view:11, 68 |
| Shorter | Nothing | day-view:62 |

It fills in if the laptop catches up.

## 9. The sign on the laptop

Drawn when a tab is turned to, or its address or loading state changes (worker:246-247 / 261-262). It is not sent.

| Answer from section 5 | Sign on that tab |
|---|---|
| `no` | Off: "No pictures of this page." |
| `yes` or `not-yet` | On |
| The tab has gone, or an error | Not changed |

sign:24-33 / 23-32. The sign does not follow use, focus, the limit of 8, or a password box that appears later with no change of address or loading state.

## 10. Every number in one place

| What | L | T |
|---|---|---|
| Between minutes | 60,000 ms | 60,000 ms |
| Two minutes at least this far apart | 30,000 ms | 30,000 ms |
| A stuck minute is given up | 90,000 ms | never |
| Idle after | 120 s | 120 s |
| Pictures in a minute | 8 | 8 |
| Windows tried | 40 | 40 |
| No new picture starts after | 40,000 ms | 40,000 ms |
| Between pictures | 550 ms | 550 ms |
| Chrome must answer: picture, look inside, displays | 5,000, 4,000, 1,500 ms | the same |
| Wait for a page not ready, once a minute | 3,000 ms | 3,000 ms |
| Wait after a page changed, once a minute | 1,000 ms | no second try |
| Page must have been up for | 1,000 ms | 1,000 ms |
| JPEG quality, first and second | 60, 30 | 60, 30 |
| Biggest picture, minute, small copy (characters) | 4,000,000, 16,000,000, 60,000 | the same |
| Must show more than | 1% | 1% |
| Failures in a row before anybody is told | 10 | 10 |
| Waiting on the laptop | 3,000 pictures, 300,000,000 characters, 7 days | the same |

## 11. Where L and T differ, in short

T does not have everything L has now, and has some things L does not.
| Only in L | Only in T |
|---|---|
| Leaves out searches for help, our own server's pages, copies of private pages, more sign-in addresses, 9 more money sites | Follows `google.com/url` to a help site |
| Second try when the page changed; notices a tab that came and went | Takes a minute without the alarm, so it goes on after the clock is put back |
| Gives up a stuck minute; throws away a picture taken after sleep | Copies the comments on Google documents beside the picture. A failure there does not cost the picture (min:101-105) |
| Counts a failure of the front window; says `failed`, not `not-in-use`, when it was awake | Takes a minute dated ahead at once |
