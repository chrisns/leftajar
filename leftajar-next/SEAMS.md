# Seams: what 0.2 adds to 0.1

`contract/` holds the shapes, with tests. The other five directories only throw so far.

| Directory | Job |
|---|---|
| `rules/` | Is this page open, what does a second cost, when must it stop. Pure |
| `enforce/` | Counts, warns, shuts and asks, inside the extension |
| `control/` | The server's side of the new calls |
| `parent/` | Buttons, rules, asks and minutes, for the parent and the child |
| `find/` | Messages, marks, suggestions, what to look at |

Import from `@leftajar-next/contract`. It includes 0.1's contract, read live from `../leftajar`. `contract/src/seams.ts` says what the modules hand each other. Made-up rules are in `@leftajar-next/contract/example`. Everything is installed: do not run `npm install`. `npm run check` runs all; `npx vitest run find` runs one.

## Old and new together

0.1's calls and replies are untouched. New things travel in new calls (`contract/src/routes.ts`).

| | 0.1 server | 0.2 server |
|---|---|---|
| **0.1 laptop** | As now | Pictures and updates as now. No rules, limits or orders. The parent page must say "too old", never "waiting" |
| **0.2 laptop** | New calls get `not-found`. Pictures and updates carry on. It keeps the rules it has | Everything |

- **No rules ever received: stop nothing, count nothing.** So updating a laptop changes nothing until a parent saves rules.
- Orders come as a whole list every time. A lost reply mends itself. An unreadable order spoils only itself.
- Rules have their own call, so bad ones cannot block "stop now". The laptop checks them with `whatIsWrongWith()` and keeps the old ones if they fail.
- Never add a site kind: an older laptop could not read its rules. Add an optional field.

## 0.1 files each module changes when merged

Paths are under `leftajar/`. The list is a forecast from reading the code, not from merging it.

**contract:** `contract/src/api.ts` (spread `added` into `routes`), `contract/src/index.ts`. Copy in the new files and `wire/0.2.0.json`. Delete `v01.ts` and `bridge.ts`. Then `package.json` (workspaces) and `extension/package.json` (version 0.2.0).

At the end, `proof/scripts/prove.ts` should try 0.1 against 0.2.

**rules:** no source file. A new directory, and a dependency in `extension/package.json` and `server/package.json`.

**enforce:**
- `extension/src/worker.ts`: a faster timer, address changes, new messages. 0.1's minute must not wait for it.
- `extension/src/minute.ts`: share its "in use" test. We assume Chrome does not count a controller as input; a playing streamed game counts.
- `extension/src/state.ts`: schema 2, with a sample in `extension/test/stored/`. `extension/src/send.ts`: what is waiting. `extension/src/shelf-database.ts`: version 2, for unsent counts, claims and asks.
- `extension/src/update.ts`: no restart under half-typed work or a running game.
- `extension/src/messages.ts`, `extension/src/sign.ts`, `extension/scripts/build.ts`, `extension/static/manifest.json` (`declarativeNetRequest`, the "not open" page).
- `INSTALL.md`: homework and help sites on Google's allow list.

**control:**
- `server/src/db.ts`: a second migration.
- `server/src/family.ts`: `addedBodyLimits`. On closing, let held check-ins go: it waits for them.
- `server/src/handlers.ts`, `server/src/core.ts` (the `Did` list), `server/src/clean-up.ts`.
- `server/src/http.ts`: tell a held check-in when its laptop has gone.
- Not `server/src/household.ts`: it refuses unknown keys, so rules live in the database.

**parent:** `parent/src/parent-page.ts`, `parent/src/child-page.ts`, `parent/src/day.ts`, `parent/src/viewer.ts`, `parent/src/style.css`, `parent/src/index.ts`, `extension/src/day.ts`. In `parent/src/words.ts`, `notice()` must tell the child about time, blocking and copied messages first.

**find:**
- `extension/src/minute.ts` copies the words, after the picture and for the same page only. `extension/src/shelf-database.ts` holds them until sent.
- `server/src/db.ts`, `server/src/clean-up.ts`: words are sealed, and go with their picture.
- `server/src/family-main.ts`, `server/Dockerfile`, `deploy/family.yaml`: tesseract, and memory for it.

Several modules change `minute.ts`, `shelf-database.ts`, `db.ts` and `clean-up.ts`. Merge in this order: contract, rules, control, enforce, parent, find.

## Traps

- **Two kinds of day.** Play turns at 04:00, pictures at midnight.
- **Counts can betray a help visit.** Count nothing where `mayPicture()` says no by address. Never send what is on screen now, or a list of refused pages.
- **A picture with no words was not read.** Never show "no messages".
- **A fun page carries its own deadline,** and must act on it with our worker dead. Homework and help never have one.
- **No order closes a tab or locks the laptop.** Either could lose half-typed work.
- **A laptop can join again for another child.** Rules, orders, used time, and unsent counts, claims, asks, words and answers belong to one `deviceId`. Drop them all in `join` in `extension/src/worker.ts`, as `forgetOthers` in `extension/src/shelf.ts` does for pictures.
- 0.1 sends no "opened from" page, so `find/` cannot say "opened from Classroom".

## Set for now, for the parents to settle

| Question | Set to |
|---|---|
| For school, after trust time | Stays free, as homework has no limit. `uses-fun` is the stricter choice |
| Just finding out, after trust time | Fun time |
| A laptop that never had rules | Stops nothing. The earlier design shut fun |
| Does homework close at night? | No. A time can be set |
| May an answer take minutes? | No, give back only. If yes, at most half a day |
| Most fun rules may give | 4 hours a day, before gifts |
| Example minutes and hours | Made up |

## Not here

Keeping a picture past its days, locking one away, search, limits for one site, rollover, "ask first" weeks, moving homework's closing time for one night, single YouTube videos on an approved shelf.
