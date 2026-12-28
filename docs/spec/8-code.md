# The child's sign on the toolbar: what the code does

Read on 22 December 2026, with no uncommitted change in either tree. No opinions here: only inputs, values and outcomes. Fingerprints are in section 11.

- **L** is an earlier copy of 0.1. **T** is `leftajar-next/trial/`, version 0.3.0.
- "sign:17" is `extension/src/sign.ts` line 17. Also `worker`, `page`, `send`, `state`, `update` in `extension/src/`; `private`, `address`, `client` in `contract/src/`; `manifest` in `extension/static/`; `build`, `icons` in `extension/scripts/`.
- Two line numbers are L first, then T: "sign:17 / 16". One number with no letter is the same in both.
- PROVEN means read in our source. The first tables of sections 2, 4 and 5, and 5.1, were also run (not `.php` endings, web.archive.org, AMP, a change under 1,000 ms ago, or rows 5 and 6 of section 4): the real `showState` and `showTab` of both trees, with a stand-in Chrome, 32 states and 37 pages each. All answered as written. Everything else, 2.1 to 2.4, 3, 4.1, 5.2, 5.3 and 7 among it, was read, not run. What Chrome does with it is marked DOCUMENTED, with a link in section 10.
- In tables with numbered rows, the first row that fits wins.

## 1. The parts of the sign

| Part | Values it can have | Set for | Set by |
|---|---|---|---|
| Icon | on, off | One tab | `showTab`, sign:29 / 28 |
| Words on hover, one tab | "No pictures of this page." or empty | One tab | `showTab`, sign:31 / 30 |
| Words on hover, whole browser | on, bad or new (below) | Every tab without its own | `showState`, sign:19 / 18 |
| Badge | `!` or none | Every tab | `showState`, sign:19 / 18; worker:35 / 38 |
| Badge colour | `#b3261e`, always | Every tab | `showState`, sign:20 / 19 |

There is no count, no clock, no flash for each picture, no pop-up, no greyed-out state and no badge for one tab.

| Name | Exact words | Line |
|---|---|---|
| on | "Pictures are on. Click to see them." | sign:8 |
| off | "No pictures of this page." | sign:9 |
| bad | "Pictures are not working. It is not your fault." | sign:10 |
| new | "Leftajar is not set up yet. A grown-up can click here." | sign:11 |

| Icon | Drawing | Sizes | Line |
|---|---|---|---|
| on | An eye with a page beside it, green (31, 111, 99) | 16 and 32 for the toolbar | icons:25-39, build:33 / 35 |
| off | The same in grey (110, 118, 125), with a red line (179, 38, 30) from bottom left to top right | 16 and 32 | icons:25-31, build:32 / 34 |

**At first install, before any code runs,** the sign is the manifest's: icon on, words "Pictures are on. Click to see them." (manifest:7). There is no badge. After a restart of the browser Chrome may instead keep the last words and badge for the whole browser: GUESS, not checked.

Being pinned is not in the code. It is a setting in Google Admin: `toolbar_pin: force_pinned` (L INSTALL:74, T INSTALL:72). The code does not check it.

## 2. The whole browser: words and badge

`showState`, sign:15-22 / 15-21.

| # | Joined | Server refused our token | Failures in a row | L only: last save to disk failed | Words | Badge |
|---|---|---|---|---|---|---|
| 1 | No | any | any | any | new | `!` |
| 2 | Yes | Yes | any | any | bad | `!` |
| 3 | Yes | No | 10 or more | any | bad | `!` |
| 4 | Yes | No | 0 to 9 | Yes | L: bad. T: does not know, so on | L: `!`. T: none |
| 5 | Yes | No | 0 to 9 | No | on | None |

In row 2 pictures are still taken and kept on the laptop (state:22 / 16), though the words are bad.

The limit of 10 is send:13 / 14. The parent page is told "pictures failing" by rows 3 and 4 in L and row 3 in T, not by row 2 (send:14, 43 / 44).

### 2.1 Things that do not change the words or the badge

| Input | Outcome |
|---|---|
| Offline, or the server is slow or broken | No change. Refused stays as it was (send:29-30 / 30-31) |
| Pictures waiting, or dropped for lack of room or age | No change by itself |
| Locked, idle, asleep, or another app in front | No change |
| T: fun time gone, a page shut, bedtime, or the limits failing to start | No change. Nothing in `enforce/` touches the sign |
| An update waiting | No change |

### 2.2 "Refused"

| Input | Outcome | Line |
|---|---|---|
| Heartbeat, minute, gaps (T: also page words) answered with code `unauthorised` | Refused | send:29, 42, 78, 101 / 30, 43, 86, 114, 133 |
| Any of those calls succeeds | Not refused | send:26 / 27 |
| Any other error, and no answer | No change | send:29-30 / 30-31 |
| Joined again | Not refused | worker:201 / 224 |
| The saved value cannot be read | Not refused | state:23 / 18 |

It is kept through a restart.

### 2.3 "Failures in a row"

More than one row can apply in one minute. Each adds.

| Input | L | T |
|---|---|---|
| At least one picture kept, and the window in front did not fail | 0 (worker:158, 178) | 0 (worker:162) |
| The window in front failed, another was pictured | +1 (minute:60) | 0 (minute:52) |
| None pictured, one or more failed | +1 | +1 |
| Nothing that may be pictured, locked, or not in use | No change | No change |
| Something threw during the minute | +1 (worker:167, 178; or 98) | +1 (worker:178; or 113) |
| The pictures were taken but could not be saved | +1 (worker:164-167, 178) | 0 (worker:162, 170-173). Then +1 if the gap cannot be saved either (113) |
| The minute before was cut short | +1 (worker:147), unless the laptop slept during it (144) | No change (worker:148) |
| The minute before is still running, begun 30,000 to 89,999 ms ago | +1 (worker:86-91) | No change (worker:108) |
| Joined, or joined again | 0 (worker:201) | 0 (worker:224) |
| The saved value cannot be read | 0 (state:36) | 0 (state:31) |

With one failure a minute, `!` comes at the end of the 10th failed minute. One good minute takes it away. The count is kept through a restart, and through minutes with nothing to picture, so `!` can stay up all night.

### 2.4 "Last save to disk failed", L only

| Input | Outcome | Line |
|---|---|---|
| Chrome refuses the write, or does not answer in 10,000 ms | Yes | state:107, 110-112 |
| A later write works | No | state:108-109 |
| Nothing has changed, so nothing is written | As it was | state:105 |
| The worker starts afresh | No, until its first write fails | state:66 |

## 3. When the words and badge are drawn

| Input | Drawn? | L worker | T worker |
|---|---|---|---|
| The worker starts, for any reason | Yes, before any other job | 63 | 69 |
| A minute was tried, joined | Yes: once after the pictures, once after the heartbeat and sending | 101, 113 | 116, 130 |
| T: as above, but a failure could not be saved to disk either | T: no. The error leaves the minute before both drawings, with no heartbeat. L never throws there (L state:86-89) | does not apply | 112-113; T state:80 |
| A minute was tried, not joined | No | 84 | 107 |
| Joining worked | Yes, before the first minute | 214 | 227 |
| Joining failed | No | 185-195 | 208-216 |
| A tab was turned to, changed or closed, or a window came forward | No, unless it woke the worker | 243-247 | 258-262 |

| Change | Longest wait before the sign shows it |
|---|---|
| The 10th failure | The end of that minute's pictures |
| Refused by the heartbeat | At once after the answer. The heartbeat is given 20,000 ms (send:44 / 45) |
| No longer refused | When sending ends, or after the next minute's pictures, whichever is first |
| Joined | At once |

### 3.1 When drawing or starting fails

| # | Input | Icon | Words | Badge | What else |
|---|---|---|---|---|---|
| 1 | The worker cannot start: reading what was saved, the timer or `showState` threw. T: also a save at the start that fails (T state:80) | Not drawn | Not changed, or set if only `showState` threw | `!` (worker:35 / 38) | Every job fails while this worker lives: no minutes, no redraw, and a click does nothing (worker:49 / 52). The next wake tries again. A waiting update is taken at once (worker:238 / 253) |
| 2 | As 1, and the badge cannot be set | Not drawn | Not changed | Not changed | As 1 |
| 3 | `showState` throws after a minute's pictures | Not changed | Any part may have been set | Any part may have been set | No heartbeat and no sending that minute (worker:101 / 116 is outside the `try`). A note is kept |
| 4 | `showState` throws after sending | Not changed | As 3 | As 3 | A waiting update is not looked at that minute. A note is kept |

In row 1, at first install, the unchanged words are the manifest's "Pictures are on. Click to see them." beside a `!`.

## 4. One tab: icon and words

`showTab`, sign:24-33 / 23-32.

| # | Input | Icon | That tab's words |
|---|---|---|---|
| 1 | The tab has gone | Not changed | Not changed |
| 2 | The tab is not the one in front in its window | Not changed | Not changed |
| 3 | The judge (section 5) says `no` | off | "No pictures of this page." |
| 4 | The judge says `yes` or `not-yet` | on | Empty |
| 5 | Drawing the icon failed | Not changed | Not changed |
| 6 | The icon was drawn, setting the words failed | As 3 or 4 | Not changed |

Rows 1, 5 and 6 leave no note. It does not ask whether we have joined, are refused or are failing, so the icon works the same in all of those.

### 4.1 When a tab is drawn

| Input | Drawn? | Line |
|---|---|---|
| A tab is turned to | Yes | worker:246 / 261 |
| Loading starts or ends, or any other change of `status` | Yes | worker:247 / 262 |
| The address changes, with or without a load | Yes | worker:247 / 262 |
| Only the title, sound, icon or pin changes | No | worker:247 / 262 |
| A password box appears or goes, or a frame is added, with no change of status or address | No | none |
| A window comes forward | No | worker:243 / 258 |
| A minute is pictured | No | none |
| Leftajar starts, restarts or updates with tabs already open | No. Each waits for its own next event | none |
| Joined, refused or failing changes | No | none |

Each drawing asks Chrome to look into the page, and may take up to 4,000 ms (page:29-30 / 24-25). Drawings are not put in order. If two for one tab overlap, the one that ends last stays.

### 4.2 What clears a tab's own icon and words

| Input | Outcome |
|---|---|
| The main page moves to a new document, or reloads | Chrome clears both, so the sign is the whole browser's until the next drawing. DOCUMENTED [1, 2] |
| The address changes inside the same document | Kept until the next drawing. DOCUMENTED [1] |
| The tab closes | Cleared. DOCUMENTED [1] |

## 5. The judge: which pages turn the sign off

The camera asks the same function (page:23-48 / 18-42). "off" is the words "No pictures of this page." too.

| # | Input | L | T |
|---|---|---|---|
| 1 | The tab has no id | off (page:26) | off (page:21) |
| 2 | Chrome does not list the frames, or refuses to look inside, or takes over 4,000 ms | off (29-30, 38) | off (24-25, 33) |
| 3 | The main page or any one frame gives no answer | off (38-39) | off (33-34) |
| 4 | A password or one-time-code box on show, in any frame | off (39, 56-62) | off (34, 50-56) |
| 5 | On the way to an address that may not be pictured | off (40) | off (35) |
| 6 | The page, where it is going, or any frame is on our own server | off (41) | **Not checked: on** |
| 7 | The page's address may not be pictured (5.1) | off (42-43) | off (36-37) |
| 8 | Any frame is a help site | off (private:84) | off (private:42) |
| 9 | Still loading; the page's address is not the tab's; on the way to an ordinary page; or changed under 1,000 ms ago | on (45-46) | on (39-40) |
| 10 | Anything else | on | on |

Row 2 is off although the comment above `showTab` says "If we cannot tell, it says pictures are on" (sign:23 / 22).

"Our own server" in row 6 is the address last used and the one typed at joining (L worker:28).

### 5.1 By address

L private:82-97. T private:38-49. `docs/spec/2-code.md` has the full lists and patterns.

| Page | L | T |
|---|---|---|
| New tab, settings, any `chrome:` page, `file:`, `data:`, another extension's page | off | off |
| Our own pages: setup, My pictures, and T's `not-open.html` | off | off |
| One of 18 help sites | off | off |
| A bank | off, 35 domains | off, 26 domains |
| One of 12 sign-in sites, or a path such as `/login` | off | off |
| `/logon`, `/login.php`, `#/login`, or a host such as `login.` or `accounts.` | off | on |
| A search that names a help service, by its words or its title | off | on |
| Any page that is off by its address, shown inside Google Translate, web.archive.org or AMP | off | on |
| A Google link (`google.com/url`) to a help site | on | off |
| A bank or sign-in site only in a frame | on | on |
| Homework, games, videos and unlisted sites | on | on |
| T: an open page with our cover drawn over it | does not apply | on, by its own address |

### 5.2 Icon on, but no picture

The icon is about the page, not about whether a picture was or will be taken. It stays on when:

| Input | Why |
|---|---|
| Locked, or idle for 120 s with nothing playing | `showTab` does not ask |
| The ninth and later windows in a minute, or a window covered by others | `showTab` does not ask |
| The other half of a split window | It is listed as not pictured (minute:58 / 50). Only the half in use is drawn |
| Nobody has joined | `showTab` does not ask. The badge is `!` |
| Pictures are failing | `showTab` does not ask. The badge is `!` |
| A password box appeared after the last drawing | Not redrawn (4.1) |
| Leftajar restarted or updated with a private page open | GUESS: Chrome drops the tab's own icon and words with the old version, and nothing redraws them until the next event in 4.1. The sign then says "Pictures are on". A wake of the worker alone does not do this |

### 5.3 Icon off, but pictured

| Input | Until |
|---|---|
| A password box goes away with no change of address or status | The next event in 4.1 |
| The look failed when drawn, and works when pictured | The same |
| Two drawings overlapped, and an older "off" ended after a newer "on" (4.1) | The same |

This is a known fault: FIX-QUEUE E6. The two trees do not have its patch.

## 6. What the child sees: the parts together

Chrome's own rules. A tab's own words win, **even when they are empty**. Empty words show the extension's name. DOCUMENTED [3, 4]. That a tab's empty words hide the browser's was also PROVEN in Chromium 151 (`docs/swarm/patches/one-E6.md`). The pop-up itself was not looked at, on any machine.

| This tab | Whole browser | Icon | Badge | Words on hover |
|---|---|---|---|---|
| Drawn, off | on | off | None | "No pictures of this page." |
| Drawn, off | bad or new | off | `!` | "No pictures of this page." |
| Drawn, on | on | on | None | "Leftajar" |
| Drawn, on | bad or new | on | `!` | "Leftajar" |
| Not drawn since it opened, moved or reloaded (GUESS: or since Leftajar restarted) | on | on | None | "Pictures are on. Click to see them." |
| Not drawn, as above | bad | on | `!` | "Pictures are not working. It is not your fault." |
| Not drawn, as above | new | on | `!` | "Leftajar is not set up yet. A grown-up can click here." |

The last column is the first line only. Chrome can add a line of its own about access to the site. DOCUMENTED [4].

So on a drawn ordinary page, "Pictures are on", "not working" and "not set up yet" are never shown. The code's comment says the opposite: "An empty title goes back to the one for the whole browser" (sign:30 / 29).

## 7. Clicking it

`openOurPage`, worker:223-230 / 238-245, 242 / 257. The manifest has no pop-up (manifest:7).

| # | Input | Opens |
|---|---|---|
| 1 | The worker could not start (3.1) | Nothing |
| 2 | Not joined | `setup.html` |
| 3 | Joined, and refused | `setup.html` |
| 4 | Joined, not refused, failing or not | `day.html` (My pictures) |

| That page is | Outcome |
|---|---|
| Already open in a tab | That tab is turned to, and its window comes forward |
| Not open | A new tab |
| Not open, and a new tab cannot be made | A new window |

The tab that was in front makes no difference. A click changes no setting and takes no picture. `setup.html` also opens by itself once, at first install, if not joined (worker:235 / 250).

## 8. What is kept or sent

| Thing | Saved | Sent |
|---|---|---|
| Icon, words and badge | No (sign:5) | No |
| Which page turned it off, and why | No (page:6) | No |
| Failures in a row | Yes, on the laptop (state:36 / 31) | Only as yes or no: 10 or more (send:43 / 44) |
| Refused | Yes, on the laptop (state:23 / 18) | No |

## 9. Numbers, and where L and T differ

| Number | Value | Line |
|---|---|---|
| Failures in a row before `!` | 10 | send:13 / 14 |
| Longest look inside a page | 4,000 ms | page:29-30 / 24-25 |
| Heartbeat time limit | 20,000 ms | send:44 / 45 |
| Between minutes | 60,000 ms | worker:78 / 84 |
| L: longest save before `!` | 10,000 ms | state:107 |
| Page counted as new (on either way) | 1,000 ms | page:12 |

| Difference | L | T |
|---|---|---|
| A save to disk fails | `!` | No `!` from that alone. If it fails at start, 3.1 row 1 |
| Pictures cannot be saved | Counts towards `!` | Does not count, unless the gap also fails |
| Front window fails, another works | Counts | Sets the count to 0 |
| Our own server's pages | off | on |
| Searches for help, copied help pages, `/logon` and the like, 9 more banks | off | on |
| Google link to a help site | on | off |

## 10. Tests and sources

| Behaviour | Test in L `extension/test/` | In T |
|---|---|---|
| Icon for homework, help site, settings and a bank | worker.test.ts:453 | worker.test.ts:430 |
| Icon off for our own server | minutes.test.ts:180 | None |
| `!` and bad after 10 failed minutes | worker.test.ts:290-291 | worker.test.ts:267-268 |
| bad when refused | worker.test.ts:396, minutes.test.ts:212 | worker.test.ts:373 |
| new before joining | worker.test.ts:433 | worker.test.ts:410 |
| `!` or bad when pictures cannot be saved | minutes.test.ts:117, 129; worker.test.ts:315 | worker.test.ts:292 |
| `!` when settings cannot be saved | undo.test.ts:88 | None |
| `!` when the worker cannot start | update.test.ts:177 | update.test.ts:184 |
| A tab's own words, the badge colour, overlapping drawings, a sign that cannot be drawn | None. The stand-in Chrome ignores a tab's own words (fake-chrome.ts:82) | None (79) |

In a ChromeOS test machine on 22 December, six seconds after each change the icon was right 7 times out of 7. It stayed off for up to 2 seconds after Settings closed or a split was made (`docs/screens-vm-run.md`, `docs/screens-shots/sign-check.txt`). Words on hover and a private page's words were not tested there (`docs/ship-vm-run.md`:75-76).

Chromium's source, `main`, read 22 December 2026. It is newer than the Chrome on a laptop.

1. When a tab's own values are cleared: https://github.com/chromium/chromium/blob/main/chrome/browser/extensions/extension_action_runner.cc (`DidFinishNavigation`, `WebContentsDestroyed`)
2. What is cleared: https://github.com/chromium/chromium/blob/main/extensions/browser/extension_action.cc (`ClearAllValuesForTab`)
3. A tab's value is used if there is one, empty or not: https://github.com/chromium/chromium/blob/main/extensions/browser/extension_action.h (`GetValue`)
4. Empty words become the extension's name, and the added line: https://github.com/chromium/chromium/blob/main/chrome/browser/ui/extensions/extension_action_view_model.cc (`GetAccessibleName`, `GetTooltip`)

Not checked: what Chrome shows between a browser start and our first drawing, beyond the manifest's values; windows with no toolbar, such as full screen and app windows; a real Chromebook.

## 11. Fingerprints

First 8 characters of SHA-1. If one differs, check the lines again.

| File | L | T |
|---|---|---|
| sign.ts | 0aa6a192 | d65bdb8f |
| page.ts | 2851d446 | 7b08ec55 |
| worker.ts | bc4cb3cb | c7700557 |
| send.ts | 358c8988 | 86cdc3db |
| state.ts | a659c2c7 | fe0cc42e |
| minute.ts | 328aed9d | 8da6b2c1 |
