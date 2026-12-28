# Update, undo and version order: what the code does

Read on 22 December 2026 from two trees, with no uncommitted change in either.

- **L** is an earlier copy of 0.1. **T** is `leftajar-next/trial/`, version 0.3.0. **LT** means both, at the same line.
- L is not simply the older one: its release tool was changed later than T's. So differences run both ways.
- "L rel:66" is line 66 of `leftajar/release/src/release.ts`. All the short names are in section 14.
- Rows are tested from the top and the first that fits wins, unless a table says "all that fit".
- **PROVEN**: every row not marked otherwise, by reading the source. **RUN**: also seen by running that tree's own release code on a made-up family in a scratch folder. **SEEN**: watched in the ChromeOS test machine, from `docs/ship-vm-run.md`, 22 December 2026, with L's code of that day. **EXPECTED**: what the code's own comments say Chrome does. Nothing here checks it.
- No release has been made: neither tree has `history.json`, `kept/` or `staged/`.

Not covered: joining, the queue (4-code.md), how gaps are named (3-code.md), what rules mean.

## 1. The six orders

| What is ordered | Form | Which wins | When an older reader meets a newer one | Section |
|---|---|---|---|---|
| Extension version | 1 to 4 numbers | Higher, part by part | Ignored, never installed downwards | 2 |
| `schema`, the laptop's settings | Whole number, now 1 in both | Higher is kept | Reads what it can | 9.5 |
| The laptop's database | L 1, T 2 | Higher is kept | L opens it as it is. T cannot open it | 9.6 |
| The server's database, `user_version` | L 1, T 3 | Higher | The server will not start | 10 |
| Family rules (T only) | Whole number, one count for each child | Highest that has started | Never fetched downwards | 11 |
| What a laptop is able to do (T only) | `0.2` and `0.3` | At or above | Told as "too old" | 12 |

## 2. Extension version numbers

### 2.1 Is it a version? (LT ver:4-7, RUN)

| Input | Accepted? |
|---|---|
| `1`, `0.1`, `0.1.0`, `1.2.3.4`, `65535` | Yes |
| Five parts, such as `1.2.3.4.5` | No |
| A leading zero, such as `01.1` | No |
| Any part over 65535 | No |
| All parts zero | No |
| Letters, a dash, a space, or nothing | No |

### 2.2 Is A newer than B? (LT ver:10-17, RUN)

Four parts are compared as numbers from the left. A missing part counts as 0. The first difference decides.

| A | B | Newer? |
|---|---|---|
| 0.10.0 | 0.9.0 | Yes |
| 0.1.0.1 | 0.1.0 | Yes |
| 1 | 0.65535 | Yes |
| 0.1 | 0.1.0 | No, they are equal |
| 0.1.0 | 0.1.0 | No |

### 2.3 The next number (L rel:52-63; T rel:38-49, RUN)

"Last" is the highest number in the history. In L it is the higher of that and the number noted beside the signing key (L rel:39-42). T keeps no such note (T rel:55).

| Asked for | Last | Outcome |
|---|---|---|
| Starts with a digit, is a version, and is newer than last | any | That number, as typed |
| Starts with a digit, is a version, equal or older | any | Refused: "not newer than" |
| Starts with a digit, is not a version | any | Refused |
| Not `patch`, `minor` or `major` (capitals and an empty word too) | any | Refused |
| `patch`, `minor` or `major` | none | The number in `extension/package.json`, unchanged, for all three words |
| `patch` | 0.1.9 | 0.1.10 |
| `patch` | 1.2.3.4 | 1.2.4 |
| `minor` | 0.1.9 | 0.2.0 |
| `major` | 0.1.9 | 1.0.0 |
| `patch` | 0.1.65535 | Refused |

An undo always takes the `patch` step from last (L rel:128; T rel:102).

## 3. The commands

| Command | With nothing after it | Reads | L | T |
|---|---|---|---|---|
| `release [step or number]` | `patch` | Section 4 | L cli:39 | T cli:38 |
| `promote <channel>` | Refused, prints the usage | Section 5 | L cli:47 | T cli:46 |
| `undo <version> [channel ...]` | Refused, prints the usage | Section 6 | L cli:48 | T cli:47 |
| `status` | Prints each channel in the settings, its version, and "the code of" for an undo | Settings and history. Not the key or the names | L cli:25-35 | T cli:24-34 |
| `restage` | Section 7.3 | The history | L cli:50-55 | T cli:49 |
| `create-key` | Refused if the settings have an extension ID, or a key is there already | Settings | L cli:56-61 | T cli:50-55 |

| How it ends | Printed | Exit code | L | T |
|---|---|---|---|---|
| Done | "ready for" and the channels, and that nothing has left this computer | 0 | L cli:19-23 | T cli:19-22 |
| Recorded but not fully staged | L: "NOT FINISHED". T: "REFUSED" | 1 | L cli:66-69 | T cli:60-63 |
| Any other error | "REFUSED" | 1 | L cli:66-69 | T cli:60-63 |

No command copies anything to a server.

### 3.1 Checked before release, promote, undo and restage

In this order. The first that fails stops it, with nothing changed. L rel:26-36, rec:19-29, rec:65-77; T rel:25-35, rec:18-28, rec:56-67. LT key:9-17.

| Check | Refused if |
|---|---|
| `baseAddress` | Not `https:`, or anything follows the name |
| `channels` | Under two, any twice, or any not 1 to 20 of a-z, 0-9 and dash |
| `extensionId` | Not 32 letters from a to p |
| `signingKey`, `neverShip` | Not text |
| `history.json` | See 3.2 |
| `baseAddress` against the history | Different from the one at the last release |
| `extensionId` against the history | Different from the one at the last release |
| Signing key file | Missing, not a plain file, any access for others, unreadable, not RSA |
| Key against `extensionId` | The key gives another ID |
| Names file | Missing, or has no line but blanks and `#` lines |

### 3.2 `history.json` is missing (RUN, but for the last two rows)

| `kept/` | Last-number note | Command | L | T |
|---|---|---|---|---|
| Empty or gone | None | release | Goes on as the first release | Goes on as the first release |
| Holds packages | None | release | Goes on as the first release (L rec:68-72) | Refused: "Restore it" (T rec:59-60) |
| Holds packages | There | release with a word | Refused: "Restore it" (L rel:44-49, rel:69) | Refused (T has no note) |
| Holds packages | There | release with a number above the note | Goes on. The history then holds that release and that channel only | Refused |
| Holds packages | There | release with a number at or below the note | Refused: "not newer" | Refused |
| Gone | There | release with a word | Refused | T has no note: goes on as the first release. After 0.1.0 and 0.1.1, with 0.1.0 in the source, it gave out **0.1.0 again** |
| Holds packages | None | promote, undo, restage | promote "Nothing has been released", undo "no version", restage writes nothing | Refused |
| Any | There | promote, undo, restage | Refused | Refused if `kept/` holds packages. If not: promote "Nothing has been released", undo "no version", restage writes nothing |

### 3.3 An older copy of `history.json` is put back (RUN)

After 0.1.0 and 0.1.1, with the history from 0.1.0 put back, then `release patch` with new code:

| Tree | Number given | Old package 0.1.1 in `kept/` |
|---|---|---|
| L | 0.1.2 (L rel:39-42) | Stays |
| T | 0.1.1 again | Written over, as the history does not list it (T rec:76) |

## 4. Release

Steps in order. L rel:66-82, rel:155-177; T rel:52-67, rel:117-138.

| Step | If it fails: number in the source | If it fails: files left | L | T |
|---|---|---|---|---|
| Choose the number | Unchanged | None | L rel:70 | T rel:55 |
| Write it into `extension/package.json` | | | L rel:71 | T rel:56 |
| Type check, then every test. L then also runs the real-browser tests | Put back | None | L wsp:24-33 | T wsp:24-31 |
| `contract`, `extension` and `server` must each have code and a test file | Put back | None | L wsp:26-29 | T wsp:26-29 |
| Build into an empty temporary folder | Put back | None | L wsp:35-43 | T wsp:33-41 |
| The build must carry the chosen number | Put back | None | L rel:75-76 | T rel:60-61 |
| Sign, read back, check the ID | Put back | None | L rel:157-159 | T rel:119-121 |
| The package check (4.1) | Put back | None | L rel:160-161 | T rel:122-123 |
| Save to `kept/` | Put back | Perhaps part of a package | L rel:168 | T rel:130 |
| Save `history.json` | Put back | The package in `kept/` | L rel:174 | T rel:135 |
| L only: note the last number beside the key | Put back, though the history has the release | Package and history | L rel:175 | none |
| Stage (section 7) | L: **stays raised**. T: **put back** | Package and history | L rel:79 | T rel:64 |

Only the first channel in the settings gets a release (L rel:77; T rel:62).

After the history could not be saved on the very first release, the same command again: L gives the same number and succeeds; T refuses with "history.json is missing" (RUN).

A release that already succeeds also prints "STILL TO DO" if `contract/test/wire/<version>.json` is missing. It is not refused. L cli:42-44; T cli:41-43.

A package file that the history lists is never written over; one it does not list is. L rec:102; T rec:76.

### 4.1 What stops a package going out (all that fit are listed)

LT chk:37-66. The same check runs on an undo, with today's rules and names, on the older code.

| Input | Stopped? |
|---|---|
| `manifest_version` is not 3 | Yes |
| Its version is not the chosen number | Yes |
| `update_url` is not the agreed address that cannot exist (LT chk:8) | Yes. The release tool always sets it first |
| The manifest holds a `key` | Yes |
| A file the manifest names is missing | Yes |
| A file is not js, css, html, json, png, svg, woff2 or txt, or is hidden | Yes |
| Our server's name, or its domain | Yes |
| A home network address, a private key, a token, a path on this computer | Yes |
| A call to `management.uninstallSelf` or `management.setEnabled` | Yes |
| The package's **own version** as a whole quoted text in any file but the version line | Yes. So code that holds `"0.2"` stops only a release numbered exactly `0.2` |
| A name on the never-ship list | Yes. The message gives its place in the list, not the name |
| No background worker in the manifest | Yes, as an error |

## 5. Promote

L rel:85-103; T rel:70-84. It never builds, never tests and never makes a number.

| Input | Outcome in L | Outcome in T |
|---|---|---|
| The history is missing | 3.2 | 3.2 |
| The channel is the first one, or not in the settings | Refused | Refused |
| Nothing has gone to the first channel | Refused | Refused |
| The channel has the same or a newer version, and `staged/` agrees | Refused: "already has" | Refused: "already has" |
| The same, but `staged/` has another version or none | Stages what the history says, and succeeds (L rel:94-97) | Refused: "already has" (T rel:77) |
| The kept package is missing, or not the one released | Refused, nothing changed | Refused, nothing changed |
| Otherwise | The channel gets the first channel's **present** version, the same bytes. Versions between are skipped | The same |

So after an undo for `child-1` alone, its number is above the first channel's, and promote refuses until the first channel has a higher one.

## 6. Undo

L rel:111-138; T rel:91-107. The older package's files go out under a new, higher number. Only the manifest's version changes. The project's tests are not run (RUN: 0 more test runs).

"Code of" a version is the version whose files it carries: itself, or for an undo the one it copied.

| Input, in this order | Outcome in L | Outcome in T |
|---|---|---|
| A named channel is not in the settings | Refused | Refused |
| The history is missing | 3.2 | 3.2 |
| The version asked for is not a version | Refused | Refused |
| It was never released. The text must match: `0.1` does not find `0.1.0` | Refused, with the list of those there have been | The same |
| No channel qualifies (6.1), but one that has this code by the history is not staged | Finishes the staging. No new number (L rel:123-127) | Refused: "No channel" (T rel:101) |
| No channel qualifies | Refused: "No channel" | The same |
| The kept package is missing or not the one released | Refused, nothing changed | The same |
| The package check (4.1) finds something | Refused, nothing changed | The same |
| Otherwise | New number, for every channel that qualifies at once. The source is set to the new number | The same |

### 6.1 Which channels does an undo reach?

Every channel in the history is looked at, even one since taken out of the settings. All must be true. L rel:119-122; T rel:97-100.

| Test | Needed |
|---|---|
| The channel's version is newer than the version asked for | Yes |
| No channel was named, or this one was | Yes |
| The channel does not already carry the same code | Yes |

Worked (RUN), first channel and `child-1` both on 0.1.2:

| Command, one after another | New number | Whose code |
|---|---|---|
| `undo 0.1.1` | 0.1.3 | 0.1.1 |
| `undo 0.1.1` again | Refused | |
| `undo 0.1.2` (undoing the undo) | 0.1.4 | 0.1.2 |
| `undo 0.1.3` | 0.1.5 | 0.1.1 |
| `undo 0.1.0 child-2`, a channel with nothing | Refused | |

An undo changes only `extension/package.json` in the source. The code there is still today's, so the next release carries it again.

## 7. Staging: the folder that is copied to the server

### 7.1 One channel, in order (L rec:125-142; T rec:90-105)

| Step | Outcome |
|---|---|
| Find the channel's version in the history | Not listed: fails |
| Read the package from `kept/` | Missing: fails. L also fails if its sha256 is wrong (L rec:91-95). T does not look here (T rec:69), but checks before promote, undo and restage |
| Write the package, then `update.xml`, then `release.json` | Each to a `.tmp` file, then renamed |
| Delete other packages | Kept: this version, and the last one in the **whole history** that is older. That may be one this channel never had |

RUN: `child-1` had 0.1.0, the first channel went to 0.1.2, then `child-1` was promoted. Its folder held 0.1.2 only. 0.1.0 was deleted.

### 7.2 One channel cannot be written (RUN)

| | L | T |
|---|---|---|
| Other channels in the same command | Each still tried (L rec:112-116) | Those later in the history's order are not tried (T rec:89-90) |
| Channels the command was not about | A failure there is a warning only (L rel:148-153) | A failure there fails the command (T rel:82, rel:136) |
| The history | Has the new version | Has the new version |
| Number in the source after a release | The new one | The old one |
| Number in the source after an undo | The new one (L rel:134-136) | The old one (T rel:104-105) |
| Same `release patch` again | Another number: 0.1.2 after a stuck 0.1.1 | The same: 0.1.2 |
| Same `promote` again | Finishes | Refused: "already has" |
| Same `undo` again | Finishes, same number | Refused: "No channel" |
| `restage` | Finishes | Finishes |

### 7.3 Restage

| | L (L rel:141-145) | T (T rel:110-115) |
|---|---|---|
| Every package is good | All channels written | All channels written |
| One is missing or swapped | The rest are written, that one is named, exit code 1 | None are written |

## 8. The servers

### 8.1 What a server takes as the newest (LT srel:24-58)

Looked at only when somebody asks. There is no timer. Requests at the same moment share one look (LT srel:57). The public and the family server each look for themselves.

| `release.json` in the folder | Offered | Log |
|---|---|---|
| Not there | Nothing. What was held is forgotten | One line |
| Same file number, size and time as last read | As before | None |
| New, and good (8.2) | The new one, **even if its number is lower**. No numbers are compared | None |
| New, and bad | The last good one held in memory, or nothing after a restart | One line for each different message. It is read again at every request until good |
| Cannot be looked at for another reason | Public: error 500. Family: nothing for that channel, and the laptop still gets its answer (L fam:59; T fam:77) | An internal error |

The one it replaced is held too, in memory only, one deep, and is lost at a restart. If the same version is copied again, "the one it replaced" becomes that same version, and the older file is no longer served (LT srel:49).

### 8.2 Good means (LT srel:60-70)

| Check | Refused with |
|---|---|
| JSON | "not JSON, or is still being copied" |
| The agreed form: ID, version, file name, sha256, least Chrome version | "not in the agreed form" |
| The package beside it can be read | "cannot be read" |
| Its sha256 matches | "does not match" |
| It begins `Cr24` and is format 3 | "not a CRX3 file" |

The server does not check the signature, or that the ID is ours. It never reads the staged `update.xml`: it writes its own, which also has the size (LT upd:46-52).

### 8.3 What the public server answers (LT upd:27-42)

| Request | Answer |
|---|---|
| `/health` | 200 |
| Not under `/update/`, no file name, or more than one folder | 404 |
| Not GET or HEAD | 405 |
| A folder that is not there, or a name not of the allowed form | 404 |
| `update.xml` and there is a release | 200, that version, not to be cached |
| `update.xml` and none | 404 |
| The package of the newest, or of the one before in memory | 200 |
| Any other file, `release.json` too | 404 |

What follows a `?` is ignored, so the answer is the same whatever version Chrome says it has.

### 8.4 What the family server tells (L fam:53-61, hand:16-19; T fam:71-79, hand:17-20)

| Who asks | Told |
|---|---|
| A joined laptop, in its heartbeat's answer | The version in the folder its **child** follows (`updates` in the household file), or null. It may be lower than the laptop's own |
| A parent's page | The highest among all the folders that any child follows |

The household file is read once, at start. The folder in the laptop's Google policy is a separate setting, and no code compares the two.

On the parent's page (L par:190-199; T par:207-215):

| Newest told | Laptop's version | Words |
|---|---|---|
| null | any | The version only |
| Higher | any | "..., [newest] is on its way" |
| Same or lower | any | "..., the newest" |

"Newest" there is the highest of all children's folders. So a child whose folder is behind another's reads "on its way" for a version their folder does not have.

## 9. On the laptop

### 9.1 Asking Chrome to look (L up:18-27; T up:20-28)

Once a minute, after a heartbeat that worked (L work:103; T work:118-119).

| Input | Outcome |
|---|---|
| Not joined | Never asks. Chrome's own check is all there is (L send:38; T send:39) |
| Server not reached, or it does not know us, or its answer cannot be read | Does not ask |
| Newest is null, the same or lower | Does not ask |
| An update is already waiting | Does not ask, even for one newer still |
| Same newest, asked 0 to under 3,600,000 ms ago | Does not ask |
| Same newest, asked "in the future" (clock put back) | Asks |
| Another newest than last asked | Asks at once |
| Otherwise | Asks |

What Chrome answers:

| Answer | Outcome |
|---|---|
| `update_available` | Nothing more. The next step waits for Chrome's own event |
| `no_update` | A note: the server has it but Chrome found none |
| `throttled` | No note, nothing shown to a parent (known: must-fix.md, item 2). Asked again an hour after |
| None in 10,000 ms, or an error | A note. Chrome may still go on looking |

L also saves the answer (L up:25). T does not.

### 9.2 Restarting into it (L up:34-44; T up:35-47)

Chrome's event stores the version and the time, over any earlier one (L up:29-31; T up:30-32).

Tried: at that event, whenever Chrome says idle or locked, and at the end of each minute (L work:84, work:114, work:239, work:241; T work:107, work:131, work:254, work:256).

| Input | L | T |
|---|---|---|
| A minute is being pictured | Not now, for up to 90,000 ms. After that it no longer holds it up (L work:39) | Not now, however long (T work:135) |
| Something is being sent | Not now. Sending is given up after 300,000 ms (L work:26, work:106) | Not now, with no limit here |
| None is waiting | Nothing | Nothing |
| We restarted for this same version under 86,400,000 ms ago, or "in the future" | Not now | Not now |
| Waited under 3,600,000 ms, and used in the last 60 s | Not now | Not now |
| T only: waited under 86,400,000 ms, and not quiet (9.3) | none | Not now |
| T only: waited under 3,600,000 ms, and "quiet" gives an error or takes 10,000 ms | none | Not now |
| Otherwise | Notes the version and time, then restarts | The same |
| That note cannot be saved | Restarts anyway (L state:86-93) | An error: a note, and no restart (T state:75-81) |

If the clock is put back while one waits, the wait counts from then as negative: under both limits.

If the worker could not start at all, it restarts at once when Chrome has an update, with none of these tests (L work:238; T work:253).

**Chrome does not need any of this.** EXPECTED and SEEN: once the worker sleeps, Chrome puts the new version in by itself, in the middle of use. The code has no way to hold that off. So the hour, and T's day, hold only while the worker stays awake.

| SEEN, version | Published to new version running |
|---|---|
| 0.1.1 | Within 97 s |
| 0.1.2, an undo | Within 142 s |
| 0.1.3 | 88 s |
| 0.1.4, no hint | Fetched at the next sign-in, running 2 s later |
| 0.1.5 | 84 s after the hint |

EXPECTED: Chrome looks by itself about every five hours, and after any look answers `throttled` for about five hours, until an update installs. Neither time was measured.

### 9.3 T only: is it quiet? (T enf:337-346)

| Input | Quiet? |
|---|---|
| The limits did not start | Yes (T idx:16) |
| A page in use has a deadline under the rules | No |
| The main frame of any open tab holds typed words | No |
| Any open tab does not answer in 2,000 ms | No |
| A tab with none of our script, or an error from it | Counts as holding none |
| Otherwise | Yes |

### 9.4 What goes and what stays through an update or an undo

| Thing | After it |
|---|---|
| Place, token, clock difference, days kept, "restarted for" | Stay |
| Pictures and gaps waiting, and in T page words | Stay, if the database opens (9.6) |
| T: rules, orders, counts, claims, questions | Stay |
| "Update waiting", "asked", window order, whether we ran before | Go (L state:122; T state:87) |
| The minute's timer | EXPECTED to go. Set again at start, due at the later of now + 1,000 ms and last minute + 60,000 ms (L work:68-79; T work:74-85) |
| The set-up page | Opens only on a first install, never on an update (L work:234-236; T work:249-251) |

### 9.5 Older code meets newer settings (after an undo)

L state:55-61, state:72-84; T state:47-53, state:60-68. `schema` is 1 in both, with no steps yet.

| What is stored | L | T |
|---|---|---|
| No `schema` | Read as it is, then marked with ours | The same |
| Lower | Each step run once, in order | The same |
| Same | Read | Read |
| Same or lower, and a part we cannot read | Starts from its empty value, and that is written over what was there, at start | The same |
| Higher | Read what fits. The number is kept | The same |
| Higher, and a part we cannot read | Starts from its empty value. **What is on the disk is left** until that part really changes | Starts from its empty value, and that is **written over** what was there, at start |
| Higher, and more inside a part than we know | Left as it is until that part changes | The extra is dropped at start |
| Whole parts we do not know | Never touched | Never touched |
| The place cannot be read | Not joined, and a note says join again | The same |
| Then joining again | All parts written, and `schema` set to ours (L state:95-99) | Changed parts written. The higher number stays (T state:71-73) |

T's limits keep their own parts, all beginning `enforce.`, with no number (T est:48). One bad item in a list is dropped alone (T est:20). If any saved rule cannot be read, all rules are set aside, the disk is left alone, and the laptop tells the server it holds rules version 0 (T est:68-71, est:78; T link:114).

**From T back to L's code:** both say `schema` 1, so it counts as "same". L has no code that reads, counts, stops or clears anything under `enforce.`. The parts stay, and a later T finds them. **From L to T:** the child's ID kept with the place is dropped at start, as T does not know it (L state:7-11; T state:6).

### 9.6 The laptop's database

L shelf:9-15, shelf:27-34; T shelf:6-13, shelf:25-40.

| On the disk | L (knows 1) | T (knows 2) |
|---|---|---|
| None | Made | Made |
| 1 | Opened | The store for page words is added |
| 2 | Opened as it is, with no upgrade (L shelf:30). Page words stay there unsent | Opened |
| 3 or more | Opened as it is | **Cannot be opened.** Every save and read of a picture fails until a newer version comes |

If the open database is wanted by a newer version, both let go of it and open it again when next needed (L shelf:43; T shelf:33).

### 9.7 Newer laptop, older server, and the other way

Both sides ignore fields they do not know (L api:15-18). T's additions, asked of L's server, get `not-found` (L han:36; T han:40).

| Case | Outcome |
|---|---|
| T laptop, L server: heartbeat, pictures, gaps | Work |
| T laptop, L server: limits and counts | `not-found`: not asked again by the usual tick for 600,000 ms, and what is held is kept (T link:42-43; T enf:237) |
| T laptop, L server: page words | Dropped (T send:120-121) |
| L laptop, T server | Works. The three optional things missing from T's join answer are allowed to be missing (L lapt:19-28) |

## 10. The server's own database

L db:41-51; T db:42-52.

| Number in the file | L's server (knows 1) | T's server (knows 3) |
|---|---|---|
| 0, new | Step 1 | Steps 1, 2 and 3 |
| 1 | Starts | Steps 2 and 3. They only add tables (T tab:8, tab:58) |
| 2 | **Will not start** | Step 3 |
| 3 | **Will not start** | Starts |
| 4 or more | Will not start | Will not start |

Each step and its number are saved together or not at all. There is no step back, and no code makes a copy first. `undo` is for the extension only: there is no such command for the server.

## 11. Family rules (T only)

### 11.1 Saving (T rules:36-50, rules:81-90)

| Input | Outcome |
|---|---|
| The rules are wrong in themselves | `bad-request`, nothing saved |
| Based on the newest version (0 if there is none) | New version: 1 + the higher of the newest and the highest any of the child's laptops says it holds |
| Based on another, but the same parent already saved the very same rules, on the same base, for the same start day | That saved one is given back. No new version |
| Based on another | `conflict` |
| A laptop says it holds 1,000,000,000 or more | That laptop is not counted |
| "Always" for a site, when tomorrow's rules are waiting | Two new versions: today's, then tomorrow's, which is the higher (T rules:53-65) |

### 11.2 Which version is in force

| Question | Answer |
|---|---|
| On a day | The highest version whose start day is that day or before (T rules:20-21; T crul:88-89) |
| What a laptop is given | That one, and the newest if it is another: at most 2 (T rules:31-34) |

### 11.3 Does a laptop fetch? (T link:112-145, link:177-192)

| Input | Outcome |
|---|---|
| Server's newest is higher than the highest held | Fetches |
| The same or lower | Does not |
| Higher, but it is the one refused last time | Does not |
| Held rules could not be read | Says it holds 0, so any version is higher |
| Fetched: none | Keeps what it has |
| Fetched: any one is wrong | Refuses all, keeps what it has, remembers the number, tells the server why |
| Fetched: all right | Replaces everything held |

While a laptop has an order it has not confirmed, or is behind and has refused nothing, the server holds its call for at most 2,000 ms, not the usual 25,000 ms at most (T chkin:15, chkin:27-28; T rou:39).

There is no undo for rules. An older set is brought back by saving it as a new version.

## 12. What a laptop is able to do (T only)

By the version in its last heartbeat or joining.

| Version | Outcome | Line |
|---|---|---|
| Below 0.2 | An order with no answer, not over: "too old". Not counted as waiting. The parent reads "too old to count or stop anything" | T ord:45-46, ord:59-63; T cards:65-66 |
| 0.2 or above (0.2.0 is the same) | An order with no answer, not over: "waiting" | T ord:62 |
| Any, answered | The answer, even if the laptop has since gone back | T ord:60 |
| Any, not answered, and over | "Too late" | T ord:61 |
| No laptop of the child at 0.3 or above | A parent's search is refused: `conflict` | T sea:20-22 |

These go by the number alone. **An undo has a higher number than the version it takes back.** So the code of 0.1 sent out as 0.3.1 counts as able to obey and to show searches, and its orders read "waiting" until they are over.

## 13. Where L and T differ, in short

| | L | T |
|---|---|---|
| Last number noted beside the key | Yes | No |
| Staging that failed can be finished by the same promote or undo | Yes | Only by restage |
| One bad channel stops the others | No | Yes |
| Browser tests before a release | Yes | No |
| Restart waits for quiet | No | Up to a day, while the worker stays awake |
| A stuck picture or sending holds up a restart | 90,000 or 300,000 ms | No limit here |
| Restarts when nothing can be saved | Yes | No |
| Unreadable newer settings | Left on the disk | Written over |
| Newer database | Opened | Not opened |
| Server's database | 1 | 3 |
| Rules versions, and tests of what a laptop is able to do | None | Yes |

## 14. Names used here, and the numbers in one place

| Number | Value | L | T |
|---|---|---|---|
| Ask again for the same version | 3,600,000 ms | L up:10 | T up:10 |
| Wait for Chrome's answer | 10,000 ms | L up:15 | T up:17 |
| Longest wait for a pause | 3,600,000 ms | L up:12 | T up:12 |
| Longest wait under typed words or a page with a deadline | 86,400,000 ms | none | T up:14 |
| No second restart for one version | 86,400,000 ms | L up:13 | T up:15 |
| "In use" for this | Input in the last 60 s | L up:41 | T up:42 |
| A stuck picture stops holding up a restart | 90,000 ms | L work:25 | none |
| Sending is given up | 300,000 ms | L work:26 | none |
| A tab may take to answer | 2,000 ms | none | T enf:344 |
| Packages kept in a staged folder | 2 | L rec:136-141 | T rec:99-104 |
| Packages a server holds for each folder | 2 | L srel:49 | T srel:49 |
| Least Chrome version | 140 | L man:5 | T man:5 |

| Short | File |
|---|---|
| rel | `release/src/release.ts` |
| rec | `release/src/records.ts` |
| cli | `release/src/cli.ts` |
| wsp | `release/src/workspace.ts` |
| key | `release/src/key.ts` |
| chk | `release/src/check-package.ts` |
| ver | `contract/src/version.ts` |
| api | `contract/src/api.ts` |
| han | `contract/src/handler.ts` |
| lapt | `contract/src/laptop.ts` |
| srel | `server/src/release.ts` |
| upd | `server/src/updates.ts` |
| fam | `server/src/family.ts` |
| hand | `server/src/handlers.ts` |
| db | `server/src/db.ts` |
| up | `extension/src/update.ts` |
| work | `extension/src/worker.ts` |
| state | `extension/src/state.ts` |
| shelf | `extension/src/shelf-database.ts` |
| send | `extension/src/send.ts` |
| man | `extension/static/manifest.json` |
| par | `parent/src/parent-page.ts` |
| idx | `extension/src/index.ts` |
| enf | `extension/src/enforce/worker.ts` |
| est | `extension/src/enforce/state.ts` |
| link | `extension/src/enforce/link.ts` |
| rules | `server/src/control/rules.ts` |
| chkin | `server/src/control/check-in.ts` |
| sea | `server/src/control/search.ts` |
| tab | `server/src/control/tables.ts` |
| crul | `contract/src/rules.ts` |
| ord | `contract/src/orders.ts` |
| rou | `contract/src/routes.ts` |
| cards | `parent/src/cards.ts` |

First 10 characters of each main file's SHA-1:

- `ece5215eae` leftajar/release/src/release.ts
- `2f0af880c2` leftajar/contract/src/version.ts
- `589e6db9c7` leftajar/release/src/cli.ts
- `3a972f5f51` leftajar/release/src/records.ts
- `2f853b502d` leftajar/server/src/release.ts
- `dddfd5230e` leftajar/server/src/family.ts
- `bcdab87370` leftajar/server/src/updates.ts
- `ce5d2f52d5` leftajar/extension/src/update.ts
- `bc4cb3cbfa` leftajar/extension/src/worker.ts
- `a659c2c7f4` leftajar/extension/src/state.ts
- `b516a4e032` leftajar/extension/src/shelf-database.ts
- `defef7f3d0` leftajar/server/src/db.ts
- `a00fd8a9f5` leftajar-next/trial/release/src/release.ts
- `2f0af880c2` leftajar-next/trial/contract/src/version.ts
- `2996b16453` leftajar-next/trial/release/src/cli.ts
- `1d9a999a38` leftajar-next/trial/release/src/records.ts
- `2f853b502d` leftajar-next/trial/server/src/release.ts
- `daf8e1cb63` leftajar-next/trial/server/src/family.ts
- `bcdab87370` leftajar-next/trial/server/src/updates.ts
- `6bcc03b2f3` leftajar-next/trial/extension/src/update.ts
- `c77005578f` leftajar-next/trial/extension/src/worker.ts
- `fe0cc42eae` leftajar-next/trial/extension/src/state.ts
- `7ff5730cb6` leftajar-next/trial/extension/src/enforce/worker.ts
- `752d6abc02` leftajar-next/trial/extension/src/enforce/state.ts
- `b4b5acce81` leftajar-next/trial/extension/src/enforce/link.ts
- `43e2a55877` leftajar-next/trial/extension/src/shelf-database.ts
- `a126728803` leftajar-next/trial/server/src/db.ts
- `d1cddfac9d` leftajar-next/trial/server/src/control/rules.ts
- `00606302b4` leftajar-next/trial/contract/src/rules.ts
- `47e0be9329` leftajar-next/trial/server/src/control/check-in.ts
- `5b95229516` leftajar-next/trial/contract/src/orders.ts
