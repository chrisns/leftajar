# Rules: saving, versions and refusal: what the code does

Read on 23 December 2026. Decision tables of what the code does. No judgement.

- **L** is an earlier copy of 0.1. **T** is `leftajar-next/trial/` (0.3.0). Paths below are inside T. Short forms: `srv/` = `server/src/control/`, `con/` = `contract/src/`, `par/` = `parent/src/`, `enf/` = `extension/src/enforce/`. `srv/rules:42` is line 42 of `srv/rules.ts`.
- Rows are tried from the top and the first that fits wins, unless a table says otherwise.
- Claims are **PROVEN by reading**. Section 11 says what was also run.
- Not repeated: what the rules do to a page (`18-code.md`), the queue and orders (`4-code.md`), joining (`6-code.md`), the clock (`13-code.md`), minutes (`15-code.md`).

## 0. L has no rules

No rules table, call, store or screen: a search for the word "rule" or "rules" in `leftajar/*/src` finds only three comments about other things (contract private pages, extension page check, release history). Everything below is T.

## 1. What a set of rules may hold

One set per child. A draft is what a parent sends. Saved rules add `childId`, `version`, `startsOn`, `savedBy`, `savedAt` (con/rules:77-84).

| Field | Allowed | Where |
|---|---|---|
| `timeZone` | A zone the platform's date formatter accepts. To be saved it must also equal the household's exactly | con/rules:49, srv/rules:77 |
| `sites` | 0 to 2000. No two with the same domain plus path | con/rules:51, 68-69 |
| Site `domain` | Up to 253 characters, lower case, at least one dot and one letter, not starting `www.` | con/sites:5-7 |
| Site `path` | null, or up to 500 characters, starts `/`, no trailing slash, no `?`, `#` or space | con/sites:8 |
| Site `kind` | school, neutral, either, play, just-play, ask, closed | con/sites:17-32 |
| `unlisted` | either, just-play, ask | con/rules:53 |
| `calendar.terms` | 0 to 20 date ranges, each `from` <= `to` | con/rules:12-14 |
| `calendar.daysOff` | 0 to 60, each a name (1 to 300 after trimming) and a range | con/rules:16 |
| `calendar.chosen` | 0 to 100 (date, day type) | con/rules:20 |
| `calendar.knownUntil` | A date | con/rules:18 |
| `days.school`, `weekend`, `holiday` | `funMinutes` whole 0 to 1440 (but see section 2: over 240 is not saved), `funOpens` a time, `laptopOpens` a time or null | con/rules:35-39 |
| `nights.beforeSchool`, `other` | `funCloses` a time, `laptopCloses` a time or null | con/rules:40-44 |
| A time | `04:00` to `23:59` | con/times:13 |
| `funOpens` against `funCloses` | All 6 pairs (3 day types x 2 nights): opens must be earlier than closes | con/rules:70-72 |
| `trustMinutes` | Whole 0 to 1440 | con/rules:59 |
| `schoolPastTrust` | stays-free, uses-fun | con/rules:61 |
| `mayTakeMinutes` | true, false | con/rules:63 |
| `warnAt` | 0 to 5 whole numbers, each 1 to 60 | con/rules:65 |
| Unknown extra fields | Dropped by the parser, not refused (`z.object`) | con/rules:48 |

## 2. Rules that are refused as wrong

The same function, `whatIsWrongWith`, runs on the parent page, on the server before saving, and on the laptop before believing (con/rules:104-115). All rows in order; the first message wins.

| # | Input | Message | Where |
|---|---|---|---|
| 1 | Any site rule whose domain is a help site, a part of one, or wide enough to contain one (such as `org.uk`), whatever its kind | "A help site can have no rule. It is always open and never recorded." | con/rules:105-106, con/sites:91-92 |
| 2 | With the built-in list plus this list, the closest rule for a never-shut address is not `school` or `neutral` | "This would shut or charge for homework: <domain><path>" | con/rules:107-112 |
| 3 | Any day type with `funMinutes` over 240 | "More than 4 hours of fun in a day" | con/rules:98, 113 |
| 4 | Otherwise | Accepted (null) | con/rules:114 |

Addresses row 2 tests (con/sites:46-52, 63):

| Domain | Addresses tested |
|---|---|
| `docs.google.com` | `/document`, `/spreadsheets`, `/presentation`, `/forms`, and each with `/d/any-document/edit` |
| `drive.google.com`, `classroom.google.com`, `accounts.google.com` | `/` |
| `google.com`, `google.co.uk` | `/search` |

| Not tested by row 2 | So |
|---|---|
| Published documents (`/document/d/e` and the like, built in as `either`) | A family rule may shut them |
| The front doors (Docs `/` and `/open`, `slides`, `sheets`, `forms.google.com`, `forms.gle`, Google front page and `/url`, `accounts.youtube.com`) | A family rule may shut them |
| One document by its own address (longer path than `/d/any-document/edit` covers) | A family rule may shut it |

The parent page runs its own help-site check first, with different words ("never noted" rather than "never recorded"), then the shared function (par/judge:78-80).

"Closest" is longest domain, then longest path; of two the same, the later, so a family rule beats a built-in of the same length (con/sites:86-89).

## 3. Saving: the server

`POST /api/saveRules` with `{ childId, basedOn, from: 'today' | 'tomorrow', draft }` (con/routes:79).

### 3.1 Checks, in order

| # | Input | Outcome | HTTP | Where |
|---|---|---|---|---|
| 1 | Declared `content-length` over 2,000,000 bytes | `bad-request` "Too big" | 400 | con/routes:96, server/src/family.ts:92-93, 120-121 |
| 2 | Not POST, or content type not `application/json` | `bad-request` | 400 | con/handler:61-63 |
| 3 | No valid session cookie (30 days; or parent removed or passphrase changed at last start) | `unauthorised` | 401 | con/handler:64, 72-78, server/src/sign-in.ts:8, 48-55 |
| 4 | Caller is a laptop | `forbidden` | 403 | con/handler:65 |
| 5 | Body not JSON, or fails the schema (section 1). A body with no declared length that runs over 2,000,000 bytes ends here too | `bad-request`: "Body is not JSON", or the schema's text | 400 | con/handler:66-68, server/src/family.ts:123-135 |
| 6 | No such child | `not-found` "No such child" | 404 | srv/rules:37, server/src/laptops.ts:9-13 |
| 7 | Time zone is not the household's, or section 2 refuses | `bad-request` with that message | 400 | srv/rules:38, 73-79 |
| 8 | Version check (3.2) | saved, the earlier save, or `conflict` | 200 or 409 | srv/rules:39-49 |

Steps inside 8 run in one `BEGIN IMMEDIATE` database transaction (server/src/db.ts:55-67). After success, that child's waiting laptops are woken (srv/control:36).

### 3.2 Version check

`newest` is the row with the highest version for this child, or none (counts as 0).

| `basedOn` = newest version | newest saved by the same parent | newest's `based_on` = `basedOn` | newest's `startsOn` = the one asked for | draft identical (as JSON text) | Outcome |
|---|---|---|---|---|---|
| yes | - | - | - | - | A new version is saved, even if nothing changed |
| no | yes | yes | yes | yes | Nothing saved. The newest is returned as success (a lost reply tried again) |
| no | any one of these is no | | | | `conflict` "Somebody has changed the rules since you opened them" |

### 3.3 Which day it starts

| `from` | `startsOn` | Where |
|---|---|---|
| `today` | The day of play now | srv/rules:40 |
| `tomorrow` | The day after it | srv/rules:40 |

A day of play runs 04:00 to 04:00 by the household's clock (con/times:11, 25-28; srv/shared:18).

### 3.4 The new version number

`version = max(newest saved, highest held) + 1` (srv/rules:81-85). "Highest held" is the largest `rules_version` in the last check-in of any laptop of that child, removed ones included, counting only values under 1,000,000,000 (srv/rules:9-10, 83-84). None: 0.

### 3.5 What is stored and recorded

| Item | Value | Where |
|---|---|---|
| Row | child, version, `based_on` as sent, `starts_on`, parent, time, and the draft sealed to `rules:<child>:<version>` | srv/rules:13, 86-87, srv/tables |
| Record line | "version N from DATE: " plus "the first", or the changed fields, counts of sites added, removed and changed kind, "the calendar", or "nothing changed". No site names or days | srv/rules:88, 92-113 |
| Old rows deleted | `saved_at` 90 days old or more, except the one in force today and the newest | srv/rules:115-120, server/src/clean-up.ts:6, srv/clean-up |
| When clean-up runs | At server start and then hourly | server/src/family.ts, server/src/family-main.ts:27 |

## 4. Which saved rules are in force

| Question | Rule | Where |
|---|---|---|
| In force on day D (server and laptop) | The **highest version** with `startsOn` <= D. Not the latest `startsOn` | srv/rules:19-20, con/rules:88-89 |
| None | Nothing is timed or shut | con/rules:87 |
| What a laptop is sent (`myRules`) and the parent page is given | Today's, and the newest if that is a different version. 0, 1 or 2 items | srv/rules:30-34, con/routes:58 |
| A `today` save while a `tomorrow` version waits | The new version is higher and starts today, so the waiting one never comes into force | follows from row 1 |
| A `tomorrow` save while another waits | The newer one replaces it from tomorrow | follows from row 1 |
| Save after 00:00 and before 04:00 | "today" is still yesterday's date | section 3.3 |

## 5. Other ways rules are changed or checked on the server

### 5.1 "Always" for a site a child asked for (`addSite`)

Reached by `answerAsk` with `says: yes`, a site to open and `until: null` (srv/asks:51-66). No `basedOn`, so never a version conflict.

| # | Input | Outcome | Where |
|---|---|---|---|
| 1 | Ask older than the kept days, or unknown | `not-found` | srv/asks:35-36 |
| 2 | Already answered by the same parent with the same answer | The first answer is returned, nothing done | srv/asks:37-42 |
| 3 | Already answered otherwise | `conflict` | srv/asks:42 |
| 4 | Site ask and no site given, or the site does not cover the page asked for | `bad-request` "A yes must open the page they asked for" | srv/asks:55 |
| 5 | Time ask with no minutes | `bad-request` | srv/asks:56 |
| 6 | No rules in force today | `conflict` "There are no rules yet for today..." | srv/asks:57-58, srv/rules:71 |
| 7 | The changed list fails section 1 (for example a 2001st site), section 2 or the zone check | `bad-request` | srv/rules:60 |
| 8 | Some other rule is still the closest for the page asked for, whatever its kind | `bad-request` "Another rule would still shut the page they asked for" | srv/rules:61 |
| 9 | Otherwise | Any rule with the same domain and path is replaced, and new version(s) saved | srv/rules:53-64 |

| Rows written by 9 | `startsOn` of each |
|---|---|
| Newest is today's (or older) | One new version, starting today |
| A later version waits, and one is in force today | Two: today's plus the site (starts today), then the waiting one plus the site (keeps its date, gets the higher number) |

The whole answer is one transaction, so a refusal at row 7 or 8 also undoes any minutes given in the same answer (srv/asks:34, 59).

### 5.2 Opening a site for a while

| Input | Outcome | Where |
|---|---|---|
| No rules in force today | `conflict` (any press, and any yes) | srv/orders:34-35, srv/asks:58 |
| Today's rules plus this site fail section 1, section 2 or the zone check | `bad-request` | srv/rules:68-70 |
| A yes "until" a time that has passed | `bad-request` "That time has passed" | srv/asks:67 |
| A yes to a site ask where, with the new order, the page would still be `closed` or `ask` | `bad-request` "Another rule would still shut the page they asked for" | srv/asks:70-76 |
| Otherwise | An order is made. **No new rules version** | srv/asks:67-77, srv/orders:50 |

## 6. Saving: the parent page

### 6.1 The three places that save

| Screen | `from` to start with | `basedOn` | Saves made | Where |
|---|---|---|---|---|
| Limits (one child) | Tomorrow (Today can be chosen) | Newest version, 0 if none | 1 | par/sheets/limits:25, 125-126 |
| Homework and other sites | Today (Tomorrow can be chosen). "Remove" is always today | Newest version, per child | 1 or 2 per chosen child (6.2) | par/sheets/sites:15, 35-37, 86 |
| Open a site, "Always" with no ask behind it | Today | Newest version | 1 or 2 | par/sheets/open-site:61 |

### 6.2 How many saves one site change needs (`siteSaves`, par/saving:17-26)

| Rules in force today | A version waiting | `from` | Saves |
|---|---|---|---|
| no | no | any | Error "Nothing is saved yet" |
| yes | no | today or tomorrow | Today's rules plus the change, with that `from` |
| yes | yes | today | Today's plus the change (`today`), then the waiting plus the change (`tomorrow`) |
| yes | yes | tomorrow | Waiting plus the change (`tomorrow`) |
| no | yes | any | Waiting plus the change (`tomorrow`) |

The second save is based on the version the first returned. Saves run one after another; if one fails, those already made stay (par/sender:24).

### 6.3 Limits screen

| Item | Behaviour | Where |
|---|---|---|
| Starting values with no rules | Fun 60 / 120 / 120 minutes (school, weekend, holiday), opens 15:30 / 08:00 / 08:00, closes 19:00 before school and 20:00 otherwise, homework never closes, 30 trust minutes, stays-free, no taking, unlisted `either`, warnings at 10 and 3, no terms, `knownUntil` today | par/saving:34-43 |
| Edits | Kept by name as changes, and applied again to whatever is newest, so another parent's save is built on | par/sheets/limits:23, par/saving:6-12 |
| Fun stepper | 0 to 240, steps of 15 | par/sheets/limits:67, 103 |
| Trust stepper | 0 to 120, steps of 5 | par/sheets/limits:74, 104 |
| Homework set to "Shuts at a time" | Starts at 20:00 before school, 20:30 otherwise | par/sheets/limits:13, 108-111 |
| Save button off | A time missing or outside 04:00 to 23:59, schema refusal, section 2 refusal, or nothing changed and rules already exist | par/sheets/limits:37-40, 90 |
| With no rules yet | Save is allowed with no changes | par/sheets/limits:90 |
| `today` while a version waits | Says "This starts everything set for tomorrow today." | par/sheets/limits:88 |
| Edits thrown away | Only after a successful save, or by "Throw away these changes". Closing keeps them | par/sheets/limits:81, 128 |

### 6.4 What a failed save does (par/sender:21-37)

| Error | State | Words | What may be done |
|---|---|---|---|
| `unauthorised` | signed out | - | Sign in |
| `conflict` | refused | Limits: "The other parent has just changed these limits. Your changes are still here, now on top of theirs. Look, then save again." Sites: "The other parent has just changed these. Nothing of yours was lost. Look, then save again." Open a site: "The rules were changed a moment ago. Look again, then press once more." | Page reloads the state; press again |
| `bad-request`, `forbidden` | refused | "Home would not do this: <message>" | Change and save |
| `not-found` | refused | "The server at home is too old for this, or it has gone. Nothing was changed." | - |
| Anything else (network, 500, 429) | lost | "This may not have got through." | Only "Try again": the same steps from the one that failed, with the same content |

A retry of a save that did arrive succeeds by row 2 of 3.2. If 04:00 passed between, `startsOn` differs and it is a `conflict`.

## 7. Getting rules to a laptop

### 7.1 Check-in

| Item | Value | Where |
|---|---|---|
| Laptop says `rulesVersion` | Highest version held; 0 if none or if the stored ones cannot be read | enf/link:114 |
| Laptop says `rulesRefused` | Its kept reason, or null | enf/link:114 |
| Server keeps | Per laptop, the last of each (reason sealed) | srv/check-in:23-25 |
| Server answers `rulesVersion` | The newest saved for that child, 0 for none. Rules are not opened | srv/check-in:33 |
| Server holds the call | Up to the laptop's wait (25 s in use, else 0). At most 2 s if the laptop has unconfirmed orders, or holds an older version and reports no refusal | srv/check-in:15, 27-28, enf/worker:233-234 |

### 7.2 Does the laptop fetch?

| Server's version > laptop's | Server's version = the one last refused | Outcome | Where |
|---|---|---|---|
| no | - | No fetch. So a server with **fewer** versions (restored or new) changes nothing on the laptop | enf/link:142 |
| yes | yes | No fetch | enf/link:142 |
| yes | no | Calls `myRules`, 20 s limit | enf/link:144, 179 |

### 7.3 What the fetch does (`fetchRules`, enf/link:177-192)

| # | Reply | Rules held | `rulesRefused` | Refused version | Where |
|---|---|---|---|---|---|
| 1 | Error answer from the server, network failure, or time-out | unchanged | unchanged | unchanged (tried again at a later check-in). Trouble "Talking to home: ..." except for network failure. `not-found` is taken as an old server: quiet for 10 minutes | enf/link:179-181, 40-45, enf/worker:237 |
| 2 | A success that cannot be parsed (fails section 1, unknown `kind`, more than 2 items, not JSON) | unchanged | "This laptop could not read them" | set to the check-in's version | enf/link:181-182 |
| 3 | Empty list | unchanged | unchanged | unchanged | enf/link:184 |
| 4 | Either item fails section 2 | unchanged, both rejected | That message, first 300 characters | set | enf/link:185-189 |
| 5 | Otherwise | **Replaced** by the reply | null | 0 | enf/link:190, enf/state:84 |

The laptop does not check the time zone against anything, that `childId` is its own, or that the new versions are higher than those held: the only gates are 7.2 and section 2. A reply that arrives after the laptop has become another child's is dropped (enf/link:187).

A refused version is remembered until a different number comes from home, or the laptop changes child. An update of the extension does not by itself clear it (enf/state:28, 86-90; enf/link:142).

### 7.4 Rules stored on the laptop

| Stored state | Rules used | Where |
|---|---|---|
| Nothing stored | None: nothing shut | enf/state:66-72 |
| Every item parses | All | enf/state:66-72 |
| Any one item does not parse | All dropped, marked broken. Family site rules that still parse are salvaged one by one, so listed homework stays open; other pages are shut (`18-code.md` 1.1 row 4) | enf/state:68-72 |
| Broken | The bad stored value is not overwritten by later saves. A good fetch replaces it | enf/state:78, 84 |
| The laptop joins as a different device | Rules, reason and refused version wiped | enf/state:86-90, enf/worker:215-221 |

Good rules have no expiry: cut off, a laptop goes on with what it holds (con/rules:76). The zone used for "today" is that of the first stored set (enf/judge:26-27).

## 8. Laptops too old for rules

| Laptop's version | Outcome | Where |
|---|---|---|
| Below 0.2 | `canObey` false. Parent page: "<laptop> is too old to count or stop anything. It takes pictures, and must update first." | con/orders:45-46, par/cards:65-66 |
| 0.2 or later | May obey | |
| A 0.2+ laptop with a server that answers `not-found` | Keeps what it holds; asks again after 10 minutes | enf/link:43, enf/worker:237 |

## 9. What the parent page shows about arrival

| Condition | Shown | Where |
|---|---|---|
| A laptop's last check-in gave a refusal, and rules are in force today | "<laptop> did not take the new limits: <reason>. It keeps the old ones." | par/cards:45 |
| Rules in force today, a laptop that can obey, no refusal, and it holds a lower version than today's | "Not on the laptop yet" | par/cards:41, 48, 61-64 |
| No rules in force today but some waiting | "<parent> set some. They start tomorrow." | par/cards:34, 67 |
| No rules in force today | "No limits". A refusal is not shown on this card | par/cards:33-35 |
| Limits screen with a waiting version | "<parent> has changed these, starting tomorrow. You are looking at tomorrow's." | par/sheets/limits:65 |

## 10. Numbers

| Limit | Value |
|---|---|
| Sites per set | 2000 |
| Body of `saveRules` | 2,000,000 bytes |
| Fun per day that will be saved or believed | 240 minutes |
| Refusal reason | 300 characters |
| Rules in one `myRules` reply | 2 |
| Old versions kept | 90 days, plus today's and the newest |
| Held versions ignored from | 1,000,000,000 |
| Fetch time-out | 20 s |
| Check-in hold | 25 s; 2 s when behind |
| Old server back-off | 10 minutes |

## 11. What was run

In `leftajar-next/trial`, on 23 December 2026: `server/test/control/rules.test.ts`, `server/test/control/mended.test.ts`, `extension/test/enforce/home.test.ts`, `contract/test/rules.test.ts`. 4 files, 37 tests, all passed. They do not cover every row above; the rest is by reading. Nothing was tried on a Chromebook.
