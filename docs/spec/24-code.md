# More than one child, and a borrowed laptop: what the code does

23 December 2026. Read from the files as they stand. Inputs, values and outcomes only.

- **L** is an earlier copy of 0.1. **T** is `leftajar-next/trial/`, version 0.3.0. Line numbers are T's unless marked L.
- Short names: worker = `extension/src/worker.ts`, shelf = `extension/src/shelf-database.ts`, laptops = `server/src/laptops.ts`, state = `extension/src/enforce/state.ts`, enforce = `extension/src/enforce/worker.ts`, link = `extension/src/enforce/link.ts`, used = `server/src/control/used.ts`, minutes = `server/src/minutes.ts`, setup = `extension/src/setup.ts`.
- "A" and "B" are two children. "Laptop A" is a Chrome profile that has joined for A.
- PROVEN means read in our source. "(run)" means also run (section 12). Nothing was tried in Chrome or on a Chromebook. INSTALL lines are our own instructions, not evidence of what ChromeOS does.

## 1. What decides whose a minute is

| Input | Used? | Outcome | Line |
|---|---|---|---|
| The laptop token sent with the request | Yes, only this | The token's row gives `deviceId` and `childId`. Every minute, gap, count, ask and claim is filed under them | laptops:55-59; minutes:69-70 |
| Who is typing, their face, their typing | No input exists | Whoever uses a joined profile is filed as its child | worker:138-182 |
| The Google account signed in | Not read | - | manifest.json:9 has no identity permission |
| The laptop's name | Label only | Typed at joining; filled in from managed `laptopName` if set | setup:40 |
| A child removed from the household file | Yes | That child's tokens stop working | laptops:58 |

## 2. Borrowing: who has the laptop, and what is recorded

The extension's saved data is taken to be one set per Chrome profile (GUESS: Chrome behaviour, not checked here).

| Case | Situation | Pictures | Limits (T) | Child's page on this screen shows | Basis |
|---|---|---|---|---|---|
| 2.1 | B uses A's signed-in, unlocked profile | Taken, filed as A | A's rules; time counts to A | A's days | section 1 |
| 2.2 | A's profile locked | Gap `not-in-use` under A | Not read for this file | - | `minute.ts`:29-30 |
| 2.3 | A's profile, nobody touching for 120 s, no sound or moving video | Gap `not-in-use` under A | Not read for this file | - | `minute.ts`:12, 38-39 |
| 2.4 | A signed out, browser closed | Nothing. A's day later shows `no-word` | Nothing | - | `day-view.ts`:55-69; worker:145-149 |
| 2.5 | B signs in as B's own managed user, extension installed, not yet joined | None. No heartbeat. Sign reads "Leftajar is not set up yet" with "!" | None: no rules fetched | Join form | worker:107; `sign.ts`:11, 16-18; link:29-30 |
| 2.6 | The same, joined for B | Filed as B, as a second laptop of B's | B's rules | B's days | laptops:47-52 |
| 2.7 | B's account has no Leftajar extension | None | None | - | Follows from the extension being absent |
| 2.8 | Guest window or guest mode | None (extension README: "It sees neither") | None | - | `extension/README.md`:49. Not run |
| 2.9 | Incognito window | None | None | - | INSTALL:95 asks for policy `IncognitoModeAvailability` 1. Not run |
| 2.10 | A second account added to the same ChromeOS session | B's windows not pictured (INSTALL) | - | - | INSTALL:98 asks to block it. Not run |

Guest browsing is not switched off by any code. INSTALL:184 says an owner account on the laptop keeps it off (not proven).

## 3. Pairing codes

| Case | Input | Outcome | Line |
|---|---|---|---|
| 3.1 | Parent makes a code for a child | 8 characters from 32 (no 0, 1, I, O). Lives 10 minutes. Replaces that child's last code | laptops:7, 16-25; `secrets.ts`:9-10 |
| 3.2 | Codes for A and for B at once | Both live. The code alone picks the child | `db.ts`:19; laptops:41-42 |
| 3.3 | Right, unused, in time | Used up. Joined | laptops:41 |
| 3.4 | Wrong, used, older than 10 minutes, or replaced | "That code did not work. Make a new one on the parent page." | worker:280 |
| 3.5 | T: wrong tries | Limited. The lock-out can keep a parent out | laptops:29-35; `secrets.ts`:45-50 |
| 3.6 | L: wrong tries | No limit | L laptops:27-35 |
| 3.7 | A's code typed on a laptop meant for B | Joins for A. No confirm step. Afterwards the page says "It belongs to" A | worker:216; setup:16 |

## 4. Pressing Join on a laptop

| Case | Laptop's state | What the sign opens | Outcome | Line |
|---|---|---|---|---|
| 4.1 | Never joined | Setup form | May join | worker:239, 250 |
| 4.2 | Joined, server still accepts it | The child's day page. Setup page has no form | Refused: "This laptop has already joined." | worker:208; setup:15-16 |
| 4.3 | Joined, server has refused it (`refused`) | Setup form and "The server no longer knows this laptop" | May join | worker:239; setup:18-19 |

So a joined profile cannot be moved from A to B at the laptop until the server refuses its token (section 5).

## 5. How a laptop comes to be refused

| Case | Cause | Line |
|---|---|---|
| 5.1 | `node admin.mjs remove-laptop <id>` on the server. No parent page call does this | `admin.ts`:27-32 |
| 5.2 | A is taken out of the household file (needs a restart) | laptops:58 |
| 5.3 | The server's database is restored to before the joining | `token` not found, laptops:57 |

The laptop learns of it at its next heartbeat or send that answers `unauthorised` (`send.ts`:24-32). Offline, it does not learn.

While refused:

| What | L | T |
|---|---|---|
| Pictures | Still taken and kept | Still taken and kept (`state.ts`:17) |
| Sign | "Pictures are not working. It is not your fault." | The same (`sign.ts`:16) |
| Limits | None in 0.1.0 | The last rules held stay in force. Nothing new arrives. Counted minutes pile up unsent (link:58-69) |

## 6. What the server does at a joining

"Install" is the profile's `installId`, made once (`extension/src/state.ts`:12-13). Same code in L (L laptops:37-51).

| Case | Rows before | Joining for | Result | Line |
|---|---|---|---|---|
| 6.1 | None for this install | A | New row, new `deviceId`, new token | laptops:48-50 |
| 6.2 | A's | A | Same `deviceId`. New token, name and version. Removal cleared. **`paired_at` is not changed** | laptops:49 |
| 6.3 | A's, removed (5.1) or not (5.2) | B | A's row, if not already removed: token wiped, marked removed. New row for B | laptops:45-50 |
| 6.4 | A's (removed) and B's, B's now removed (5.1) | A again | A's old row and `deviceId` come back. B's stays removed | laptops:45-50 |

What follows for A's day view after 6.4 (run, L and T alike: see section 12):

| Time | Shown under A's row for this laptop | Line |
|---|---|---|
| While it was B's | Nothing while removed: the silence is cut at `removed_at` | `day-view.ts`:57 |
| The same time, once A has joined again | `no-word`, "The laptop was off, away from the internet, or not running Leftajar" | `day-view.ts`:57, 60; `parent/src/words.ts`:16 |

## 7. What the laptop keeps at a joining

"Waiting" means pictures and gaps not yet sent. T also has page words.

| Case | New joining compared with the last | L | T |
|---|---|---|---|
| 7.1 | Same child, same `deviceId` (6.2) | All waiting kept and sent | All kept and sent |
| 7.2 | Same child, new `deviceId` (database restored or new) | Refiled to the new one and sent | **Deleted** |
| 7.3 | Another child | Deleted | Deleted |
| 7.4 | Same child, but the last joining had no `childId` saved, new `deviceId` | Deleted | As 7.2 |
| 7.5 | Line | L worker:196-213; L shelf:123-134 | worker:218-226; shelf:160-166 |
| 7.6 | Clearing fails | A note; joining stands | The joining fails after the code is used and the server has moved the laptop (worker:218 is not caught) |
| 7.7 | Missed-time memory (`lastMinute`, open gap) on a new `deviceId` | Reset | Reset (also `unsure`, `unfinished`) |

A's deleted minutes never reach the server, so A's day has no picture for them (7.3).

A minute being pictured at the moment of joining keeps the old `deviceId` (worker:141, 166). In T it can be saved after the clearing and is then never sent (`send.ts`:77 asks for the current one only). Read, not run.

### 7a. T only: what the limits keep

| Data | Same `deviceId` | Another `deviceId` | Line |
|---|---|---|---|
| Rules, parent's orders, used time, unsent counted minutes, homework claims, asks, news, sites opened as work, warnings told, grace | Kept | Wiped. The last child's page blocks are taken out of Chrome at once | enforce:215-221; state:85-90 |
| Clock | Kept | Kept | state:87 |
| List of tabs the extension muted | Kept | Emptied (such a tab is then not unmuted by us: `deliver.ts`:89) | state:85-90 |
| Half-typed words on the child's page | Kept | Removed, not shown | `parent/src/child-now.ts`:33-43 |
| A reply that arrives after the change | Used | Ignored | link:55-56 |

If clearing takes over 5 s the joining goes on, and the next talk with home does it (worker:220; link:31).

A day page opened before the change and not reloaded still sends questions to the worker, which does not check whose page it came from (enforce:304-308; `enforce/my-time.ts`:25-32). Read, not run.

## 8. Waiting pictures: when they go

| Limit | L | T |
|---|---|---|
| Most pictures | 3,000 | 3,000 |
| Most characters | 300,000,000 | 300,000,000 |
| Oldest | The smaller of 7 days and `keptDays`, either side of now, whoever's | 7 days, current `deviceId` only |
| When age is checked | Every minute while joined, online or not | Only after a heartbeat that succeeds |
| While refused | Still ages out | Does not age out: the heartbeat fails |
| Line | L `shelf.ts`:32, 42-52; L worker:85, 118-122 | `shelf.ts`:45, 54, 67-75; `send.ts`:43-53 |

## 9. Who can see what

| Who asks | May see | Line |
|---|---|---|
| A laptop token (child's page) | Its own child's days, all that child's laptops, removed ones too. Another child's picture answers "No such picture" | `handlers.ts`:23-27, 48-53; `day-view.ts`:22 |
| A laptop that moved from A to B | B's only | laptops:55-59 |
| Parent | Every child in the household | `handlers.ts`:34-38 |
| Parent, a child since removed from the file | Nothing: "No such child" (pictures stay until their days are up) | laptops:9-13 |
| Parent's list of laptops | Live ones only. A moved or removed laptop drops off; its days remain | laptops:74-75; T `control.ts`:50 |

**The parent page opened on a child's laptop**

| Case | L | T |
|---|---|---|
| Typing the passphrase | Not pictured (password box) | Not pictured (`page.ts`:34) |
| Parent page afterwards, showing either child | Not pictured: our server's addresses are left out (L `page.ts`:22, 41; L worker:28) | **Pictured** and filed under the laptop's child. That child can open the picture. No rule in `page.ts`, `minute.ts` or `contract/src/private.ts`:38-43 leaves our server out |
| Sign-in left open | The cookie lasts 30 days unless "sign out" is pressed (L and T `sign-in.ts`:8) | The same |

## 10. T only: one child, two laptops (includes 2.6)

| Case | Input | Outcome | Line |
|---|---|---|---|
| 10.1 | Fun counted on both in the same minute | At most 60 s charged; fun before trust time | used:17-32 |
| 10.2 | Both online | Each gets the total for yesterday and today at each check-in | `server/src/control/check-in.ts`:31-35 |
| 10.3 | Offline | Each uses the last total it heard plus its own unsent time. It cannot know the other's later time | `rules/src/minutes.ts`:96-101; `enforce/judge.ts`:28 |
| 10.4 | A parent gives, stops or opens | One order for the child. Each laptop answers for itself | `server/src/control/orders.ts`:55-59, 93-108 |
| 10.5 | Laptop removed or moved to B | It leaves the order's list of laptops. A check-in it was holding open is refused | `control.ts`:50-54; `check-in.ts`:29-30 |
| 10.6 | A parent says what past time on a removed laptop was | Allowed: removed laptops count | `server/src/control/answers.ts`:64-67 |

## 11. T only: after another child has used A's profile

| What a parent can do | Possible | Line |
|---|---|---|
| Move or delete those pictures or minutes | No call does either | `contract/src/api.ts`, `routes.ts` |
| Say "that was somebody else" | No such answer. The answers are school, own interest, not sure | `contract/src/claims.ts`:30 |
| Give A minutes back | "Give", 1 to 240 minutes, today | `contract/src/orders.ts`:8 |
| Correct the count | "Give back" only after answering "school" for that stretch | `claims.ts`:83-85 |
| Charge B for it | No call. B's count comes only from B's laptops | used:13-14 |

## 12. Run and not run

One probe test, run on copies of L and T against the real server code with made-up children (A = Juniper, B = Rowan). 1 of 1 passed in each, with the same output.

| Step or input | Result | Confirms |
|---|---|---|
| A joins at 17:00 and sends a minute; B joins on the same install at 17:02; A joins again at 18:02; parent opens A's day at 18:06 | Same `deviceId` for A. One gap: `no-word`, 17:01 to 18:06 | 6.2 to 6.4 and the table under them |
| A's first code after a second A code was made | `not-found` | 3.1 |
| B's code while A's was also live | Joined | 3.2 |
| The same code again | `not-found` | 3.3, 3.4 |

The probe joins through the server call directly, so it does not exercise the refusal in 4.2. Everything else is read only. Not tried: anything in Chrome or on a Chromebook, guest, incognito, a second profile, the clearing of waiting pictures at joining, and the parent page being pictured on a child's laptop.
