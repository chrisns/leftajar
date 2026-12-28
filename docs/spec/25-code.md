# Away from home and offline: what the code does

Read on 23 December 2026 (`leftajar/` and `leftajar-next/trial/`). No opinions: inputs, values, outcomes. Nothing was changed.

- **L** is an earlier copy of 0.1. **T** is `leftajar-next/trial/`, version 0.3.0. Line numbers are T's unless marked L.
- "send:45" is line 45 of `extension/src/send.ts`. Short names are listed in section 14.
- PROVEN means read in our source. "(run)" means also covered by a test run here (section 13). Nothing was tried in a real Chrome. Claims about Chrome or a network are marked GUESS.
- In tables with numbered rows, the first row that fits wins.

## 1. What "away" means to the code

No code asks which network it is on. "Away" is only that a call to the server address fails.

| Thing | Value | Where |
|---|---|---|
| Server address, laptop | Managed `serverUrl`, else the address typed at joining. If Chrome does not give managed settings in 3 s, the last one used | address:10-14, address:28-37 |
| Allowed address | https only; http for localhost, 127.0.0.1, [::1] | address:17-24 |
| Family server (pictures, parent page, all `/api`) | Behind the cluster ingress only. No IP limit in the manifest. Reachable from outside only if the router forwards 443 | `deploy/family-ingress.yaml`:2-23, `deploy/README.md`:9 |
| Public side (Cloudflare tunnel) | Update files only, any other path 404. It cannot reach the family server | `deploy/cloudflared-config.yaml`:7-10, `deploy/network-policy.yaml`:43-81 |
| As written in the deploy notes | Away, a laptop gets updates but cannot send pictures if the family host is home only. Reaching home from outside is not decided | `deploy/README.md`:15 |
| Joining | Needs the server. `pair` is cut off after 20 s. Words: "The server did not answer. Check the address and that the laptop is online." | worker:216, worker:277 |

DOCUMENTED (`INSTALL.md`:146): "The laptop must be on the home Wi-Fi, unless you have made the family address reachable from outside."

## 2. Every call, its time limit, and who starts it

| Call | Limit | Started by | Where |
|---|---|---|---|
| `heartbeat` | 20 s | Each minute | send:45 |
| `sendGaps` | 20 s | After a heartbeat that worked | send:133 |
| `sendMinute` | 120 s each | The same | send:86 |
| `sendPageWords` (T) | 60 s | The same, last | send:114 |
| `checkIn` | wait + 20 s: 20 s or 45 s | Tick each 30 s, browser start or install, an alarm at the next change, a page in use after 25 s of no talk | link:116, ew:233-234, ew:247, ew:321, ew:330-332 |
| `sendCounted`, `sendClaims`, `ask` | 20 s each | Inside a talk, before `checkIn` | link:62, link:84, link:104 |
| `myRules` | 20 s | A `checkIn` reply with newer rules | link:142-144, link:179 |
| `myDay`, pictures (child's page) | 20 s | Page open: each 60 s and on showing | day:17, day:47, child-page:90-91 |

`checkIn`, counted time, claims, asks and words are T only.

## 3. Each minute with the server out of reach

| Step | L | T | Where |
|---|---|---|---|
| Picture taken and kept | Yes | Yes, with copied words | worker:108-115, worker:165-169; L worker:92-99 |
| Heartbeat | Fails | Fails | worker:118 |
| Anything sent this minute | Nothing | Nothing: sending follows the heartbeat in one `try` | worker:117-129; L worker:102-112 |
| Note for a grown-up, `TypeError` or `TimeoutError` | None | None | worker:126-128 |
| Note for any other error | "Sending: ..." | The same | the same |
| Asking Chrome for an update | Not asked: it needs the heartbeat's reply | The same | worker:118-119 |
| Sign on the laptop | Stays "Pictures are on" | The same | sign:15-16 |

Not joined: no picture, no gap, nothing sent (worker:107).

### 3.1 What a bad answer counts as

| What the network does | Error the code sees | Heartbeat | Talk (T) | Where |
|---|---|---|---|---|
| DNS, TLS or connection fails | `TypeError` (GUESS: Chrome's fetch) | Silent | `away`, no trouble note | link:44 |
| No reply in the limit | `TimeoutError` (GUESS) | Silent | `away`, trouble "Talking to home: ..." | link:41-45 |
| Status 413 without our error body | `bad-request` | Note | Note | client:38 |
| Any other error status without our error body (proxy 401, 404, 502) | `internal` | Note | Trouble note | client:35-39 |
| Status 200 that is not our JSON (a sign-in page of a hotel Wi-Fi) | A parse error | Note | Trouble note | client:23 |
| Our `unauthorised` | `ApiError` | `refused` = true, sign "Pictures are not working", note | Trouble note | send:30, sign:16 |
| Our `not-found` to a talk (server older than 0.2) | `ApiError` | - | No talk again for 10 min | link:43, ew:237 |

A talk that ends `away` is not restarted by a page for 10 s (ew:238, ew:247). The half-minute tick still tries (ew:321).

## 4. What waits on the laptop

| Kept | Most | What goes first | Age limit, L | Age limit, T | Where |
|---|---|---|---|---|---|
| Minutes with pictures | 3,000 pictures or 300,000,000 base64 characters | Oldest, each leaving a 60 s "Picture lost" gap | 7 days, checked every minute | 7 days, checked only after a heartbeat that works | shelf:45, shelf:67-75; L shelf:32-52, L worker:117-122 |
| Words of pages (T) | 1,000 | Oldest. They also go with their minute | - | With their minute | shelf:42, shelf-db:56-57, shelf-db:130 |
| Gaps | No limit | - | No limit | No limit | shelf-db:92-94 |
| Times with no minute, cause not yet known (T) | 200 | Oldest | - | None | worker:153 |
| Counted time (T) | No limit in `unsent` | - | - | None | estate:32, ew:100-106 |
| Claims (T) | No limit while unsent. Sent and finished ones go after 24 h | - | - | None | claims:58 |
| Asks (T) | 30 kept, 5 waiting | Oldest | - | None | my-time:23-31 |
| Notes for a grown-up | 20 | Oldest | - | - | worker:64 |

A new gap joins the last one if the reason is the same, they are under 30 s apart (L: 45 s) and the whole stays under 6 h (worker:197-204; L gaps:39-44).

### 4.1 Waiting pictures by age

| Situation | L | T |
|---|---|---|
| Over 7 days old, no contact | Dropped at the next minute | Kept (run) |
| Over 7 days old, heartbeat works again | Already gone | Dropped before sending; note "Pictures over a week old were waiting" (send:53-54) |
| Over 7 days old, server says `unauthorised` | Dropped at the next minute | Kept until room runs out |
| Dated over 7 days ahead | Dropped (the test is the difference either way, L shelf:42) | Kept. Moved back after contact (section 7) |
| Household `keptDays` under 7 | The smaller number (L worker:119) | 7 days on the laptop. `keptDays` is only shown (shelf:45, shelf:54) |
| Browser or extension not running | Nothing is dropped | Nothing is dropped |

## 5. Sending when home answers again

Order: minute's picture (not held up), heartbeat, settle clock and age (T), gaps, minutes, words (T) (worker:117-124, send:59-71).

| Limit | Value | Where |
|---|---|---|
| One sending round | Starts no new minute after 50 s. One at a time | send:63, send:76, worker:121-124 |
| Gaps in one call | 500 | send:67 |
| Order of minutes | Fewest failed tries, then oldest | shelf:77 |
| L only: a gap dated after "now" | Held back | L send:64-66 |
| L only: whole round | Given up waiting after 5 min | L worker:26, L worker:106 |

### 5.1 One minute, by what happens

| Result of `sendMinute` | The minute | The round | Where |
|---|---|---|---|
| Accepted | Removed | Goes on | send:87 |
| Fails the shape check on the laptop | Dropped, "Did not work" gap | Goes on | send:80-84 |
| `bad-request` (also a 413) | Dropped, "Did not work" gap | Goes on | send:89-93 |
| `TypeError` | Kept in place | Ends | send:94-95 |
| `unauthorised` or `too-many` | Kept in place | Ends | send:95 |
| Anything else, a 120 s time-out included | Kept, moved behind the others | Ends at the second such in a round | send:96-98 |
| L only: `conflict` ("has not happened yet") | Kept, moved behind | Ends at the second, with no note | L send:86-92 |

### 5.2 The rest

| Item | Refused as `bad-request` | Other errors | Where |
|---|---|---|---|
| Gaps | Sent one at a time; only the bad one dropped | Kept, round ends | send:130-141 |
| Words (T) | Singly, bad one dropped. `not-found` also drops | `internal`: moved behind, ends at the second. Others: ends | send:104-127 |
| Counted time (T) | No special case: kept, talk ends, sent again | The same | link:58-69 |
| Claims (T) | Singly; then marked sent, note | Kept, talk ends | link:78-98 |
| Asks (T) | `bad-request` or `conflict`: marked sent | Kept, talk ends | link:100-109 |

### 5.3 What the server does with late things

| Item | Rule | Where |
|---|---|---|
| Minute at or before now minus `keptDays` (1 to 30) | Answered as accepted, not stored | minutes:22, `server/src/household.ts`:25 |
| Same minute id again | Accepted, not stored | minutes:22, minutes:47 |
| Minute over 10 min ahead | T: stored at the time it arrived. L: `conflict` | minutes:19-21; L minutes:20 |
| Minutes received from one laptop in 24 h | T: 4,500. L: 2,880. Then `too-many` | minutes:7, minutes:28-29; L minutes:7 |
| Gap | End cut to now + 10 min; dropped if past its days | minutes:84-86 |
| Counted minute (T) | Skipped if over 10 min ahead or past its days. The laptop removes it all the same | counted:15-17, link:63-66 |
| Claim (T) | End cut to now + 10 min; dropped if past its days | claims:15-16 |
| Ask (T) | Time cut to now; dropped if past its days | asks:24-25 |
| Picture past its days | Never shown; deleted at start and hourly | `server/src/core.ts`:14, `server/src/clean-up.ts`:12-29, family-main:27-29 |

## 6. Why a minute is missing

The "No word" row is worked out by the server, not sent by the laptop.

### 6.1 Server's "No word" (day-view:54-70, the same in L)

| Stretch with no minute and no gap | Shown |
|---|---|
| Inside the day, under 45 s | Nothing |
| Inside the day, 45 s or more | "No word" |
| The last one, up to now, under 150 s | Nothing |
| The last one, up to now, 150 s or more | "No word" |
| Before the laptop joined, after it was removed, or in the future | Nothing |

Late minutes and gaps replace "No word" when they arrive. Words: "The laptop was off, away from the internet, or not running Leftajar. Pictures may still arrive." (`parent/src/words.ts`:16).

### 6.2 Time asleep, T (worker:144-153, worker:185-194)

| Condition | Gap |
|---|---|
| Browser restarted since the last minute | None sent ("No word") |
| Our timer was found missing or stuck | None sent ("No word") |
| Under 90 s since the last minute | None |
| Steady and wall clocks agree within 30 s | "Not in use", at once, kept on the shelf |
| Otherwise (restarted worker, or clock moved) | Held. After a heartbeat: the start is re-worked with the new offset; "Not in use" if over 30 s remains. While away it is not on the shelf or the child's page |

L: asleep is where Chrome called us for nothing for over 90 s. Holes over 45 s are "Not in use" if asleep, else "Did not work". No server is needed (L gaps:9-34, L worker:139-150).

## 7. The clock while away

| Item | Value | Where |
|---|---|---|
| Minute time stamp | Laptop clock + saved offset (0 if never set) | worker:63, state:20 |
| Offset changed by a heartbeat | Only if it differs by more than 2 s | send:46-50 |
| T, after that heartbeat: waiting minutes dated after now | Each moved back by how much the clock ran ahead, never past now | send:53, shelf:56-60, shelf-db:75-79 |
| T: waiting gaps starting after now | Moved back by the same | shelf:61-65 |
| L | No moving back. Future minutes wait, or are refused | L send:45-51, L send:64-66 |
| T limits' clock, put back | Carries on from the time it had | `rules/src/clock.ts`:18-24 |
| T limits' clock, put forward | Believed, after up to 10 s of asking home | ew:92-96, ew:44 |
| T: first talk after a doubt | `checkIn` first, then counts | link:34-38 |
| T: home's time differs by over 2 s | Home wins. Unsent counts and notes dated ahead are laid on the last free minutes before now; claims move back | link:123-129, `rules/src/minutes.ts`:44-55, link:147-158 |

## 8. Limits while away (T only. L has none)

The laptop decides from what it last saved. Nothing saved expires for being old.

| Input | While away | Where |
|---|---|---|
| Rules never received | No limits: nothing counted, shut or warned | judge:54, network:37 |
| Rules held | Used for ever. A set with a later `startsOn` already held takes over on its day | judge:27, `contract/src/rules.ts`:88-89 |
| Rules changed at home | Not known until a talk works | link:142 |
| Time used | Home's last figure for today plus this laptop's own minutes not yet in it | judge:28, `rules/src/minutes.ts`:96-101 |
| A new day (turns at 04:00, household zone) | Starts at zero used, so the full plan | `contract/src/times.ts`:11, 25-28; `rules/src/minutes.ts`:97-98 |
| Two laptops, both away | Each counts only its own since home last spoke | `rules/src/minutes.ts`:96-101 |
| Once home has both | A real minute costs at most 60 s over all laptops | used:17-31 |
| Orders already received ("give", "stop", "open") | Apply for their own times | judge:42, case:29 |
| Orders pressed while away | Not received. One that has ended by the next talk is never sent | orders:78-80 |
| Ticks and fun minutes | One look costs at most 60 s, so sleep costs at most a minute | `rules/src/minutes.ts`:8, 18 |
| Homework and help | No server needed | case:76, judge:53 |

### 8.1 Asking while away (more in `20-code.md`)

| Case | Outcome | Where |
|---|---|---|
| Ask pressed | Saved. "Asked. The answer will pop up here." | ew:266, ew:304-308 |
| Child's page, not sent | "Not sent yet. It goes when this laptop is back in touch with home. You can go and ask." | child-now:181 |
| Time ask, the play day ends first | No longer waiting; may ask again. Still sent later | my-time:10, link:103 |
| Site ask | Waiting for 7 days | my-time:6, my-time:10 |
| Five already waiting, or the same one | "A lot of questions are waiting already." / "You have asked already..." | my-time:28-30 |
| Answer given at home while away | Sent on any check-in for 7 days | asks:13, asks:80-81 |

## 9. Updates while away

| Item | L | T | Where |
|---|---|---|---|
| Update files | Public host, reachable from anywhere the tunnel is | The same | section 1 |
| Extension asks Chrome to look | Only after a heartbeat, at most once an hour per version, waits 10 s | The same | update:10, update:17-28 |
| Chrome's own checks | Not controlled by us (GUESS: about every five hours, from update:6) | The same | |
| Downloaded update, under 1 h, child active in last 60 s | Waits | Waits | update:41-42; L update:40-41 |
| Under 24 h, a timed page in use or typed words | - | Waits | update:43-44, ew:337-345 |
| Restart for the same version failed | Not again for 24 h | The same | update:40 |

## 10. What the child sees when home does not answer

| Case | Words | Where |
|---|---|---|
| "My pictures", over 1.5 s with no day yet | "Home is slow to answer. It is not your fault." + "These are the newest ones still waiting to go home." | child-page:52-64 |
| Call failed | "We cannot get your pictures right now. It is not your fault." and "Try again" | child-page:70-75 |
| `unauthorised` | "This laptop is not joined up any more. Please tell a grown-up." | child-page:73-74 |
| What is shown | Newest 30 waiting minutes and up to 500 unsent gaps, only if `keptDays` is known and at least one minute waits | day:21-40 |
| Time zone used | L: the household's if saved, else the laptop's. T: the laptop's | L day:27; day:28 |
| A day from home already up | Stays | child-page:53 |
| Time left (T) | Drawn from the laptop, without waiting for home | child-page:61 |

## 11. What the parent sees: laptop away

| Condition | Shown | Where |
|---|---|---|
| Last heard under 150 s | "just now" | `parent/src/times.ts`:30-32 |
| Under 1 h | "N min ago" | `parent/src/times.ts`:33 |
| Older | "at HH:MM", with the day if not today | `parent/src/times.ts`:34-35 |
| Never heard | "Not heard from yet" | parent-page:199 |
| More than 1 minute waiting at the last heartbeat | "Still to arrive" | parent-page:215 |
| `picturesFailing` at the last heartbeat (10 in a row) | "Pictures have not worked for at least ten minutes..." | send:14, parent-page:211 |
| T: last check-in over 5 min ago | "Counted up to HH:MM" | cards:38-44 |
| T: a press the laptop has not had | "Not on the laptop yet" / "waiting for the laptop" | cards:41-47, say:59 |
| T: its time passed unheard | "too late, the laptop never heard" | `contract/src/orders.ts`:59-62, say:62 |
| T: page watches for arrival | Each 4 s for 2 min after a press, then each 60 s | control:90-101, parent-page:24 |

No code here sends an alert for silence of any length, and the server may call nobody (`deploy/network-policy.yaml`:22).

## 12. What the parent sees: parent away

| Condition | Outcome | Where |
|---|---|---|
| Opening the page, home not reachable | "Cannot reach home. The server at home did not answer. It may be off, or this phone may be offline." and "Try again" | parent-page:38-45 |
| Already open, a refresh fails | Old view stays, "Cannot reach home. This is how things were at HH:MM." Retried each 60 s while visible, and on showing | parent-page:109-118, parent-page:174 |
| Sign-in fails for no answer | "The server at home did not answer. Try again." | parent-page:66-70 |
| Sign-in lasts | 30 days from signing in | `server/src/sign-in.ts`:8, 33 |
| Sign out with no server | Shown as "Cannot reach home"; the cookie stays | parent-page:138 |
| T: a press with no answer | "This may not have got through." and "Try again", with the same id | `parent/src/sender.ts`:13-39 |

## 13. Runs

All, `--maxWorkers=1`, 23 December. All passed. They use a stand-in Chrome and, for the shelf, a memory shelf, not IndexedDB.

| Folder | Files under `extension/test/` | Tests |
|---|---|---|
| T | `worker.test.ts`, `enforce/home.test.ts` | 37 |
| T | `mended.test.ts`, `parts.test.ts` | 13 |
| L | `worker.test.ts`, `minutes.test.ts` | 49 |

"(run)" in 4.1 rests on `shelf-spec.ts`:66-69 and `mended.test.ts`:39-65. Offline keeping and later sending: `worker.test.ts`:296 (T), :319 (L). Enforcing alone and reporting on return: `enforce/home.test.ts`:37.

Not tried: a real Chrome, a real network change, a sign-in page on a public Wi-Fi, a real deployment.

## 14. Short names

| Short | File |
|---|---|
| send, worker, state, shelf, address, sign, update, day | `extension/src/` + name + `.ts` |
| shelf-db | `extension/src/shelf-database.ts` |
| link, ew, estate, judge, network, claims, my-time | `extension/src/enforce/` link, worker, state, judge, network, claims, my-time |
| minutes, day-view, family-main | `server/src/` + name + `.ts` |
| counted, used, asks, orders | `server/src/control/` + name + `.ts`. Where "claims:15" sits in the server table (5.3) it is `server/src/control/claims.ts` |
| client | `contract/src/client.ts` |
| case | `rules/src/case.ts` |
| child-page, child-now, parent-page, cards, say, control | `parent/src/` + name + `.ts` |
| gaps (L) | `leftajar/extension/src/gaps.ts` |
