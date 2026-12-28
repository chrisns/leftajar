# Growing up: watching that runs out

23 December 2026. Marks: **PROVEN** = run, or read in our code, today (each says which). **DOCUMENTED** = the owner of the platform or the law says so, page read today. **GUESS** = judgement. Code means `leftajar-next/trial/`, patched in a scratch copy only. Not legal advice.

## The idea

A plan that says "a parent turns it off when the child is older" fails in the ordinary way: nobody gets round to it. So turn it round. **Watching has a last day, and stops by itself. A grown-up has to act to carry on, never to stop.**

No levels, no scores, no tests of maturity, nothing tied to behaviour. A picture a minute stays a picture a minute until the day it ends.

Each child has two dates in the household file:

```json
"pictures": { "until": "2027-08-31", "forGood": "2036-08-31" }
```

- `until`: the last day of this year's pictures.
- `forGood`: the promise told to the child. The default is the last day before Year 9 (a choice, not a research finding).

## Exact behaviour

**The file** (server refuses to start otherwise). Carrying on means editing this file and restarting the server. A laptop learns the new date the next time it reaches home.

| Rule | So that |
|---|---|
| Both dates must be there | Nobody gets open-ended watching by leaving something out |
| `until` is at most 400 days ahead | "For ever" cannot be written. Somebody decides again every year |
| `until` past `forGood`: at most 28 days ahead, and never more than 730 days past `forGood` | A real worry can bring pictures back, briefly, and, with the usual `forGood`, never into Year 11, so every child is still under 16 |

**The server.** A minute after the last day (from midnight, where the server's days of pictures already end) is accepted and thrown away, so an old laptop does not resend it for ever. The parent page shows nothing for that time, not "no word from this laptop". The heartbeat tells the laptop both moments.

**The laptop.** After the date the picture job takes no picture, looks at no page and records no gap, and the button says "Pictures have stopped, as you were told." (Limits code in the same extension was not read for this.) The heartbeat carries on. It still works with home switched off. Two protections:

- **Earlier counts at once. Later counts seven days after the laptop first hears it.** A renewal in August causes no break. A come-back waits a week on a laptop that has heard it. **The laptop shows the child nothing about that week yet, and pictures restart without a word**, so until the page is built, telling them is the parent's job.
- **It stops on its own clock only if it heard from home in the 14 days before the date.** Otherwise a child could wind the clock forward a year and end the pictures. A laptop away longer carries on locally. The server stores none of its pictures or gaps after the date, and no copied words, which need a stored picture (read `minutes.ts`, `control/flags.ts`).

**Messages** (0.3): there is **no off switch today**. The merged code copies a Google document's words when it pictures one (PROVEN, read `extension/src/minute.ts`). A planned switch still has to be built, is not in this patch, and should be off for every child. What the end date does do: no picture means no copy.

**Limits** (0.2): can outlive the pictures. Counted minutes carry a time, a class and seconds, no address or title (PROVEN, read `contract/src/pot.ts`). The two routes I found by which a page still reaches a parent are the child asking for it and pressing For school (read `asks.ts`, `claims.ts`). Limits running with pictures stopped was **not run**.

## Steps and dates

A child in Year N in 2026-27 reaches Year 9 in September of (2035 - N). England's Year 9 is age 13 to 14 ([GOV.UK][ks]).

| When | What changes | What makes it happen |
|---|---|---|
| Now | Pictures, either parent. Messages to be off | Pictures: code. Messages: not built |
| Each late July | A parent writes next 31 August, or does nothing and pictures stop. Change it by 24 August or there is a gap of up to a week | Code. The window opens about 28 July |
| Year 6 | The child sees who looked (`swarm/redteam/13.md`, Fix 4, not built) | Code, later |
| Years 7 and 8 | Looking is done together, weekly | A promise only |
| 31 August before Year 9 | Pictures end | Code |
| Year 9 | Limits only if the parents still want them. Agree an end date | Parents |
| Limits end | Move the account out of the Leftajar unit. **Then** `remove-laptop` | Parents |
| 16th birthday | The parental exception to the controlling behaviour offence in England and Wales ends ([section 76(3)][sca]). Nothing of ours should be left | Law |

**The order in the second last row matters.** Chrome uninstalls a force-installed extension when it leaves the list ([Chromium policy][cr]), and removal clears its `storage.local` ([Chrome docs][st]). Both DOCUMENTED. Unsent pictures sit in IndexedDB (read `shelf-database.ts`); that removal clears those too is a GUESS. But removing the laptop on the server **first** leaves the extension picturing into its own store (PROVEN, test below).

## "None" is more than switching us off

1. **Our software.** Above.
2. **The managed account.** Google says its administrator may see and process what is in it, messages included ([Google][mg]), and can set a new password for it ([Google][pw]). DOCUMENTED. So while the child uses it, the honest words are "we no longer look", not "we cannot". The end is their own account: 13 is the UK minimum ([Google][age]). Google's page on letting users transfer content is for Education editions ([Google][tr]); for ours, expect to download and upload files (GUESS). Delete nothing.
3. **An old Family Link account**, if a child has one, which is never deleted. Google says a child cannot end supervision without a parent's agreement before 18 ([Google][fl]). DOCUMENTED. So turning 13 ends nothing by itself: **a parent must stop supervision on the promised day**, or the child is not free of it. Put it in a calendar.
4. **Anything else** that logs: a router or DNS filter that keeps records, a phone. List them with the child and say which stay.

## The promises, and how strong each is

| Told to the child | Held by | Can a parent break it? |
|---|---|---|
| "Pictures stop on this day unless we move it" | Server and laptop | By changing the date |
| "If we move it later, it waits a week, and we tell you" | The wait: laptop. The telling: a parent | The wait: by reinstalling or changing our code. The telling: by not doing it |
| "They stop for good on this day" | A date the laptop remembers from the first time (`firstForGood`) | **Yes, by editing the file.** The laptop keeps the first date, but no page shows it yet |
| "Nobody pictures you to check you are behaving" | Nothing | Yes |

Nothing here is tamper-proof: the parents own the server, the Google console and the code. What it removes is the quiet version, where watching carries on because nobody did anything.

The child's words: "Pictures carry on until 31 August 2027. They stop for good after 31 August 2036. If a grown-up moves a date later, you will see it here for a week first." (The page that says this is not built.)

## Proof

The patch is against `leftajar-next/trial` (`patch -p1`, dry run clean) and is not included here.

**PROVEN, run 23 December** with one worker: 67 of 67 tests in six files (50 in five, then 17 in `update.test.ts`), and the type check passed for every project it lists. The whole suite, the browser tests and the limit tests were not run.

```
npx vitest run server/test/dates.test.ts extension/test/watch.test.ts extension/test/worker.test.ts server/test/pictures.test.ts server/test/process.test.ts --maxWorkers=1
npx vitest run extension/test/update.test.ts --maxWorkers=1
node scripts/typecheck.mjs
```

| New test shows | In |
|---|---|
| The dates cannot be left out, and `until` cannot be 9999 or five years ahead | `server/test/dates.test.ts` |
| The last day is kept; a minute after it is answered with success (not stored: read `minutes.ts`); the parent sees no "no word" on a later day | same |
| A laptop offline stops on the date by itself, the button says so, and nothing new arrives when it comes home | `extension/test/watch.test.ts` |
| A later date waits a week; saying it again does not restart the week | same |
| A clock a year fast does not end pictures on a laptop that has not heard from home recently | same |
| **Removing a laptop on the server leaves it picturing** (19 or more in 20 minutes; this path is not changed by the patch) | same |

The extension tests use a pretend Chrome and a pretend server. Nothing has run on a Chromebook.

The laptop's saved state gains one field, `watch`. It reads as "not yet told" when missing (read `state.ts`), so there is no schema step. The tests that start from older stored state (`update.test.ts`) pass.

**By hand, pretend child, ChromeOS VM** (not done):

1. Set `until` to today. After midnight the parent page shows nothing new, the button says stopped, and `chrome://extensions` shows no error.
2. The same with the laptop offline from the evening before.
3. Set a later date. Nothing is taken for seven days (move the VM and server clocks).
4. Wind the VM clock forward a year with home out of reach 15 days or more: pictures carry on.
5. Move the account out of the unit. The extension goes. Only then `remove-laptop`.

## Cost

- £0 running. A few minutes each late July.
- Code: about 115 lines added and 20 changed in the source (about 50 of the new ones in `dates.ts` and `watch.ts`), plus about 100 lines of tests.
- Still to build: the dates on the child's page, a line on the parent page ("stops in 23 days"), and the install guide. The example household file is in the patch.
- Upgrade: the file must gain the dates before the new server starts. An older server rejects the new key, so take it out before going back (PROVEN, read `household.ts`).

## What it gives up

- **A forgetful family loses the pictures.** That is intended, and it is the wrong way round for anyone who thinks a gap is the worse failure. Nothing emails them.
- **One bad date stops the whole family server.** Loud, but every child's laptops then queue until it is fixed.
- Renewing late leaves up to a week with no pictures. So does a laptop that was home just before the date but not since the renewal.
- A clock wound forward in the last 14 days ends pictures up to 14 days early.
- **The week's notice has a hole.** A laptop away past the date goes on picturing into its own store, and its button says pictures are on. If a parent writes a later date before it gets home, the server accepts those minutes (up to the days kept), and the child had no week's warning for them.
- "Nothing of ours should be left" at 16 is not enforced: somebody can edit `forGood`.
- A reinstalled or newly joined laptop forgets the notice and the first `forGood`, and may picture one minute before it hears the date (the server drops it).
- Tabs already open may keep the open-eye icon until they next change. Not tested in Chrome.
- The parent page has no words for "stopped on purpose": the card just says there are no pictures today (read `parent-page.ts`).
- A date cannot judge a child. Two children of different maturity get the same rule; parents who disagree with that change the date.
- It does not know that the parents agreed. A file cannot.

## For the parents to decide

1. Which school year is each child in? It sets every date.
2. Is `forGood` the last day before Year 9?
3. **Do the parents accept that pictures lapse if nobody renews them?**
4. What will each child be told, and by whom?

## When it is not worth doing

Nothing here is needed for 0.1. It matters before a real child is pictured only because a promise is easier to make before than after. If the parents cannot agree any `forGood` date, build only the 400 day `until`, and promise the child no more than that. If even the smallest version is too much: server rules only (the file, throwing away late minutes, no "no word"), and accept that the laptop goes on saying pictures are on. I would not ship that: it tells the child something untrue.

[ks]: https://www.gov.uk/national-curriculum
[sca]: https://www.legislation.gov.uk/ukpga/2015/9/section/76
[cr]: https://chromium.googlesource.com/chromium/src/+/HEAD/components/policy/resources/templates/policy_definitions/Extensions/ExtensionInstallForcelist.yaml
[st]: https://developer.chrome.com/docs/extensions/reference/api/storage
[mg]: https://support.google.com/accounts/answer/181692
[pw]: https://knowledge.workspace.google.com/admin/users/reset-a-users-password
[age]: https://support.google.com/accounts/answer/1350409?hl=en-GB
[tr]: https://knowledge.workspace.google.com/admin/billing/let-graduating-students-transfer-data
[fl]: https://support.google.com/families/answer/7106787?hl=en-GB

All links opened 23 December 2026.
