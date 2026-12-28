# The assembled system (prototype)

Engine C, parent page B, the extension and the home server, joined up. It runs in tests and in Chromium on a desktop computer. It has never run on a Chromebook, and it cannot start in production.

## One command

From `prototypes/`:

```sh
npm run app                  # types, tests, simulator, builds, four Chromium checks: about 9 minutes
npm run app -- --quick       # without the Chromium checks
npm run app -- --rivals      # also the engines and parent pages that were not chosen
```

It ends with a table and fails if any step failed. Skipped steps are listed as skipped.

| On its own | What it does |
|---|---|
| `node app/scripts/simulate.ts [name] [--log] [--model]` | The simulator's scenarios through the real server and the real extension worker, in a pretend Chrome |
| `npx vitest run app/test/e2e/story` | Browse, run out, homework stays open, ask, grant, obey; restart; offline and back |
| `node app/test/e2e/browser.ts` | The same story in Chromium: built extension, the served page, real server. Two minutes of free time are really played out |
| `node app/test/e2e/page.ts` | The served page when things go wrong: a forged question, a server that never answers, a double click on Sign in, signing out, a closed tab |
| `node app/test/parent/browser.ts` | The jobs on the parent page, with pictures in `shots/`. Adding a laptop is the exception: the check above does that, with a real code |
| `node app/scripts/build-parent.ts` | A practice page, `dist/practice.html`, with a pretend household |
| `node extension/scripts/build.ts "$PWD/app/src/engine/index.ts"` | The extension with this engine, in `extension/dist/` |

## Run it on this computer

Never tried with a real port.

```sh
PROTOTYPE_MODE=development PROTOTYPE_ORIGIN=http://localhost:8080 PROTOTYPE_DEV_SECRET=<32 random characters or more> \
PROTOTYPE_DATA_DIR=./data PROTOTYPE_HOUSEHOLD=./household.json node app/src/main.ts
```

The household file is described in `server/README.md`. The extension accepts only https addresses, so a real laptop needs a proxy with a certificate in front.

## What is where

| Path | Holds |
|---|---|
| `src/engine/` | The rules. Copied from `engine-c`, then changed |
| `src/parent/` | The parent page. Copied from `parent-b`, then changed. `actions.ts` is everything a parent can do, without the page |
| `src/home.ts`, `src/main.ts` | The page in front of the server, and starting both |
| `test/support/` | A house: one clock, the real server, and as many pretend laptops as wanted |

## Not real yet

- **Parent sign-in.** One shared development secret. Passkeys are not written, so production refuses to start. Nothing signs a parent out for being idle: a page left open stays signed in.
- **Telling a parent that a child has asked.** Nothing is sent. The page has to be open.
- **Pictures.** The extension takes them and the server keeps them, but this page has no way to look at them.
- **Removing a lost laptop**, and reading the audit log.
- **Idle time in the Chromium checks.** Chrome asks the real computer whether anyone is there, so those checks pretend someone is. Idle itself is only tested in the pretend Chrome.

## Known limits

- A parent can be up to about 30 seconds behind: a laptop reports its page when its held request ends.
- Offline, a wrong clock can make closing time come late, or a later day's allowance come early, until the server answers.
- Two laptops that are both offline each spend the whole allowance. "15 more minutes" after that adds what was overspent as well, or the child would get nothing. If both parents press at the same moment, both add it.
- If both parents press "15 more", the child gets 30.
- If one parent pauses and the other unpauses at the same moment, whichever the server hears second wins.
- A one-off yes beats the rules. Making the same site homework ends it at once. One for a wider site goes on for the rest of that site. Smaller parts keep their own rules and one-offs, and the page says what each will be.
- Making a free time site homework replaces its old rule. Taking it off the list does not bring that back: the page says what it will become first.
- Homework hours cannot be extended for one evening. "Just today" hours are the nearest thing.
- A request made offline keeps no expiry, so "15 more minutes" can arrive the next day. The card says when it was asked.
