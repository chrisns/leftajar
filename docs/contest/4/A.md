# One picture a minute: keep it, add nothing, prove it

23 December 2026. Labels: **PROVEN** run or worked out here, or followed in our code (says which). **DOCUMENTED** a source says so. **GUESS** judgement or unmeasured.

## 1. Answer

Keep the picture code as it is. Change **no product code** for timing, change detection or storage.

- One picture round a minute, on a fixed beat.
- Every picture is kept for 7 days. No "same picture" test, no skipping, no shrinking.
- No extra pictures on clicks, tabs, comments or page changes. No random moment.
- The work left is to prove it on one real Chromebook and to watch one health number.

## 2. Exact behaviour

This is what `leftajar/extension/src` does now (PROVEN by reading `worker.ts`, `minute.ts`, `shelf.ts`).

| When | What happens |
|---|---|
| Each minute, unlocked, and input in the last 2 minutes, or sound, or a video playing | Every window on show is pictured, front first, up to 8. Full width, JPEG 60 (30 if too big), plus a 320 wide copy |
| Locked, or 2 minutes with no input and nothing playing | No picture. Saved as "not in use" |
| A page that must not be pictured | That window is left out. No reason is recorded |
| Page still loading, or changed during the picture | One wait and one retry a minute, then "not pictured" |
| Offline | Saved on the laptop, oldest sent first, removed once home has it |
| Limits on the laptop | 7 days, 3,000 pictures or 600 million characters. What is dropped becomes a gap |
| On the server | Sealed files, deleted when the picture is over 7 days old |

## 3. Why a fixed beat

**Claim (PROVEN, arithmetic).** Take any timetable that does not look at the screen and averages one picture in 60 seconds. For something on screen for d seconds, starting at a time unrelated to the timetable, none has a better chance of catching it than a fixed 60 second beat, whatever d is.

**Proof.** The chance of at least one picture cannot exceed the average number of pictures in those d seconds, which is d/60. A fixed beat never puts two in under 60 seconds, so it reaches d/60 exactly. From 60 seconds up it always puts at least one, so it reaches certainty.

| On screen | Fixed beat | Random moment in each minute | Random gaps averaging a minute |
|---|---|---|---|
| 10 s | 17% | 17% | 15% |
| 30 s | 50% | 48% | 39% |
| 60 s | **100%** | **83%** | 63% |
| 90 s | 100% | 98% | 78% |

(200,000 simulated sightings per cell; exact values for the 60 second row are 1, 5/6 and 1 - 1/e.)

**Two limits of the claim.** A child who learns the second (a ticking clock in "My pictures" gives it away, `redteam/5.md`) can switch away on the beat; random timing would stop that. And a trigger that watches the screen is outside the claim.

## 4. Why no change detection

Run on 23 December with the real built extension (PROVEN, limits below). A made-up document page, a comment column, then a two-line comment "u r so annoying" added at 250 s.

| What | Result |
|---|---|
| Pictures, with no debugging port and no Playwright attached | 10 of 10 due, no gaps |
| Times, seconds from start | 25.7, 84.9, 144.9, 204.9, 264.9, 324.9, 384.9, 444.9, 504.9, 564.9 |
| Page unchanged | Byte-identical JPEGs (same SHA-256, 4 in a row, 82,052 bytes) |
| Comment added: 64 point fingerprint (dHash, area average) | **0 of 64 differ.** Identical to "nothing happened" |
| Same, 256 point | 1 of 256 |
| Same, 32 pixel squares with over 20 pixels changed by over 30 grey levels | 6 |

- A "skip near-duplicates" rule on that fingerprint would **delete the unkind comment at any cut-off**. An earlier test here found 1 of 64 (`topics/screens-capture.md`, section 6).
- Skipping only byte-identical pictures is safe but saves little worth having, and saves nothing while anything moves (GUESS). Pointing a second minute at the same picture is refused by today's server: "A picture id was used before" (PROVEN by reading `server/src/minutes.ts`). So it needs a contract and server change for a disk that is not short.
- A missing picture could then mean "unchanged" or "broken". Today it can only mean a named gap or "no word".

## 5. Why no extra pictures

- Chrome allows 2 pictures a second for the whole extension ([tabs API](https://developer.chrome.com/docs/extensions/reference/api/tabs), read 23 December 2026, DOCUMENTED). Extra triggers share that with the minute round, and pages can cause the triggers (GUESS that this would matter).
- A trigger for comments needs our code to understand Google Docs' page. It can stop working silently when Google changes it (GUESS). It is the one addition likely to help with unkind comments. Consider it only after two weeks of real pictures show a miss that mattered.
- A trigger on page or tab change mostly adds pictures of visits, not of comments (`screens-capture.md`, section 8, a simulation on guessed habits).

## 6. Storage

Measured here: one window of a text page, 1366 x 625, is 82 KB plus about 6 KB for the small copy; 118 KB as sent. Earlier mixed pages: 70 to 103 KB on average, 190 KB at most.

| Case (a family with two children, say, 7 days held) | Server disk (my sums from the sizes above) |
|---|---|
| 2 hours a day, one window | about 130 to 200 MB |
| 10 hours a day, two windows, biggest pages | about 3.4 GB |

So no WebP, no smaller width, no de-duplication. Smaller widths were measured to lose small words (`screens-triage.md`, section 3).

One real limit (PROVEN by reading `shelf.ts`): a laptop offline with 10 hours a day of use and one window reaches 3,000 pictures in about 5 days. The oldest then show as "no room".

## 7. What it misses

- Anything under a minute, in proportion: 10 seconds is caught about 1 time in 6, 5 seconds 1 in 12.
- Tabs behind, the other half of a split screen, pop-out video, Android apps, the Files app, sound, anything scrolled out of view or in a shut comment panel (`ACCEPTED-GAPS.md`, G1 to G5).
- A still page read for over 2 minutes with no touch shows as "not in use" (G9). A silent game played only with a controller might too (GUESS, untested).
- A page can keep itself out of the pictures (G5).
- A child who times the beat.
- A picture is one moment. It does not show who wrote what, or what came before.

Tell parents and child the first two lines in those words.

## 8. How to prove it

**Done here, and what it does not show.** Headless Chromium 151.0.7922.34 on a desktop computer, one window, one text page with a comment column, and a tiny silent video off the page's edge so it counted as in use. The extension keeps itself awake while in use, so this is not a cold-worker test. It is not ChromeOS.

To repeat: copy `leftajar` with `cp -R`; with `scripts/rig.ts`, open the built extension, join it to `Receiver`, close Playwright; wait 35 s; start `chromium.executablePath()` with the same profile, `--headless=new --load-extension=... --disable-extensions-except=... --use-mock-keychain --window-size=1366,768` and no debugging flag, on a page from another local port; collect for 9.5 minutes.

**Still to do, on one real Chromebook, about an hour, no developer tools:**

1. 30 minutes of ordinary use: 29 to 31 minutes, each a picture or a named gap.
2. 10 minutes of film untouched: 10 pictures.
3. Lid shut 10 minutes: no pictures, no burst on opening, one within about a minute. Chrome says alarms do not wake a device and a repeating alarm fires at most once on waking ([alarms API](https://developer.chrome.com/docs/extensions/reference/api/alarms), read 23 December 2026, DOCUMENTED).
4. A shared Google Doc with a comment: every word readable in the stored picture.
5. A muted controller game for 5 minutes: write down whether it says "not in use".

**One health number, weekly.** Minutes and gap times are stored unsealed, so no new code is needed:

```sql
SELECT 'pictured' AS what, COUNT(*) AS minutes FROM minutes
 WHERE child_id = :child AND at >= :from AND at < :to
UNION ALL
SELECT reason, CAST(ROUND(SUM(MIN(to_at, :to) - MAX(from_at, :from)) / 60000.0) AS INTEGER) FROM gaps
 WHERE child_id = :child AND to_at > :from AND from_at < :to AND reason IN ('failed','no-room')
 GROUP BY reason;
```

Times are milliseconds. PROVEN on the server's own schema with made-up rows: 50 pictured, 2 failed, with other kinds of gap present and left out. A minute counts as pictured if any window was. It deliberately does not count "not pictured", which may be a help visit. **It cannot see silence** ("no word" is worked out by the day page and not stored), so look at the day page for that. I suggest acting if failed plus no-room passes 1 in 50 of pictured (GUESS).

## 9. Cost and what is given up

- Product code: none. Proof: about an hour with one laptop, and the query.
- Battery and processor on a cheap Chromebook: unknown (GUESS that it is small).
- Given up: short moments, a child who times the beat, comments nobody had open, and any saving from storing less.
