# 29. Keeping and locking a picture: what the code does

Read on 23 December 2026 from the working tree. Decision tables of what the code does. No judgement.

- **L** is an earlier copy of 0.1. **T** is `leftajar-next/trial/` (0.3.0).
- Short paths: `srv/` = `server/src/`, `ctl/` = `server/src/control/`, `ext/` = `extension/src/`, `con/` = `contract/src/`. `srv/seal:26` is line 26 of `server/src/seal.ts`. One number means L and T are the same there; "L 21 / T 22" when they differ.
- Rows are tried from the top and the first that fits wins, unless a table says otherwise.
- "Keeping" is storing a picture and how long it stays. "Locking" is the server's encryption, which the code calls sealing.
- Claims are **PROVEN by reading**. Section 10 says what was also run.
- Detail held elsewhere: every deletion rule and boundary (`5-code.md`), queue order and retry (`4-code.md`), who may see what (`10-code.md`), when a picture is taken (`1-code.md`).

## 1. Where a picture is, and in what form

| Stage | Place | Form | Where |
|---|---|---|---|
| Taken, minute not finished | Extension memory | Base64 JPEG | L `ext/minute`:94-123 |
| Waiting to be sent | Extension IndexedDB `leftajar`, stores `minutes` (pictures) and `waiting` (size and time) | The whole minute as built: base64, addresses and titles. **No encryption by our code** | `ext/shelf-database`:4, L 9-15 / T 6-13 |
| Sent | HTTPS to the server. Plain HTTP is allowed only for localhost, 127.0.0.1 or [::1] with `NODE_ENV` not `production` | As above | `srv/settings`:17, L 26-29 / T 33-36 |
| Held by the server | One file per size in `<data>/pictures/` | Sealed (section 3). File name is a new random UUID, mode 0600, folder made with 0700 | `srv/picture-files`:11-21, `srv/family` L 40-41 / T 49-50 |
| Shown to a parent or child | Browser memory | Plain JPEG. Replies carry `cache-control: private, no-store`. The page holds up to 16 full and 800 small blobs (more while still on screen) until stopped | `con/handler` L 30 / T 34, `parent/src/pictures`:5, 28-34, 55-59 |

| Sizes | Value | Where |
|---|---|---|
| Full picture | JPEG quality 60; if over 4,000,000 base64 characters, quality 30; if still over, the picture fails | L `ext/minute`:96-100, `con/laptop` L 48 |
| Small copy | 320 wide or the full width if less; quality 0.6 then 0.3; at most 60,000 characters, else none | `ext/shrink`:7-18, `con/laptop` L 48 |
| Pictures in one minute | 8 | `con/laptop` L 46 |
| All pictures of one minute | 16,000,000 characters | `con/laptop` L 48, L `ext/minute`:120-121 |
| One request | 17,000,000 bytes | `con/laptop` L 50, `srv/family` L 74-76, 97 / T 92-94, 117 |

## 2. Keeping on the laptop

### 2.1 A minute has just been made

| Input | Outcome | Where |
|---|---|---|
| Adding it takes this laptop place over 3000 pictures or 300,000,000 characters | Oldest minutes go until inside both. Each leaves a `no-room` gap of 60 s. A note: "Too many pictures were waiting, so the oldest were dropped." | `ext/shelf` L 32, 44-52 / T 45, 67-75; L `ext/worker`:161-162; T `ext/worker`:166-167 |
| L only: a minute (waiting or new) more than 7 days from the server-corrected time, **either way** | It goes too, as above. If it is the new one, it is never stored | L `ext/shelf`:41-42, 50; `ext/shelf-database` L 71-79 |
| Saving fails, L, error text contains "quota" | `no-room` gap, counts as a failed minute | L `ext/worker`:164-169 |
| Saving fails, L, any other error | `failed` gap, counts as a failed minute | L `ext/worker`:164-169 |
| Saving fails, T, any error | `no-room` gap | T `ext/worker`:170-172, 180 |
| Otherwise | Stored; picture and its record in one database transaction | `ext/shelf-database` L 51-61, 76 / T 42-52, 68 |

The counts are per laptop place (`deviceId`), not per Chromebook user store (`ext/shelf-database` L 62-64 / T 53-55).

### 2.2 Age of what waits

| Input | L | T |
|---|---|---|
| Limit | The smaller of 7 and the server's `keptDays` (7 if never told) | 7, fixed. `keptDays` is not used |
| When checked | Every minute while joined, online or not, even if the server has refused the laptop; also on each add | Only after a heartbeat the server answered |
| Offline for 30 days | Old minutes are dropped as they pass the limit | Nothing goes for age. Caps in 2.1 only |
| Server no longer knows the laptop | Still dropped for age | Heartbeat fails, so nothing goes for age |
| Not joined | No check (returns first) | No check |
| Time compared | Laptop clock plus last known server offset; distance either way | The same, but only older counts. Minutes dated ahead are first moved back by how far the clock ran ahead |
| Result | `no-room` gap; note "Some pictures waited too long to be sent, so they were dropped." | `no-room` gap; note "Pictures over a week old were waiting, so they were dropped." |
| Where | L `ext/worker`:84-85, 118-122 | T `ext/send`:53-54, `ext/shelf`:54-60, `ext/shelf-database`:72-87 |

### 2.3 When the waiting copy is removed

| Input | Outcome | Where |
|---|---|---|
| Server answers success | Removed. From then the server's copy is the only one | `ext/send` L 78-79 / T 86-87 |
| Saved minute no longer matches the shape to send | Dropped, `failed` gap, note | `ext/send` L 72-75 / T 80-83 |
| `bad-request` | Dropped, `failed` gap, note | `ext/send` L 81-85 / T 89-93 |
| Offline, `unauthorised`, `too-many` | Kept. Sending stops | `ext/send` L 86-87 / T 95 |
| Any other error (`conflict`, `internal`, timeout) | Kept, moved behind the others. The second such error in a run stops sending | `ext/send` L 88-92 / T 96-98, `ext/shelf` L 53 / T 77 |
| Laptop joins and gets a place | All waiting under **other** places is deleted, with their gaps (T: and words). L first moves the old place's items to the new one if it is the same child | L `ext/worker`:199-213; T `ext/worker`:218; `ext/shelf-database` L 123-134 / T 160-166 |

The send loop takes new minutes for 50 s (`ext/send` L 60, 68 / T 63, 76). One upload may take 120 s (L 78 / T 86).

## 3. Locking on the server

### 3.1 The key

| Input | Outcome | Where |
|---|---|---|
| `LEFTAJAR_PICTURE_KEY` missing | Server does not start: "Set LEFTAJAR_PICTURE_KEY" | `srv/family-main` L 18 / T 23, `srv/settings`:7-11 |
| Not canonical base64 of exactly 32 bytes | Does not start | `srv/seal`:15-19 |
| Database has no check row (new, or row gone) | The given key is accepted and a check row sealed with it | `srv/seal`:41-44 |
| Check row opens with the key | Starts | `srv/seal`:45 |
| Check row does not open | Does not start: "This is not the picture key this data was sealed with" | `srv/seal`:45, `srv/family` L 46 / T 64 |
| Where the key is kept | k3s Secret `family`, given as an environment variable; a second copy in a password manager is asked for in a comment | `deploy/family.yaml` L 46-50, `deploy/family.env.example`:1-3 |
| Changing the key or re-sealing old data | No command or code for it (`admin` commands: new-key, passphrase, laptops, remove-laptop, record) | `srv/admin`:12-16 |
| Key lost | Nothing held can be opened (the file says so) | `deploy/family.env.example`:2 |

### 3.2 The seal

| Part | Value | Where |
|---|---|---|
| Cipher | AES-256-GCM, 16-byte tag | `srv/seal`:26, 33 |
| Nonce | 12 random bytes, new for each sealing | `srv/seal`:25 |
| Layout | 1 byte `1`, 12 nonce, 16 tag, ciphertext. 29 bytes longer than the plain data | `srv/seal`:11-12, 28 |
| One key for | Everything sealed below; in L also the parent's "known browser" cookie | `srv/family` L 43 / T 54, L `srv/sign-in`:25-30, 59 |

| Sealed thing | Bound to (checked on opening) | Where |
|---|---|---|
| Full or small picture | `picture:<pictureId>:<size>` | `srv/picture-files`:8, 17, 30 |
| A minute: time, screens, "other app", each window's place, address, title, picture id | `minute:<laptopId>:<minuteId>` | `srv/minutes` L 12, 32-37 / T 12, 31-36 |
| Key check | `key-check` | `srv/seal`:42 |
| T: words copied from a document | `page-words:<pictureId>` | T `ctl/flags`:9, 14-15 |
| T: words read out of a picture | `picture-words:<pictureId>` | T `ctl/reading`:11, 39 |
| T: a flag's text / the family's words / a parent's search words | `flag:<id>` / `family-words` / `search:<id>` | T `ctl/flags`:27, 70, 86; `ctl/search`:12, 25 |

| Stored **not** sealed | Where |
|---|---|
| Picture id, laptop id, minute id, child id, time, the two file names | `srv/db` L 24-27 |
| Minute: laptop, id, child, time, time received | `srv/db` L 19-22 |
| Gaps: times and reason | `srv/db` L 29-32 |
| Laptops: names, version, counts, times | `srv/db` L 12-17 |
| Record of who did what: parent name or laptop id, what, child, picture id or date. No site or title | `srv/db` L 35-38, `srv/core` L 16-21 / T 16-22 |
| T: who raised a search, when; who saw a flag, when; which picture a flag is about | T `ctl/tables`:49-52, 60 |

| Opening | Outcome | Where |
|---|---|---|
| Fewer than 29 bytes, or first byte not 1 | Error "Not something we sealed" | `srv/seal`:32 |
| Changed bytes, wrong key, or file moved to another id or size | Error. A caller gets `internal` (500), "Something went wrong" | `srv/seal`:34-35, `con/handler` L 39-41 |
| File missing | `not-found` | `srv/picture-files`:26-30, `srv/handlers` L 52-53 / T 53-54 |

## 4. Accepting a minute into keeping

In order. "Success, nothing kept" makes the laptop delete its copy.

| # | Input | L outcome | T outcome |
|---|---|---|---|
| 1 | Body over 17,000,000 bytes, or wrong shape (section 1 sizes, no picture, two pictures sharing an id) | `bad-request` | `bad-request` |
| 2 | Minute dated over 10 minutes ahead of the server | `conflict`; laptop keeps it | Kept, dated at the time of arrival (pictures' `takenAt` too) |
| 3 | Dated `keptDays` x 24 h ago or more | Success, nothing kept | Same |
| 4 | Same laptop and minute id already held | Success, nothing kept | Same |
| 5 | A window's page fails the server's own check (L: also our own server's origin) | That picture is not stored; the window becomes "not pictured" | Same, without the origin and title checks |
| 6 | No picture left | A 60 s `not-pictured` gap instead | Same |
| 7 | A picture does not start `/9j/` (JPEG) | `bad-request` | `bad-request` |
| 8 | This laptop already had this many minutes received in the last 24 h | 2880: `too-many` | 4500: `too-many` |
| 9 | A picture id already used | `bad-request`; nothing of this minute kept | Same |
| 10 | Any other failure | Files written for it are removed; error | Same |
| 11 | Otherwise | Kept, success | Same |

Lines: `srv/minutes` L 19-45, 75 / T 20-44; L `con/laptop`:87-94.

Order of writing: seal; write `<uuid>.part`; flush to disk; rename; once all files are written, add the minute and picture rows in one transaction (SQLite WAL, `synchronous = FULL`); then answer (`srv/picture-files`:11-21, `srv/minutes` L 41-42 / T 40-41, `srv/db` L 44 / T 45). The folder itself is not flushed.

## 5. How long, and the end

### 5.1 The number

| `keptDays` in the household file | Outcome | Where |
|---|---|---|
| Whole number 1 to 30 | Used. The example file holds 7 | `srv/household`:24-25, `deploy/household.example.json`:3 |
| Anything else, or missing | Server does not start | `srv/household`:21, 24-25 |

A picture's age runs from its minute's time (not `takenAt`). The line is now minus `keptDays` x 86,400,000 ms (`srv/core`:14).

### 5.2 Each picture, at each read and each clean-up

| Input | Outcome | Where |
|---|---|---|
| At or before the line, asked for | `not-found`, even if the file is still there | `srv/handlers` L 48-53 / T 49-54 |
| At or before the line, clean-up runs | Files removed, then the row. The minute row goes when it has no picture left. Deleted rows are overwritten (`secure_delete`) and the write-ahead log emptied | `srv/clean-up`:15-20, 27-28; `srv/db` L 43-44 |
| T: its copied and read words | Go with the picture row | T `ctl/tables`:48, 59 |
| T: a flag about it | Deleted when past the line **and** seen by a parent. An unseen flag stays, without the picture | T `ctl/clean-up`:25-26, `ctl/flags`:75-77 |
| T: a parent's search | Deleted past the line | T `ctl/clean-up`:24 |
| Record of who opened it | 90 days | `srv/clean-up`:6, 24 |
| A file in `pictures/` that no row names | Removed at start at once; hourly if over 1 h old | `srv/picture-files`:37-45, `srv/family` L 15, 47, 88 / T 17, 65, 107 |

| Clean-up runs | Outcome if it fails | Where |
|---|---|---|
| At start, before any request is answered | Server does not start | `srv/family` L 44-51 / T 63-69 |
| Every 3,600,000 ms | Logs "Old pictures were NOT all deleted. Trying again in an hour" | `srv/family-main` L 21-23 / T 27-29 |

### 5.3 Other things that could remove or hold a picture

| Input | Outcome | Where |
|---|---|---|
| A parent wants to keep one longer | No call, column or button | `con/api` L 20-41; `srv/db` L 24-27 |
| A parent or child wants one deleted sooner | No call | As above; the only `DELETE FROM pictures` is `srv/clean-up`:17 |
| T: a picture is flagged | Same age limit as any other | T `ctl/clean-up`:12-28, `srv/clean-up`:15 |
| Laptop removed (`admin remove-laptop`) or handed to a sibling | Pictures stay until their days are up, under the first child | `srv/admin`:15, 27-31; `srv/laptops` L 42-44 |
| `keptDays` made smaller, server restarted | Older pictures go at start | `srv/family` L 47 / T 65 |
| `keptDays` made larger | Pictures not yet cleaned become readable for longer; cleaned ones are gone | `srv/core`:14 |

## 6. Who can have a picture opened

`GET /api/picture/<id>/<full|small>`.

| # | Input | Outcome | Where |
|---|---|---|---|
| 1 | Not GET | `bad-request` | `con/handler` L 46 |
| 2 | Caller unknown | Refused `unauthorised` | `con/handler` L 47, 70-73 |
| 3 | Bad id or size, no such row, past the line, another child's laptop, small asked and none made, file gone | `not-found`, "No such picture" (same words for all) | `con/handler` L 49, `srv/handlers` L 47-53 / T 48-54 |
| 4 | A parent (any child), or the laptop of that child | Written in the record first (`opened-full` / `opened-small`), then the plain JPEG | `srv/handlers` L 54-55 / T 55-56 |

| Also opens pictures or what is about them | Where |
|---|---|
| T: the server's own reading program opens every full picture inside the line, newest first, one at a time, passing it on standard input. Nothing written to disk; no line in the record. Lines naming a help service are not kept. Missing program: server runs without | T `ctl/reading`:27-45, `find/src/ocr`:1, 38-41, 71, `srv/family-main` T 18 |
| Anyone holding the data folder **and** the key | `deploy/family.env.example`:2 |

While home cannot be reached, the child's page shows the newest 30 minutes still waiting on the laptop, from the laptop's own copy, with no record line; nothing if the laptop was never told `keptDays` (`ext/day` L 20-39, 44-47 / T 20-40).

## 7. The data folder

| Input | Value | Where |
|---|---|---|
| Place | `/var/lib/leftajar` on one named node's own disk, mounted at `/data` | `deploy/family.yaml` L 100-108 |
| Folder mode | Install step makes it 700, owner 1000; `pictures/` made 0700 if absent | `deploy/README.md`:22, `srv/family` L 41 / T 50 |
| Database file | Set to 0600 at start. No mode is set by us on its `-wal` or `-shm` files | `srv/family` L 45 / T 63 |
| Second copy of the pictures | No code makes one. The README says to leave the folder out of snapshots and backups | `deploy/README.md`:22 |
| Server processes | One; the old one stops before the new one starts | `deploy/family.yaml` L 7-10 |

## 8. L and T side by side

| | L | T |
|---|---|---|
| Laptop age limit | 7 or fewer, every minute, offline too | 7, only once the server answers |
| Minute dated far ahead | Refused for now | Kept at arrival time |
| Minutes a day per laptop | 2880 | 4500 |
| Kept beside a picture | Sealed minute | Also sealed words, flags, searches |
| Server reads the picture itself | No | Yes, if `tesseract` is there |
| Sealing and server picture files | `seal`, `picture-files`, `clean-up` | The same three files, plus `ctl/clean-up` |

## 9. Outside what these tables cover

- Disk encryption of the Chromebook profile or the k3s node: nothing in this code sets or checks it.
- Screenshots or saves made by whoever views a picture.
- The Kubernetes Secret's own storage.

## 10. What was also run

Run on copies of both trees, one worker.

| Tree | Files | Result |
|---|---|---|
| L | `server/test/pictures`, `server/test/days`, `extension/test/minutes`, `extension/test/worker` | 68 of 68 passed |
| T | `server/test/pictures`, `server/test/days`, `extension/test/worker`, `extension/test/mended` | 53 of 53 passed |

These show those files pass. They were not matched row by row to the tables, so every row stays proven by reading only.
