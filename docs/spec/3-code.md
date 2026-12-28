# What a gap is called: what the code does

Read from the code on 22 December 2026. No opinions here: only inputs, values and outcomes.

- **A** is `leftajar/` (0.1). **B** is `leftajar-next/trial/` (0.2 and 0.3 joined). Both are still being changed, so check a line before relying on it. File fingerprints are in section 12.
- `A:worker.ts:146` is line 146 of that file. The folders are in section 12.
- All claims are read from the source. Those that were also run say so in section 11.
- In every table with numbered rows, **the first row that fits wins**.
- Times: s = seconds. The code holds them in milliseconds, so 45 s is 45,000.

## 1. The six names

A gap is a stretch of time with no picture. It carries `from`, `to`, a random `id` and one reason. Nothing else is sent (`A:laptop.ts:121`, `B:laptop.ts:114`).

| Reason in the code | Short words | Long words, A | Long words, B | Who can say it |
|---|---|---|---|---|
| `not-in-use` | Not in use | The laptop was shut, locked or left alone. | same | laptop |
| `not-pictured` | Not pictured | Some pages are never pictured, such as new tabs, sign-in pages, banks and help sites. Nobody is told which it was. | same | laptop, server, page |
| `other-app` | Outside Chrome | Something outside Chrome was in front: an Android app, Files, Settings, or the laptop's own view of all open windows. We cannot picture those. | Something outside Chrome was in use, such as an Android app. We cannot picture those. | laptop |
| `failed` | Did not work | The picture did not work. That is a fault of ours. | same | laptop |
| `no-room` | Picture lost | This picture waited too long to be sent, or the laptop had no room left to keep it. | The laptop was out of touch for so long that it ran out of room to keep this. | laptop |
| `no-word` | No word | The laptop was off, away from the internet, or not running Leftajar. Pictures may still arrive. | same | server only |

Words: `A:words.ts:9-19`, `B:words.ts:9-19`. Reasons: `A:laptop.ts:106-116` and `124`, `B:laptop.ts:99-109` and `117`. The parent and the child get the same words from the same function.

| Reason given | Outcome |
|---|---|
| One of the first five, from a laptop | Taken |
| `no-word` or anything else, from a laptop | `bad-request`: the laptop drops that gap (section 7) |
| A seventh reason, in a reply to a page | The reply is refused before it is drawn (`A:client.ts:23`). If it got further, `gapWords` throws (`A:words.ts:17`) |

## 2. Common situations, end to end

Worked out from the tables below. "No word" appears only at the lengths in section 9.

| What happened | A | B |
|---|---|---|
| Lid shut for two hours, Chrome still running after | Not in use | Not in use. If the worker was stopped meanwhile, or its steady clock did not count the sleep, only after the next heartbeat is answered |
| Screen locked, Chrome running | Not in use | Not in use |
| Nobody touching it for 120 s, no sound, no moving video | Not in use | Not in use |
| Nobody touching it, a video moving on show or any tab with sound | Picture as usual | same |
| Laptop shut down, or Chrome closed, then started | No word | No word |
| Extension restarted by an update | No word, if the hole is long enough | same |
| Away from the internet | No word until it catches up, then the true names | same |
| Childline, a bank, a sign-in page, a new tab or a Chrome page alone on the screen | Not pictured | Not pictured |
| Childline in one window and homework in another, both on show | A picture of the homework, and "1 other window: not pictured." | same |
| An Android app, Files or Settings in front, no Chrome window pictured | Outside Chrome | Outside Chrome |
| The same, with a Chrome window behind it that was pictured | A picture, plus the long "Outside Chrome" words | same |
| No Chrome window open, or all of them minimised, laptop active | Outside Chrome | Outside Chrome |
| Chrome refuses or fails to take every picture | Did not work | Did not work |
| The page or tab changed during the picture | Tried once more after 1 s. A second change is "Did not work" | Not pictured (or Outside Chrome) |
| Lid shut halfway through a picture | Not in use, from that minute's start, if the sleep is seen. A picture taken before the lid shut is kept, unless the next minute has taken over | A capture that ends late can still be kept. If the worker was stopped: that minute "Did not work", the rest "Not in use" |
| One minute ran on so long that the next was skipped | Did not work | Not in use |
| The disk is full when a picture is saved | Picture lost | Picture lost |
| Saving fails for another reason | Did not work | Picture lost |
| Waited over 7 days on the laptop | Picture lost | Picture lost, once home has answered |
| Laptop's clock put forward 3 h while in use | Not in use, from the last minute, cut by the server to 10 minutes from now | No gap, once home has answered |

## 3. Does a minute start at all?

A minute starts from an alarm every 1 minute, and once on joining.

### A (`A:worker.ts:81-100`, `133`)

| | Condition | Outcome | Gap |
|---|---|---|---|
| 1 | Not joined | Nothing | None |
| 2 | A minute is under way, begun under 30 s ago | Skipped, no note | None |
| 3 | A minute is under way, begun 30 s to under 90 s ago | Skipped, a note, failures in a row +1 | None now. Section 4 names it later |
| 4 | A minute is under way, begun 90 s ago or more | The old one is given up and may save nothing more. A new one starts | See section 4, row 3 or 4 |
| 5 | The last minute began 0 to under 30 s ago | Nothing | None |
| 6 | Anything else, including a last minute that seems to be in the future | A minute starts | |

### B (`B:worker.ts:91-115`, `142`)

| | Condition | Outcome | Gap |
|---|---|---|---|
| 1 | Not joined | Nothing | None |
| 2 | A minute is under way, however old | Skipped, no note, no failure counted | None now |
| 3 | The last minute began 0 to under 30 s ago | Nothing | None |
| 4 | Anything else | A minute starts | |

B also starts one without the alarm. A 20 s pulse (`B:index.ts:15`), a window, tab or page change, or a message asks each time. It starts if there was a minute before, at least 20 s have passed since the last run, **and** any one of these: 75 s of quiet by the steady clock (58 s if already going without the alarm); the clock is more than 5 s before the last minute; the last minute is more than 90 s ago (`B:worker.ts:92-98`).

## 4. Time missed between two minutes

Taken when the next minute starts. "Last" is when the last minute began. "Now" is when this one begins.

### Signs of life, A only (`A:gaps.ts:14-18`, `A:worker.ts:46-48`)

| Input | Value | Outcome |
|---|---|---|
| Time since the last sign | 90 s or less | Awake |
| | Over 90 s | Asleep from the last sign to now. The last 20 sleeps are kept, until the next minute begins |
| | No earlier sign in this browser run | Nothing noted |

These are signs: the alarm, start-up, install, an update arriving, idle or locked beginning, a click on the button, a window coming forward, another tab chosen, a tab's address or loading state changing. These are not: typing, scrolling, a tab closing.

### Was the timer lost? (`A:worker.ts:68-79`, `B:worker.ts:74-85`)

| | Alarm | A minute has run in this browser run | Outcome |
|---|---|---|---|
| 1 | Every 1 minute, due no more than 65 s ahead and less than 120 s late | either | Fine |
| 2 | Missing, or due in the future but failing row 1 | yes | **Timer lost**, and set again |
| 3 | Overdue but failing row 1 | either | Set again. Not lost |
| 4 | Missing or failing row 1 | no | Set again. Not lost |

### A: naming it (`A:worker.ts:131-150`)

| | Known of the last minute | Timer lost | Outcome |
|---|---|---|---|
| 1 | Nothing: Chrome or the extension restarted, or it joined a new place | either | No gap. The server shows No word |
| 2 | It ended | yes | No gap. No word |
| 3 | It never ended, and a sleep covers the moment 60 s after it began | no | Everything from its **start** to now goes to the next table |
| | | yes | No gap. No word |
| 4 | It never ended, and no such sleep | either | That minute: **Did not work**, failures in a row +1. With the timer not lost, the rest goes to the next table |
| 5 | It ended | no | From 60 s after it began to now goes to the next table |

A: sharing out the missed time (`explain`, `A:gaps.ts:21-35`):

| Part of the missed time | 45 s or less | Over 45 s |
|---|---|---|
| Awake, before a sleep | Joined to that sleep: Not in use | Did not work |
| Asleep | Not in use, if the piece it ends up in is over 45 s. If not, no gap | Not in use |
| Awake, after the last sleep | Joined to the piece before it | Did not work |
| Awake throughout | No gap | Did not work |

### B: naming it (`B:worker.ts:145-154`, `185-194`)

The two parts are separate. Both can happen.

| Part 1: the last minute | Outcome |
|---|---|
| Never ended, and a minute has run in this browser run | That minute: **Did not work**. Failures in a row do not change |
| Never ended, but its picture is found on the shelf when the worker starts (`B:worker.ts:67-68`) | No gap |
| Never ended, browser or extension restarted | No gap. No word |
| Ended | No gap |

| | Part 2: from 60 s after last, to now | Outcome |
|---|---|---|
| 1 | First minute of this browser run | No gap. No word |
| 2 | Timer lost | No gap. No word |
| 3 | Now is 90 s or less after last | No gap |
| 4 | Same worker still running, and its two clocks differ by under 30 s | **Not in use**, at once |
| 5 | Worker restarted, or the clocks differ by 30 s or more | Kept as "unsure", up to 200 of them, until a heartbeat is answered |

| Unsure time, once home has said the time | Outcome |
|---|---|
| Over 30 s long after the clock is corrected | Not in use |
| 30 s or less | No gap: the clock had jumped |
| Home does not answer | Goes on waiting. The server shows No word |

B never calls time between minutes "Did not work", except the one unfinished minute.

## 5. This minute has no picture

### The minute as a whole (`A:minute.ts:32-65`, `B:minute.ts:27-56`)

| | Condition | A | B |
|---|---|---|---|
| 1 | Chrome says locked, even with sound playing | Not in use | Not in use |
| 2 | Not active for 120 s, no moving video in a window on show, no tab anywhere with sound | Not in use | Not in use |
| 3 | One picture or more | **A minute, not a gap** | same |
| 4 | None, and over 60 s since it began | No gap now. The next minute names it, from this one's start (`A:worker.ts:171-175`) | No such row |
| 5 | None, and one window or more failed | Did not work | Did not work |
| 6 | None, and no open Chrome window has the focus | Outside Chrome | Outside Chrome |
| 7 | None | Not pictured | Not pictured |

- Row 5 beats 6 and 7: one failure beside three left-out pages is "Did not work".
- "Open" leaves out minimised windows and those with no size (`A:minute.ts:153`). A window that is covered or on another desk still counts for row 6.
- "Moving video" means playing, not ended, enough loaded, and not both silent and looping. Picture-in-picture counts too (`A:page.ts:53`, `64`).

If the work throws instead:

| What threw | A | Failures in a row | B | Failures in a row |
|---|---|---|---|---|
| Taking the picture | Did not work. Picture lost if the error says "quota" | +1 | Did not work | +1 |
| Saving it, error says "quota" | Picture lost | +1 | Picture lost | Not changed by the save. Already back to 0 |
| Saving it, any other error | Did not work | +1 | Picture lost | same |

`A:worker.ts:164-169`, `B:worker.ts:161-179`.

### Each window on show: failed, or quietly left out?

Only "failed" leads to "Did not work". "Left out" leaves no trace of why (`A:minute.ts:82-124`, `B:minute.ts:70-107`).

| | Condition | A | B |
|---|---|---|---|
| 1 | 41st window or later | Not listed at all | same |
| 2 | 8 pictures already taken | Left out | Left out |
| 3 | Over 40 s since the minute began | Left out | Left out |
| 4 | The page may not be pictured (next table) | Left out | Left out |
| 5 | Not ready yet: wait 3 s, once a minute, and still not ready | Left out | Left out |
| 6 | After the attempt, the page may no longer be pictured, is not ready, or its window has gone | Left out | Left out |
| 7 | Over 60 s since the minute began | Left out | No such row |
| 8 | A different page or tab after the attempt | First time in the minute: wait 1 s and start again. Second time: **failed**. A also counts a tab that came and went between | Left out |
| 9 | Chrome gave an error, an empty picture, or no answer in 5 s | **Failed** | **Failed** |
| 10 | Over 4,000,000 characters at quality 60 and again at 30 | **Failed** | **Failed** |
| 11 | This minute's pictures now pass 16,000,000 characters | Left out | Left out |
| 12 | No small copy could be made | Pictured, without one | same |

- "Too many a second" from Chrome is tried once more after 1.1 s. After that, row 9 (`A:minute.ts:140-144`).
- The unseen half of a split window is always listed as left out (`A:minute.ts:58`).
- Never listed: a page that says it is hidden, a minimised window, or one with 1% or less of it showing (`A:minute.ts:40`, `A:windows.ts:39`).

### May the page be pictured? (`A:page.ts:23-48`, `B:page.ts:18-42`)

| | Condition | A | B |
|---|---|---|---|
| 1 | The tab has no id | No | No |
| 2 | Its frames cannot be read, or take over 4 s | No | No |
| 3 | Any frame gives no answer, or shows a password box | No | No |
| 4 | It is on its way to an address that may not be pictured | No | No |
| 5 | The page, a frame or where it is going is our own server | No | Not checked |
| 6 | Not http or https: new tab, Chrome page, our own pages, local file, `data:` | No | No |
| 7 | One of 18 help sites, or one of its subdomains, as the page or in any frame | No | No |
| 8 | A bank or money site: 35 in A, 26 in B | No | No |
| 9 | One of 12 sign-in sites, as the page and not as a frame | No | No |
| 10 | A path such as `/login`, `/sign-up`, `/register`, `/password` | No. Also `/wp-login`, `/logon`, `/signon`, `/login.php`, and after `#/` | No, for the shorter list |
| 11 | A host that begins `login.`, `auth.`, `sso.`, `idp.`, `account.` and the like | No | Not checked, unless in row 9 |
| 12 | A search for a help service by name, in the address or the title | No, on 7 search engines | Not checked |
| 13 | A copy of a page in rows 7 to 12 on Google Translate, the Internet Archive or a fast phone copy | No, up to 4 layers | Not checked |
| 14 | A Google link that leads to a help site | Not checked | No, up to 4 steps |
| 15 | Still loading, its address does not match yet, or it changed under 1 s ago | Not yet | Not yet |
| 16 | Anything else | Yes | Yes |

Lists: `A:private.ts:7-97`, `B:private.ts:7-49`, `B:address.ts:31-42`. **Every "No" and every "Not yet" comes out as the one name, `not-pictured`.** In A, row 12 looks at the page's title only on a search page.

## 6. Making one gap out of many minutes

A minute with no picture runs from its start to 60 s later (`A:worker.ts:176`, `B:worker.ts:180`). It joins the last gap if **all** of these hold. If not, a new gap is made.

| Test | A (`A:gaps.ts:39-48`) | B (`B:worker.ts:197-205`) |
|---|---|---|
| Same reason | yes | yes |
| It starts this close to where the last one ended, before or after | under 45 s | under 30 s |
| The joined gap would be this long | under 6 h | under 6 h |
| No picture since | yes | yes |

- The 6 h limit only stops joining. One sleep of 10 h is one gap of 10 h.
- A gap that would end at or before its start is not made.

| The gap cannot be put on the shelf | A | B |
|---|---|---|
| Error | Kept in Chrome's small storage, up to 200, and tried again each minute with its true reason. A gives up on each try after 5 s | The minute ends as "A minute failed", failures in a row +1. If it was this minute's own gap, the next minute calls it "Did not work". If it was for time before this minute, no minute is taken, and the next one tries again. "Unsure" time stays unsure |

## 7. Pictures that were taken and then lost

The minute is swapped for a gap of exactly 60 s, in one step (`A:shelf-database.ts:65-69`, `B:shelf-database.ts:56-61`).

| Cause | A | B |
|---|---|---|
| Over 3,000 pictures waiting | The oldest: Picture lost | same |
| Over 300,000,000 characters waiting | The oldest: Picture lost | same |
| Too old | Over 7 days, or the household's days if fewer: Picture lost. Checked every minute, by the clock as last corrected | Over 7 days, whatever the household keeps: Picture lost. Checked only when home answers |
| Dated in the future | Over that many days ahead: Picture lost. Less than that: kept | Moved back to the time at home. Not lost |
| Saved by an older version and not readable | Did not work | same |
| The server answers `bad-request` | Did not work | same |
| Any other answer, or none | Kept and tried again | same |
| Joined to another place, same child | Kept, and moved to the new place | **Deleted, no gap** |
| Joined to another place, another child | **Deleted, no gap** | **Deleted, no gap** |

`A:shelf.ts:32-52`, `A:worker.ts:118-122`, `205-213`, `A:send.ts:68-94`; `B:shelf.ts:45-75`, `B:send.ts:53`, `73-101`, `B:worker.ts:218`.

Sending gaps (`A:send.ts:63-66`, `98-109`; `B:send.ts:67`, `130-141`):

| Input | Outcome |
|---|---|
| Up to 500 waiting | Sent together, before any minute |
| `bad-request` for several | Sent one by one |
| `bad-request` for one | Dropped with a note. That time becomes No word |
| Any other failure | All kept |
| It grew while being sent | Kept, and sent again with the same id |
| It starts in the future | A: waits until then. B: moved back by as much as the clock was ahead, then sent |

## 8. What the server does with them

| Input | A | B |
|---|---|---|
| A minute whose every page fails the address check again | Stored as a 60 s gap, Not pictured. The answer is success | same |
| A minute where only some pages fail it | Those windows become "not pictured". The minute stays | same |
| Our own server's page in a picture | Fails the check | Not checked |
| A minute over 10 minutes in the future | `conflict`. The laptop keeps it | Stored at the time it arrived |
| A minute older than the days kept | Dropped. Success, no gap | same |
| Minutes from one laptop in 24 h | 2,880, then `too-many`. The laptop keeps the rest | 4,500, then the same |
| A gap ending over 10 minutes in the future | Cut to 10 minutes from now | same |
| A gap that then ends at or before its start, or wholly older than the days kept | Skipped. Success | same |
| A gap id seen before from this laptop | Only a later end is taken. Start and reason never change | same |

`A:minutes.ts:18-30`, `82-92`; `B:minutes.ts:18-29`, `81-91`. Days kept: a whole number from 1 to 30 (`A:household.ts:25`), and 7 in the example file. Gaps are deleted when their **end** is that old, at start and every hour (`A:clean-up.ts:21`).

## 9. When a day is opened

The server builds the same answer for parent and child (`A:day-view.ts:16-70`, and the same lines in B).

| Step | Rule |
|---|---|
| Cut | Each gap is cut to midnight and midnight at home, and to the days kept |
| Join | A gap joins the one before it if the reason is the same and under 45 s lies between |
| Overlap | A gap that overlaps a picture, or a gap with another reason, stays. Both are shown |

**No word** is worked out here and never stored. It is any time covered by no picture minute (60 s each) and no gap:

| Input | Value | Outcome |
|---|---|---|
| Earliest start | The later of the start of the day and when this laptop first joined | |
| Latest end | The earliest of the end of the day, now, and when the laptop was removed | |
| Hole between two known things, or before the first | Under 45 s | Nothing |
| | 45 s or more | No word |
| Hole at the end, reaching now | Under 150 s | Nothing: still on its way |
| | 150 s or more | No word |
| Hole at the end, reaching the end of the day or the removal | Under 45 s / 45 s or more | Nothing / No word |
| A picture minute that began before midnight | It counts only for the day it began | If the next one starts 45 s or more after midnight, the new day opens with a short No word |
| Pictures or gaps arrive later | | It shrinks or goes at the next look |
| Laptop removed, then joined again for the same child | | The time away is No word: the first joining date is kept (`A:laptops.ts:46-48`) |

Which laptops and days appear:

| Input | A | B |
|---|---|---|
| Laptop with nothing at all that day | Shown today if still joined. On other days only if it has a gap, and No word counts as one | same |
| A day with nothing but No word | In the list of days (`A:day-view.ts:81-82`) | Not in the list. Needs a picture, a stored gap or a parent's search (`B:day-view.ts:80-82`) |

A known fault on the oldest day is FIX-QUEUE S4. It is not repeated here.

## 10. On the screen

The day page is the same in both for all of this (`A:strips.ts:27-86`, `A:day.ts:45-59`, `B:day.ts:46-60`).

| Input | Value | Outcome |
|---|---|---|
| Two gaps in a row, same reason | 1 s apart or less | Shown as one |
| | More | Two |
| A minute that arrives with no picture in it | | Shown as Not pictured, 60 s |
| Length of a gap | Under 5 minutes, in a run that has a picture | A grey frame inside the strip: short words and start time. A tap opens the long words |
| | Under 5 minutes, in a run with no picture | Its own line |
| | 5 minutes or more | Its own line, and it ends the strip: short words, from, to, length. It cannot be tapped, but Earlier and Later reach it |
| Time with neither picture nor gap | 5 minutes or more | Ends the strip. Nothing is written |
| Length in words | Rounded to the nearest minute, never under 1 | "1 min", "1 h", "1 h 1 min" |
| No pictures at all | Today | "No pictures yet today." The gaps still follow |
| | Another day | "No pictures on this day." The gaps still follow |

Inside a minute that has a picture (`A:viewer.ts:137-146`, `166`, same lines in B):

| Input | Words |
|---|---|
| Windows left out or failed: 1, or n | "1 other window: not pictured." or "n other windows: not pictured." |
| Each of those, on the whole-screen view | "Not pictured" in its place |
| No Chrome window had the focus | The long Outside Chrome words |

A window that **failed** beside one that worked is also called "not pictured" here. Only a minute with no picture at all can say "Did not work".

Around the day:

- "What the gaps mean" lists all six, always, in this order: not in use, not pictured, outside Chrome, did not work, picture lost, no word (`A:day.ts:84-85`, `B:day.ts:85-86`).
- The child also reads "A gap does not mean you did anything wrong." (`A:child-page.ts:40`, `B:child-page.ts:46`).

The child's page when home does not answer within 1.5 s, or fails (`A:day.ts(ext):20-40`, `A:child-page.ts:46-58`):

| Input | Outcome |
|---|---|
| A day from home is already up | It stays |
| No picture waiting on the laptop | No gaps shown, only the problem line |
| One or more waiting | The newest 30 minutes, with the unsent gaps that end after the oldest of those and began on the day shown |
| No word | Never shown here: only the server works it out |

### Names for the same thing elsewhere

| Where | When | Words |
|---|---|---|
| Laptop's button, for one tab | The page may not be pictured. "Not yet" does not count | "No pictures of this page." |
| Laptop's button | Not joined | "Leftajar is not set up yet. A grown-up can click here." and "!" |
| | 10 failures in a row, or the server does not know the laptop. In A also when Chrome cannot save | "Pictures are not working. It is not your fault." and "!" |
| Parent's page | The laptop's last heartbeat said 10 in a row, or in A that it cannot save | "Pictures are not working", and "Pictures have not worked for at least ten minutes. Try restarting the laptop." |

`A:sign.ts:7-33`, `B:sign.ts:7-32`, `A:send.ts:13-14`, `B:send.ts:14`, `A:parent-page.ts:187`, `194`, `B:parent-page.ts:204`, `211`.

What moves the count of failures in a row (`A:minute.ts:60`, `A:worker.ts:178`, `B:minute.ts:52`, `B:worker.ts:162`):

| This minute | A | B |
|---|---|---|
| The window in use failed, others worked | +1 | Back to 0 |
| Another window failed, one worked | Back to 0 | Back to 0 |
| All that were tried failed | +1 | +1 |
| Only left-out pages, or not in use | No change | No change |

### Another "gap" that nobody sees

B's time counting has its own gap, between two looks at what is in use. It costs at most 60 s, charged to what was in use before it. It has no name and is never shown (`B:rules-minutes.ts:8-18`).

## 11. Checked by running

Only the parts below were run, on A's own functions with made-up times, on 22 December 2026. All came out as written. **Everything else in this file comes from reading**, B included. No browser, laptop or server was used.

| Run | Values either side of the edge |
|---|---|
| `explain`: awake throughout, awake before a sleep, awake after one | 45.000 s and 45.001 s |
| `explain`: two sleeps with 45.001 s awake between them; a clock put back | Did not work in the middle; no gap |
| `stopsOf`: joining two gaps of one reason | 1.000 s and 1.001 s |
| `rowsOf`: a gap, and time with nothing said | 299.999 s and 300 s |
| `rowsOf`: a short gap with no picture near it | Its own line |
| `stopsOf`: a minute with no picture in it | Not pictured |
| `duration` | 1 ms, 29.999 s, 89.999 s, 90 s, 1 h, 1 h 1 min |
| `ShownGap`: a seventh reason | Refused |

`B:strips.ts` is the same file as A's, byte for byte.

## 12. Files and fingerprints

| Name here | Folder in A and B |
|---|---|
| `gaps.ts` (A only), `worker.ts`, `minute.ts`, `page.ts`, `windows.ts`, `shelf.ts`, `shelf-database.ts`, `send.ts`, `sign.ts`, `index.ts` | `extension/src/` |
| `day.ts(ext)` | `extension/src/day.ts` |
| `words.ts`, `strips.ts`, `day.ts`, `viewer.ts`, `child-page.ts`, `parent-page.ts` | `parent/src/` |
| `laptop.ts`, `private.ts`, `address.ts`, `client.ts` | `contract/src/` |
| `day-view.ts`, `minutes.ts`, `laptops.ts`, `household.ts`, `clean-up.ts` | `server/src/` |
| `rules-minutes.ts` | `rules/src/minutes.ts` |

First 10 characters of each file's SHA-1:

- `5bcb6192cd` leftajar/extension/src/gaps.ts
- `bc4cb3cbfa` leftajar/extension/src/worker.ts
- `328aed9d29` leftajar/extension/src/minute.ts
- `03d0bfb00c` leftajar/extension/src/shelf.ts
- `358c898863` leftajar/extension/src/send.ts
- `4fb1fe3a3d` leftajar/server/src/day-view.ts
- `2b615c1c53` leftajar/server/src/minutes.ts
- `842481f120` leftajar/parent/src/words.ts
- `e4e320348c` leftajar/parent/src/strips.ts
- `c77005578f` leftajar-next/trial/extension/src/worker.ts
- `8da6b2c177` leftajar-next/trial/extension/src/minute.ts
- `f42743709f` leftajar-next/trial/extension/src/shelf.ts
- `86cdc3db41` leftajar-next/trial/extension/src/send.ts
- `b22e88283b` leftajar-next/trial/server/src/day-view.ts
- `d1e66862ec` leftajar-next/trial/server/src/minutes.ts
- `9a690a0646` leftajar-next/trial/parent/src/words.ts
- `e4e320348c` leftajar-next/trial/parent/src/strips.ts
