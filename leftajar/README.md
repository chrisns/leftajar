# Leftajar

Pictures a child's Chromebook once a minute, so a parent can see what it is used for. The child is told, always sees a sign and the same pictures. For one household, inside its own Home Assistant. It also counts fun time, and shuts fun when it is used up. Homework is never limited unless a parent sets a time, and help sites never are. Until a parent saves limits, nothing is counted or shut.

## The parts

| Directory | What it is |
|---|---|
| `contract/` | What the others say to each other, checked when it runs, and which pages are never pictured. |
| `rules/` | Is this page open, what does a second cost, when must it stop. Pure |
| `extension/` | The Chrome extension, installed by policy. Takes pictures, queues them, shows the child their day |
| `server/` | Two Node programs. The private one joins laptops, and keeps pictures. The public one serves updates and nothing else |
| `parent/` | The parents' page, inside Home Assistant, and the child's day, which the extension shows |
| `find/` | Copies the comments shown in a Google document, lists and searches them. Off for each child until a parent turns it on |
| `release/` | Builds a new version of the extension, and sends it out |
| `proof/` | Runs all of it together |
| `home-assistant/` | Runs the server inside Home Assistant, signs the parents in, and has its page, times, controls and pictures as Home Assistant's own |

A parent's calls, below, go down Home Assistant's own connection. It knows who is signed in, and tells the server which parent asks. A laptop calls the server's own addresses, with a token that opens nothing of a parent's.

To put it on a laptop, follow [the guide](https://chrisns.github.io/leftajar/setup-plan.html). Its pages are in `../docs-site/pages/`.

## How it flows

```
 a parent ----makePairingCode--> server     a code that works once, for minutes
 laptop ------pair--------------> server     gets its own token, for one child

 each minute, on the laptop:
   in use?  no ---------------------------------> gap
   each window on show: may it be pictured? no -> place only, never why
   take, check again, queue
 laptop --sendMinute, sendGaps--> server     removed from the queue only on success
 laptop --heartbeat-------------> server     version, queue length, which Chrome
        <-- newest version, server's time, days kept

 a parent ----overview, day----> server     children, laptops, one day
 a parent ----keepPicture------> server     held past its days, and the child sees it
 a parent ----lockPictures-----> server     nobody can open it again
 laptop ------myDay-------------> server     the same day, own child only
 both --------GET picture-------> server     full or small
```

**Limits** travel in calls of their own (`contract/src/routes.ts`), so no fault in them stops a picture or an update:

```
 a parent ----saveRules, press, answerAsk, answer--> server
 laptop ------checkIn (held open), myRules----------> server     orders, rules, time used, answers
 laptop ------sendCounted, sendClaims, ask----------> server
 both --------notes, myNotes------------------------> server     what was said and counted that day
```

The laptop decides by itself from what it holds. If the server or our own code fails, homework and help stay open and fun shuts by its deadline.

**A minute** holds every window on show, each with its position and a picture or not. At most eight are pictured: the one in use, and then the others take turns. It arrives whole or not at all. With nothing pictured it is a **gap**.

**Gaps** carry one of five reasons. Every page we leave out gets the same one, `not-pictured`: help site, bank, password, new tab or still loading. Show the same words for all. A finer reason would tell a parent that a child had asked for help. The server adds a sixth, `no-word`, for time a laptop has said nothing about.

**Days** belong to the server, which knows the time zone. Laptops send moments.

## How an update reaches a laptop

This is the way from your own server, with your own key: `release/OWN-KEY.md`. From the Chrome Web Store, the store does steps 1 and 2: `release/STORE.md`.

1. `release/` writes the signed `leftajar-<version>.crx`, then `release.json` beside it (`Release` in the contract), in a folder for each group of laptops: `trial`, `child-1`, `child-2`.
2. The public server builds `update.xml` from `release.json`. The private one gives the same version in each heartbeat reply, from the folder that Home Assistant has for that child. That must be the folder in the laptop's policy.
3. The extension sees a newer version and asks Chrome to check. Chrome fetches it and puts it in as soon as our worker stops. While the laptop is in use we keep the worker awake, so the extension restarts itself when nobody has touched the laptop for a minute. **A busy child can hold an update back for up to an hour.** Then it goes in anyway.

The version is written once, in `extension/package.json`. The build copies it into the manifest.

**The package is public, so it never holds our server's address.** The manifest's `update_url` is an address that can never exist. Policy overrides it with `override_update_url`.

### Old laptops talk to new servers

- Update the server first.
- Both sides ignore fields they do not know.
- A new field from a laptop is optional or has a default. A reply can gain fields, not new reasons or kinds.
- Never remove, rename or tighten what is there, above all in `HeartbeatReply`: that is how an old version learns there is an update.
- `contract/test/wire/` holds what each version sends and must be able to read. Two files: `<version>.json` and `<version>.schemas.ts`. Never edit them after their release. If a call has changed since the newest pair, a test fails and says what to do. Otherwise a release needs no new files.

## Rules the contract cannot enforce

- The extension looks for password boxes as well as calling `mayPicture()`, before and after each picture.
- The extension sends no reason for a page left out, in any message or log.
- The server calls `describePage()` again. A page that fails is stored as not pictured, and the laptop is told all is well.
- The server keeps only a hash of each token. It knows no passwords: Home Assistant signs parents in, and says which of them is asking.
- The laptop keeps a minute the server refuses, whatever the reason, and tries it again behind the others until it is 7 days old: a bad server must not cost a picture. After `bad-request` it drops a gap, but not a minute. A minute from the future is a `conflict`: one of the clocks is wrong, and it is taken when its time comes.
- Neither side pictures our own server's pages, which may show another child.
- **An undo puts an older version in front of newer data.** A later version may add stored keys, stores and indexes. It must not rename or reshape one.

## Work on it

Node 22.18 or later runs the TypeScript directly: no enums, and imports end in `.ts`.

```sh
npm ci                            # install what the lock file says
npm run check                     # types, then tests
npm run typecheck -- extension    # one package
npx vitest run server             # one package
npm run browser                   # the parts that only exist in a real browser
npm run browser -- --only quick   # those that need no real minutes
npm run prove                     # all of it, on a computer left alone and unlocked
node proof/scripts/prove.ts       # only the parts together
```

`npm run prove` runs the checks, everything in `npm run browser`, `proof/scripts/prove.ts` and `proof/scripts/fresh-install.ts` (a copy of what git holds, installed with `npm ci` and again with `npm install`, then checked and built). It carries on after a failure and ends with `Everything passed` or `NOT READY`. The parts run side by side (`--together`), so it takes as long as the slowest. `npm run release`, in `release/`, runs all of it first. `prove.ts` runs the built servers, a signed package in a real browser, and the parents' page on a phone: joining, pictures arriving, the server killed for three minutes with nothing lost, a help site leaving only "Not pictured", and 0.1.1 taking over from 0.1.0. It cannot show Chrome installing or updating it by policy. It does not touch `release/` or the real key.

GitHub runs the same on Linux for each pull request and each push to main, side by side: `../.github/workflows/ci.yml`. `proof/scripts/known.ts` names the parts, and says which need real minutes to pass. Each GitHub job runs a share of one kind (`--only quick --share 2/3`), and every job fails if a kind or a share has none. All but the real minutes take about a minute. **Those decide how long it takes, about six minutes:** a computer that goes to sleep, a home that is away for three minutes and Chrome's own timer cannot be hurried. They pass at any hour: the pretend family lives where it is noon (`extension/test/noon.ts`).

`node extension/scripts/pictures.ts --keep <directory>` takes the guide's pictures of the laptop again, with a made-up child.

In a test, pass `createFetchHandler(...)` to `createClient` as `fetch`. No port is needed.

- Each package owns its directory, starts at `src/index.ts` and imports others by name. `tsconfig.json` covers what it ships, `tsconfig.tools.json` its tests and scripts.
- **Install with `npm ci`.** Only a person runs `npm install` or `npm update`, never on the day of a release, and then looks at the dates of what changed in `package-lock.json`. `.npmrc` keeps packages from running code as they install, and refuses a version under 7 days old, but only when the lock file is being changed: `npm ci` takes whatever the lock file has. To let one urgent mend past, name it: `--min-release-age-exclude=<package>`.
- A new permission in the manifest is refused by `release/src/check-package.ts` until a person adds it to the list there. Take it out of `blocked_permissions` in `../docs-site/pages/setup-policies.md` and in Google's console first, or the laptops will refuse the update.
- Write `import * as z from 'zod'`. The other form swells the extension.
- Anything unfinished must throw, and be listed. No real names, keys, family address or pictures of children in this directory. `https://leftajar.example.com`, in `release/settings.json` and the guide, stands for the real address. That goes in `release/settings.local.json`, which git ignores: copy `settings.local.example.json`. Nothing can be released without it.

## Not settled

- The record of who looked at what, and when, can only be read with `admin.mjs`. The child's own page says which parents have looked at a day, by name, and no more.
- "Not looked at yet" on a strip goes once any parent opens a picture in it. Home keeps only which pictures have been opened, never by whom or when, and deletes that with the picture. The child's own notes carry it too, as they carry all that the parents' do.
- The lists in `contract/src/private.ts` need a parent to open and check each site.
