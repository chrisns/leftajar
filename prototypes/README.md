# Prototypes

Throwaway code to learn how to replace Family Link on children's Chromebooks. Made for a home, not as a product. Nothing here has run on a Chromebook.

**Start with [`app/`](app/README.md):** the chosen engine and parent page joined to the extension and server. `npm run app` checks all of it.

`contract/` is the only shared code: what the laptop, server and parent page say to each other, checked at run time, and what the policy means. The rest are competing or independent experiments.

## Use it

Node 22.18 or later. Run `npm ci` first, here and in `screens/`.

| Command (from this directory) | What it does |
|---|---|
| `npx vitest run engine-a` | Tests for one directory (`src` or `test`, named `*.test.ts`) |
| `npm run typecheck -- engine-a` | Types for one directory. No name checks all |
| `npm run check:browser` | Loads an extension in the cached Chromium, with no port |
| `node sim/src/main.ts` | Node runs TypeScript directly: no build, no enums, imports end in `.ts` |

```ts
import { createFetchHandler, createClient, engineCases, exampleHousehold, type Decide } from '@prototype/contract';

const server = createFetchHandler({ handlers, identify, onInternalError });    // (Request) => Promise<Response>
const call = createClient({ origin: 'http://test.invalid', token, fetch: server });
const { policy, commands } = await call('sync', { ... });
```

In a Playwright test, answer requests with `context.route()`. Use `channel: 'chromium'` to load an extension: the headless shell cannot.

## What the policy means

An engine is one pure function, `Decide` (`contract/src/engine.ts`). `engineCases` holds answers all three must give. If this section and the cases disagree, that is a contract bug: report it.

**Order of decision. The first that applies wins.**

1. Browser page or local file (`chrome:`, `file:` and similar): allow.
2. Confidential site: allow, even when locked.
3. Find the category: a live site grant, else the most specific rule, else `defaultCategory`. Most specific means longest domain, then longest path. A live grant beats every rule, `blocked` included, because a parent said yes to it.
4. Locked: block, homework included.
5. `blocked` or `ask`: block. The child can ask for either.
6. `always`: allow. `homework`: allow in homework hours.
7. `leisure`: allow in leisure hours (or during an `hours` grant) while time is left. If both fail, the reason is the hours.

**Time**
- Homework never uses leisure time. That is the point of the project.
- Allowance is the day plan's `leisureMinutes` plus that day's `time` grants, for all the child's laptops together. Unused time does not carry over. The day ends at local midnight.
- A doubled slash in an address counts as one, so `//shorts` is `/shorts`. Each path has one spelling (`plainPath`), so a rule for `/@name` also holds for `/%40name`.
- A lasting rule added over a live one-off yes goes through `withLastingRule`, or the one-off would beat it until it ran out.
- Windows include their start and exclude their end. The calendar beats the weekday.
- "15 more minutes" after hours needs two grants: `time` and `hours`. The parent page should offer them as one button.
- A second counts once. If the tab in use is leisure, charge it. If not, but a leisure tab is playing sound, charge that tab. Otherwise the second belongs to the tab in use. Nothing counts when the child is idle and nothing is playing.
- Keep the day's running total apart from the queue waiting to upload. Uploading must never reset the limit.

**Privacy**
- A confidential page is never logged, pictured, charged, blocked, locked, or named in an acknowledgement or a server log. The laptop drops it, then the server checks again.
- Addresses lose their query and fragment before they leave the laptop. Titles are kept, so a parent can still see roughly what was searched for.
- The child can see the same day view as the parent (`myDay`) for every day that is kept, what is watched, and how long things are kept. The laptop holds the whole policy, but the popup does not list its sites and hours yet. A picture or a lock always tells the child it happened.
- Keystrokes, page text and covert modes have no message here, on purpose.

**Delivery**
- `sync` is heartbeat, policy fetch and push in one. The server may hold it for up to 25 seconds and answers at once if there is news.
- Commands repeat until acknowledged, so handle each id once. The latest lock or unlock by `issuedAt` wins, even if it is a lock that has already ended. `onceId` on `sendCommand` makes a parent's retry harmless too.
- Offline, a laptop keeps enforcing its last policy, however old. Requests and activity wait and go later. Their ids make a resend harmless.
- A device is one install of the extension in one child's profile. Its token is good for that child only: take the child from the token, never from the message.
- A screenshot command on a page that may not be pictured is acknowledged as `refused`, without saying which page.

**Server duties**
- Enrolment codes work once, expire within minutes, and are rate limited.
- Store only a hash of each token. Delete after `retentionDays`.
- Every policy change, including a grant or decision, raises `version`. A save against an old version is a `conflict`.
- Add a `grant` command or an approval to the policy, and send the laptop a `decision` command. Drop expired grants.

## Assumptions, not yet proven on a laptop

| Assumption | If wrong |
|---|---|
| Children sign in with managed accounts, so policy can force-install the extension. Family Link cannot do that | The child can remove it, and this only observes |
| Incognito, guest mode, other accounts, other extensions, Linux and Android apps are closed off by policy or owner settings, not by our code | They are ways round everything here |
| No paid device licence. Wiping the laptop, or guest mode, may stay open | The server can only notice silence (`lastSeenAt`) |
| Chrome ends an extension worker when a fetch takes over 30 seconds to answer ([Chrome docs](https://developer.chrome.com/docs/extensions/develop/concepts/service-workers/lifecycle)), hence the 25-second hold | Shorten `waitSeconds`; the messages stay the same |
| The laptop can reach the home server from elsewhere over HTTPS | Changes and grants wait until it is home |

## Left open

- **How parents sign in.** `identify` turns a token into a parent; how they get one is not designed. Do not fake it.
- **YouTube for homework.** Rules use domain and path, and every video shares one path. For now a parent can only grant the site for a while.
- **Embedded pages.** Rules judge the page in the address bar, not frames inside it.
- **Bedtime for homework.** `homeworkWindows` can close homework overnight. Juniper's never closes and Rowan's does, so both can be tried.
- **Help sites.** `helpSites` is a starter list for the parents to review, not a checked directory. On 22 December 2026 a plain request to `ceop.police.uk` was bounced through a bot check on `validate.perfdrive.com`. By these rules that hop would be blocked and logged, so hops from a help site need handling.
- Not here: removing a lost laptop, storing the policy's history, notifying parents when they are not looking.

## The example household

`exampleHousehold`: parents Alex and Sam, children Juniper (more freedom, pictures on request) and Rowan (less, no pictures). All invented. It has no tokens or codes: make those in your own tests.

## Contributing: who owns what

| Directory | Holds |
|---|---|
| `contract/` and the files at this level | The shared contract and tools. Ask before changing: everyone depends on them |
| `engine-a/`, `engine-b/`, `engine-c/` | Three independent takes on `Decide` |
| `extension/` | The Chrome extension |
| `server/` | The handlers and storage |
| `parent-a/`, `parent-b/`, `parent-c/` | Three independent parent pages |
| `sim/` | Simulated children, laptops and days |
| `app/` | The assembled system |

- Edit only your own directory. Put the entry point at `src/index.ts`. Import others by name (`@prototype/engine-a`), never by path, and add the name to your `package.json` dependencies.
- Do not run `npm install`. Need a package, or a contract change? Say so in your report. Do not copy the contract and edit the copy.
- Engines and parent pages do not read their rivals. `app/` holds copies, so the originals stay as they were judged. Independent answers are the reason there are three.
- Write from scratch. open-screen-monitor is GPL-3: ideas only, no code, rules or wording.
- Anything not real must throw, and be listed in your report. No placeholder keys, no pretend success.
- Use the example household. No real names, schools or addresses.
- Import zod as `import * as z from 'zod'`. `import { z }` made the browser bundle four times bigger.
- Test in-process, with no ports. Report failures as they are.
