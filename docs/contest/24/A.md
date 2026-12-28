# Growing up: from close oversight to none

**Build nothing now. Make three moves on dates, and give the child a page of promises they can check.** Two of the moves are settings a parent changes in Google Admin. The middle one is a promise, and once limits (0.2) are in, it needs one small change to the parent page before Year 7.

23 December 2026. Code read and run is `leftajar/` (the joined 0.1). Nothing was tried on a Chromebook.
**PROVEN (run)**: a test I ran, against a stand-in Chrome or a test server. **PROVEN (read)**: seen in our code or files. **DOCUMENTED**: the maker's or publisher's page. **GUESS**: my judgement. All links were opened on 23 December 2026. "Undated" means the page showed no date.

## The ladder

| Stage | From | Pictures | Parent page | Google safety settings |
|---|---|---|---|---|
| **1. Watched** | Now | One a minute, kept 7 days | Either parent, any time | On |
| **2. Page shut** | 1 November of Year 7 | The same | Not opened, except for the three reasons below | On |
| **3. Off** | 1 September of Year 9 | **None** | Nothing of theirs on it | On |
| **4. Nothing of ours** | 16th birthday at the latest | None | Nothing of theirs on it | **Off** |

**The dates (England).** Born September to December of year Y: Year 9 starts 1 September of Y+14. Born January to August: Y+13. Year 7 is two years earlier. Year 9 is ages 13 to 14 ([gov.uk](https://www.gov.uk/national-curriculum), undated, DOCUMENTED). A parent writes the real dates in. Each child has their own. The stages are the same for every child.

The choice of Year 7 and Year 9 is a **GUESS**. I know of no study that gives an age. A known date is fairer than "when you're ready". Do not call it science.

## Exact behaviour

### Stage 1: watched (now)

Leftajar as built. The child sees the same days and pictures as a parent (PROVEN (read): `server/src/handlers.ts`, `myDay` and `day` call one `dayView`). Once a month, 10 minutes, a parent and child read the record of looks together:

```
node admin.mjs record 31
```

It prints time, who, what was opened, which child and which day. PROVEN (run, GROW4). This needs each parent to sign in under their own name.

From 0.2, loosen one limit each 1 September, in this order: more minutes the child spends by their own choice (`trustMinutes`), then more open sites, then a later closing time. Bedtime goes last. All three are settings already in the 0.2 rules (PROVEN (read): `leftajar-next/contract/src/rules.ts`: `trustMinutes`, `sites`, `funCloses`, `laptopCloses`), so no new code. There is no weekly total: the child plans a week on paper.

### Stage 2: page shut (Year 7, after the first half term)

Pictures are still taken and still deleted after 7 days. **A parent does not open a child's day or pictures** unless:

1. somebody may be threatening, bullying or pressing them, or asking them for pictures or money;
2. a parent fears they are being hurt, or may hurt themselves;
3. the child asks.

The child is told the same day, unless telling them could put them in danger. Then ask the NSPCC or police, not the software.

**Today, any visit to the page is a look.** The page fetches today for every child as soon as it opens and puts their latest picture at the top (PROVEN (read): `leftajar/parent/src/parent-page.ts`, `refresh(true)` calls `day` per child, `nowCard` draws the picture). The server writes that down as `opened-day` (PROVEN (run, GROW4), for the server's half). The 0.2 page does the same and then reads each child's notes too (PROVEN (read): `leftajar-next/trial/parent/src/parent-page.ts`, `refresh`; `control.ts` calls `notes`).

So there are two cases:

- **Without limits (0.1):** the promise is "we do not open the page at all". No code.
- **With limits (0.2), which a child in Year 7 may have:** parents must open the page to answer a request or change a rule. "Page shut" then cannot be kept as built. **The one change, and a condition of stage 2:** the page reads a child's day, pictures and notes only when a parent chooses that child. Requests and rules stay on the front. Build it in the summer before any child's Year 7, not now. Its test: open the page, answer a request, run `record`, see `answered-ask` and no `opened-` line. If it is not built, do not tell a child stage 2 exists.

Either way the record shows whether the promise was kept: **no parent "opened" lines since the last sit-down.** A line with no reason told is a broken promise, and the parent says sorry.

**More than one child, one page.** As built, a visit for one child shows and records **all of them**. While one child is in stage 2 and another in stage 1, any look at the second also shows the first. The change above cures that too. Without it (0.1 only), the page is shut for every child until that child's pictures stop, and the others get easier years nobody chose. Making a join code means opening the page: say so first.

### Stage 3: off (1 September of Year 9)

The date does not move for marks, behaviour or an unfinished job. In this order:

1. Tell the child it is today.
2. Admin console, Chrome apps and extensions, **that child's unit**, the Leftajar row: **Block, uninstall from Chrome**. On each laptop: `chrome://policy`, Reload policies.
3. **With the child,** look: sign gone, Leftajar gone from `chrome://extensions`. Do this for every laptop. One that is not to hand has not stopped.
4. Delete what is held, since the child can no longer see it (their view lived in the extension) but a parent still could. Run once for each of the last 7 days and today, then `record`:
   `node admin.mjs forget <childId> <day>T00:00 <next day>T00:00`
   (at most one day a run; it says if a day had nothing. PROVEN (read): `server/src/admin.ts`, with tests in `server/test/keeping.test.ts` that I did not run).
5. Last, and only as tidying, `remove-laptop <id>`.

**Never do step 5 instead of step 2.** Removing a laptop at home does not stop its pictures. In my run (stand-in Chrome, the test server told to forget the laptop) it took 60 more in the next 60 minutes and held all 60 (PROVEN (run, GROW2)). That the real server refuses a removed laptop is tested in `server/test/access.test.ts` (read, not run by me). Turning the server off does not stop them either (PROVEN (read): `INSTALL.md` says so, and `extension/test/worker.test.ts`, "writes no note when home does not answer, and loses nothing").

"Removed" mode removes an installed extension ([Google, ExtensionSettings](https://support.google.com/chrome/a/answer/9867568?hl=en), undated) and local storage is cleared with it ([Chrome](https://developer.chrome.com/docs/extensions/reference/api/storage), undated). Both DOCUMENTED. That the console's "Block, uninstall" does this on our Chromebooks is a **GUESS until rehearsed**.

**What stays:** the account, its work, and the settings on the `Leftajar` unit above (no incognito, SafeSearch, blocked list, other extensions shut), because only the row on the child's unit goes. `INSTALL.md` puts them on the unit above (PROVEN (read)), and lists their reaching a child's unit beside the extension's row as **not yet seen**. This is the middle step between pictures and nothing, and it costs no work.

**What goes:** pictures and **every Leftajar limit, on the same day**, bedtime included. A house rule can take its place, such as where laptops sleep.

**An old Family Link account,** if a child has one, is a second, separate oversight. A parent may stop supervision once the child is 13; the child alone cannot until 18 ([Google](https://support.google.com/families/answer/7106787?hl=en-GB), undated, DOCUMENTED). Stop it on this date or write down why not and when. Never delete the account.

### Stage 4: nothing of ours (by 16)

- Move the managed account out of the `Leftajar` units. The safety settings go.
- The child moves their work to a personal account of their own, which no parent can reset. Keep the old accounts; do not delete them.
- Say the truth about the family-made account: a parent who runs the domain can still get into it. Only their own account is out of reach.

16 is the outer limit because the parents' exemption in the controlling behaviour offence applies only while the child **is under 16** ([Serious Crime Act 2015, s.76(3)](https://www.legislation.gov.uk/ukpga/2015/9/section/76), read 23 December 2026, DOCUMENTED). This does not mean a picture becomes a crime at 16. It means the blanket exemption ends. Not legal advice.

### Going back

Only for reason 1 or 2. Told first. Four weeks at most, the end date written on the child's page, never past 16. Putting the row back installs a Leftajar that pictures **nothing** until a code from the parent page is typed on that laptop: over 120 minutes it took 0 pictures, showed the "not set up" sign and opened the set-up page (PROVEN (run, GROW1), in our stand-in Chrome). So, given that uninstalling clears storage, it cannot quietly carry on where it left off. It is **not** proof against a parent who sits down at the child's open laptop and types a code. The sign would still show.

## The page the child keeps

Written by hand or printed, with the parents' names on it. No software holds it, because software cannot keep a promise.

| We promise | How you can check |
|---|---|
| While pictures are on there is a sign, and you can see the same pictures we can | Press the sign |
| When we look, it is written down. Ask and we will read it with you | The record, run together |
| From **____** we do not open your day or your pictures unless (the three reasons), and we tell you | No "opened" lines from us |
| On **____** the pictures stop, whatever else has happened | The sign and Leftajar have gone |
| They never come back without you seeing | The sign, and the laptop asks for a code |
| Going back is for danger, never for marks or cheek, with an end date | The date is written here |

Say what the record cannot do: it holds 90 days, and whoever runs the server could copy or change it. So: "we could cheat, and we promise not to."

Before the pictures stop, and again in Year 9: "You are never in trouble for telling us. Do not pay. Stop replying. Report Remove can help." Sextortion reports through Report Remove, a service for under-18s, were 394 in 2025. In the first half of 2026 alone, 462 were confirmed as containing abuse imagery, 95% of them from boys ([IWF, 9 October 2026](https://www.iwf.org.uk/news-media/news/record-number-of-uk-under-18s-facing-sextortion-online-as-experts-say-no-time-to-lose-on-nudity-blockers-for-teens-phones/), DOCUMENTED). Teaching this matters more than another year of laptop pictures (GUESS).

The ICO's code asks online services that let parents monitor to show the child "an obvious sign" ([standard 11](https://ico.org.uk/for-organisations/uk-gdpr-guidance-and-resources/childrens-information/childrens-code-guidance-and-resources/age-appropriate-design-a-code-of-practice-for-online-services/11-parental-controls/), undated). It is not written for a family, but it is the right floor.

## How to prove it

**Done today.** Four small tests in a throwaway copy, one process: 4 of 4 passed. They are at the end so anyone can rerun them.

| | What it showed |
|---|---|
| GROW1 | A fresh install pictures nothing until a code is typed |
| GROW2 | A laptop removed at home goes on picturing: 60 in 60 minutes |
| GROW3 | Turning screenshots off by Google policy would stop pictures but reads as a fault (below) |
| GROW4 | A parent's looks appear in `record` by name; the overview alone carries no picture, title or address |

**Still to do, with the pretend child, about an hour.** `TEST-PLAN.md` already has RE4 (row to Block) and RF3 (move units). Add to RE4:

| Step | Pass | If not |
|---|---|---|
| Block, uninstall. Reload policies | Sign and extension gone; no new minute at home for 15 minutes | Use Remove, or move the account to a unit without the row. Do not tell any child a date until one works |
| Look at `chrome://policy` | SafeSearch and the blocked list still there | Stage 3 is not a middle step; say so |
| Put the row back | "Not set up" sign, a code is asked for, nothing pictured before it | Strike the fifth promise |

**Before stage 2 is told to a child:** one parent signs in, then run `record` and see their own name on an `opened-day` line.

## What it costs

£0 and no new service or storage. No code now. Under 0.2, one change to the parent page before any child's Year 7 (size not measured; my **GUESS** is a day with its tests). One sitting of 45 minutes for the parents. Four calendar entries for each child. Ten minutes a month. Half an hour on the day pictures stop. One hour of rehearsal.

## What it gives up

- **Nothing enforces a date.** If the parents forget, pictures carry on. The guard is a child holding a page with the date on it.
- **Stage 2 is honour and a record,** not a lock. Pictures of a 12 year old are still taken every minute, and only promise keeps them unseen.
- **Under 0.1, stage 2 means nobody sees the "Pictures are having trouble" line,** which is only on the parent page. The child's own sign still shows a problem.
- **The 0.2 pages read here are a frozen trial** and are being rebuilt. Check again before building.
- **Limits end with pictures.** There is no "limits without pictures".
- **A 7 day look back is all there is.** A worry raised on day 9 finds nothing.
- **It covers Chrome on the laptop.** A phone is not touched, and by Year 9 that is probably where the risk is (GUESS).
- **0.3 message copying is not switched off by this.** There is no such switch in `leftajar/` or `leftajar-next` (PROVEN (read), text search for `copyMessages`). Another piece of work owns it. Until then, stage 2 means unread, not uncopied.

## Left out on purpose

| Idea | Why |
|---|---|
| A "pictures off, limits on" switch | A build for a date years away, on code and a Chrome that will have changed. Decide in Year 8 if the parents still want our limits then |
| Google's `DisableScreenshots` as that switch | Tempting: per unit, no code, and Chrome refuses extension screenshots ([policy, 158](https://github.com/chromium/chromium/blob/158.0.8127.138/components/policy/resources/templates/policy_definitions/Miscellaneous/DisableScreenshots.yaml), DOCUMENTED). But we count a refusal as a fault: the sign says "Leftajar has a problem. Pictures may still be taken", the parent is told pictures are failing, and the gap reads as our fault. All untrue when agreed (PROVEN (run, GROW3)). It also stops the child taking their own screenshots |
| A date inside the software | It cannot be rehearsed until years later |
| Days kept per child, or 8 days | Seven days is decided. A second number is more code and more to explain |
| Fewer or blurred pictures as a half step | A picture a minute stays. Still watched, only worse |
| A "who looked" screen for the child | `record`, read together, does it now. Build it only if the sit-downs stop happening |
| Levels, scores, quizzes, signed contracts | More machinery than a family will keep up |
| A line in the child's notice saying "this ends" | It would be the same for a child whose parents have not agreed a date. Put it on their page |

## For the parents, before any child is told a date

**A promise to a child needs every parent behind it.**

1. Do the pictures end, on 1 September of Year 9? *Suggested: yes.*
2. Do you accept that our limits end the same day? *Suggested: yes.*
3. Are the three reasons right? Change the words now, while nobody is upset.
4. Will each parent sign in under their own name?

## The tests

Put in a copy of `leftajar/` and run `npx vitest run extension/test/zz-grow.test.ts server/test/zz-grow.test.ts --maxWorkers=1`.

<details><summary>extension/test/zz-grow.test.ts</summary>

```ts
import { expect, it } from 'vitest';
import { signs } from '../src/sign.ts';
import { homework, Laptop } from './laptop.ts';

const managed = { serverUrl: 'https://home.example' };

it('GROW1 a fresh install, as after Leftajar was taken off and put back, pictures nothing until a code is typed', async () => {
  const l = new Laptop();
  l.chrome.managed.kept = managed;
  l.chrome.open(homework);
  l.boot();
  l.chrome.events.onInstalled.emit({ reason: 'install' });
  await l.worker.settled();
  await l.pass(120);
  console.log('GROW1', JSON.stringify({ captures: l.chrome.captures.length, sent: l.server.minutes.length, waiting: l.shelf.minutes.size, title: l.chrome.title, badge: l.chrome.badge, opened: l.chrome.tabs.map((t) => t.url) }));
  expect([l.chrome.captures.length, l.server.minutes.length, l.shelf.minutes.size]).toEqual([0, 0, 0]);
  expect(l.chrome.tabs.some((t) => t.url.endsWith('setup.html'))).toBe(true);
});

it('GROW2 removing the laptop at home does not stop its pictures', async () => {
  const l = await new Laptop().joined();
  l.chrome.open(homework);
  await l.pass(1);
  const [captures, sent] = [l.chrome.captures.length, l.server.minutes.length];
  l.server.places[0]!.token = 'gone';
  await l.pass(60);
  console.log('GROW2', JSON.stringify({ newCaptures: l.chrome.captures.length - captures, newAtHome: l.server.minutes.length - sent, waiting: l.shelf.minutes.size, title: l.chrome.title }));
  expect(l.chrome.captures.length - captures).toBeGreaterThanOrEqual(59);
  expect(l.server.minutes.length).toBe(sent);
  expect(l.shelf.minutes.size).toBeGreaterThanOrEqual(59);
});

it('GROW3 Chrome refusing screenshots by policy reads as a fault, not as agreed', async () => {
  const l = await new Laptop().joined();
  l.chrome.open(homework);
  await l.pass(1);
  const sent = l.server.minutes.length;
  l.server.sent.length = 0;
  l.chrome.capture = async () => { throw new Error('Taking screenshots has been disabled'); };
  await l.pass(12);
  const said = l.server.sent.join('');
  console.log('GROW3', JSON.stringify({ newMinutes: l.server.minutes.length - sent, addressSent: said.includes(homework), reasons: [...new Set([...l.server.gaps.values()].map((g) => g.reason))], picturesFailing: l.server.heartbeats.at(-1)!.picturesFailing, title: l.chrome.title }));
  expect(l.server.minutes.length).toBe(sent);
  expect(l.server.heartbeats.at(-1)!.picturesFailing).toBe(true);
  expect(l.chrome.title).toBe(signs.bad);
});
```

</details>

<details><summary>server/test/zz-grow.test.ts</summary>

```ts
import { execFileSync } from 'node:child_process';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { picturePath } from '@leftajar/contract';
import { expect, test } from 'vitest';
import { minute, minuteAt, setUp, shown, start } from './helpers.ts';

test('GROW4 a family can read who looked, and the overview shows nothing to look at', async () => {
  const { laptop, parent, dataDir, clock } = await setUp();
  const child = await laptop();
  const window = shown();
  await child.call('sendMinute', minuteAt(start, [window]));
  const alex = await parent('Alex');
  clock.now += minute;
  const overview = JSON.stringify(await alex.call('overview', {}));
  const admin = (): string => execFileSync(process.execPath, [fileURLToPath(new URL('../src/admin.ts', import.meta.url)), 'record'],
    { env: { PATH: process.env['PATH'], LEFTAJAR_DATA_DIR: dataDir }, encoding: 'utf8', stdio: ['pipe', 'pipe', 'ignore'] });
  const before = admin();
  await alex.call('day', { childId: 'juniper', localDate: null });
  await alex.get(picturePath(window.picture.id, 'small'));
  await alex.get(picturePath(window.picture.id, 'full'));
  const after = admin();
  console.log('GROW4 overview: ' + overview);
  console.log('GROW4 record:\n' + after);
  expect(overview.includes('docs.example')).toBe(false);
  expect(overview.includes(window.picture.id)).toBe(false);
  expect(before).not.toMatch(/opened-/);
  expect(after).toMatch(/parent {2}Alex {2}opened-day/);
  expect(after).toMatch(/parent {2}Alex {2}opened-small/);
  expect(after).toMatch(/parent {2}Alex {2}opened-full/);
});
```

</details>
