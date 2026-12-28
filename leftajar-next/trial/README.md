# Leftajar

> **Warning: unfinished. Do not use this with a real child, and do not put it on the internet.** It lacks protections that [0.1](../../leftajar/README.md) has, against requests from other websites and against guessing passphrases. Its own tests pass, but it has never run on a Chromebook.

Pictures a child's Chromebook once a minute, so a parent can see what it is used for. The child is told, always sees a sign and the same pictures. For one household, on its own server at home. From 0.2 it also counts fun time and shuts fun when it is used up. Homework is never limited unless a parent sets a time, and help sites never are. Until a parent saves limits, nothing is counted or shut. From 0.3 the messages shown on Google documents are copied, the words in the pictures are read at home, and both are listed for a parent to read. No AI and no alert.

## The parts

| Directory | What it is |
|---|---|
| `contract/` | What the others say to each other, checked when it runs, and which pages are never pictured. |
| `rules/` | Is this page open, what does a second cost, when must it stop. Pure |
| `find/` | Copies messages, reads pictures, lists what to look at first, guesses at school work. No clock, no storage |
| `extension/` | The Chrome extension, installed by policy. Takes pictures, queues them, shows the child their day |
| `server/` | Two Node programs. The private one joins laptops, keeps pictures and serves the parent page. The public one serves updates and nothing else |
| `parent/` | The parent's page, for a phone, and the child's day, which the extension shows |
| `release/` | Builds and signs a new version of the extension |
| `proof/` | Runs all of it together |
| `deploy/` | The server on Kubernetes |

To put it on a laptop, follow `INSTALL.md`.

## How it flows

```
 parent page --makePairingCode--> server     a code that works once, for minutes
 laptop ------pair--------------> server     gets its own token, for one child

 each minute, on the laptop:
   in use?  no ---------------------------------> gap
   each window on show: may it be pictured? no -> place only, never why
   take, check again, queue
 laptop --sendMinute, sendGaps--> server     removed from the queue only on success
 laptop --heartbeat-------------> server     version, queue length
        <-- newest version, server's time, days kept

 parent page --overview, day----> server     children, laptops, one day
 laptop ------myDay-------------> server     the same day, own child only
 both --------GET picture-------> server     full or small
```

**Limits** travel in calls of their own (`contract/src/routes.ts`), so no fault in them stops a picture or an update:

```
 parent page --saveRules, press, answerAsk, answer--> server
 laptop ------checkIn (held open), myRules----------> server     orders, rules, time used, answers
 laptop ------sendCounted, sendClaims, ask----------> server
 both --------notes, myNotes------------------------> server     what was said, counted and found that day
 laptop ------sendPageWords-------------------------> server     after the picture, and it never holds one up
 parent page --search-------------------------------> server     only if LEFTAJAR_SEARCH is on. The child sees each one
```

The laptop decides by itself from what it holds. If the server or our own code fails, homework and help stay open and fun shuts by its deadline.

**A minute** holds every window on show, each with its position and a picture or not. It arrives whole or not at all. With nothing pictured it is a **gap**.

**Gaps** carry one of five reasons. Every page we leave out gets the same one, `not-pictured`: help site, bank, password, new tab or still loading. Show the same words for all. A finer reason would tell a parent that a child had asked for help. The server adds a sixth, `no-word`, for time a laptop has said nothing about.

**Days** belong to the server, which knows the time zone. Laptops send moments.

## How an update reaches a laptop

1. `release/` writes the signed `leftajar-<version>.crx`, then `release.json` beside it (`Release` in the contract), in a folder for each group of laptops: `trial`, `child-1`, `child-2`.
2. The public server builds `update.xml` from `release.json`. The private one gives the same version in each heartbeat reply, from the folder named for that child in the household file. That must be the folder in the laptop's policy.
3. The extension sees a newer version, asks Chrome to check, and restarts into it at a quiet moment.

The version is written once, in `extension/package.json`. The build copies it into the manifest.

**The package is public, so it never holds our server's address.** The manifest's `update_url` is an address that can never exist. Policy overrides it with `override_update_url`.

### Old laptops talk to new servers

- Update the server first.
- Both sides ignore fields they do not know.
- A new field from a laptop is optional or has a default. A reply can gain fields, not new reasons or kinds.
- Never remove, rename or tighten what is there, above all in `HeartbeatReply`: that is how an old version learns there is an update.
- `contract/test/wire/` holds what each version sends and must be able to read. Add a file for each release. Never edit one afterwards.

## Rules the contract cannot enforce

- The extension looks for password boxes as well as calling `mayPicture()`, before and after each picture.
- The extension sends no reason for a page left out, in any message or log.
- The server calls `mayPicture()` again. A page that fails is stored as not pictured, and the laptop is told all is well.
- The server keeps only a hash of each token, and slows down wrong codes and passphrases.
- After `bad-request` the laptop drops the item and records a `failed` gap. After anything else it tries again.

## Work on it

Node 22.18 or later runs the TypeScript directly: no enums, and imports end in `.ts`.

```sh
npm run check                     # types, then tests
npm run typecheck -- extension    # one package
npx vitest run server             # one package
npm run evening                   # one evening, from homework to bedtime
npm run prove                     # everything together, about ten minutes, with this computer unlocked
```

`npm run evening` plays one made-up evening against the built server: homework, an unkind comment, an interest, a game running out of time, 15 minutes from the phone, an ask, and the server killed part way with no typed word lost. The sites and the document are stand-ins. About fourteen minutes, not between 22:30 and 04:00.

`npm run prove` runs the checks, then the built servers, a signed package in a real browser, and a parent's phone: joining, pictures arriving, the server killed for three minutes with nothing lost, a help site leaving only "Not pictured", and the next version taking over from this one. It cannot show Chrome installing or updating it by policy. `node proof/scripts/stage-vm.ts --out <new directory> --key <throwaway key>` makes what a ChromeOS test machine needs for that. Neither touches `release/` or the real key.

In a test, pass `createFetchHandler(...)` to `createClient` as `fetch`. No port is needed.

- Each package owns its directory, starts at `src/index.ts` and imports others by name. `tsconfig.json` covers what it ships, `tsconfig.tools.json` its tests and scripts.
- Write `import * as z from 'zod'`. The other form swells the extension.
- Anything unfinished must throw, and be listed. No real names, keys, family address or pictures of children in this directory. The update address in `release/settings.json` and `INSTALL.md` is an example.

## Not settled

- Parents and children live in the household file, and a lost laptop is removed with `admin.mjs`. Neither has a page.
- The record of who looked at what can only be read with `admin.mjs`. Neither parents nor children can see it on a page.
- The lists in `contract/src/private.ts` need a parent to open and check each site.
