# T12.3. "Now look together": the first look finds a picture

**Built.** One sentence group on the setup page, and one check in the real browser. Patch: `one-T12_3.patch`, against the base. The base did not have it. The row closes no FIX-QUEUE item.

## What was wrong

After joining, the setup page offered only "See the pictures". Leftajar never pictures its own pages, so a parent and child who pressed it and waited saw nothing. That is a poor first look at the thing they had just been told about.

PROVEN in Chromium 151, joined, on our own pages for 125 seconds:

```
0 minutes sent, gaps: one, two minutes long, "reason":"not-pictured"
```

## What changed

- `extension/src/setup.ts`: under "This laptop has joined", it now says "Now look together. Open a page you both like and stay for two minutes. Then press the Leftajar sign." The button stays.
- `extension/scripts/browser.ts`: a check that reads those words, does what they say, waits at most 120 seconds, and finds the picture on the child's page. It adds about a minute, 90 seconds at worst.

## Proof

Test first, code unchanged (joining part of `browser.ts` only):

```
FAIL  doing what the setup page then says, for two minutes, finds a picture: Error: found ["This laptop has joined. It belongs to Juniper."], wanted ["This laptop has joined. It belongs to Juniper.","Now look together. Open a page you both like and stay for two minutes. Then press the Leftajar sign."]
```

With the change:

```
PASS  doing what the setup page then says, for two minutes, finds a picture: 59 seconds
```

**Is two minutes enough?** The longest wait was forced: an alarm 29 seconds after the last minute, which is skipped as too soon. The picture reached the server **89 seconds** after the minute before. This was a throwaway check, not in the patch.

- Type check of the extension, tests and scripts: ok.
- Extension tests: `Test Files 5 passed (5)`, `Tests 72 passed (72)`.
- The page was looked at in a picture, 1366 by 680: the words fit on one line above the button.
- Whole `browser.ts` in Chromium 151 with the change: 22 checks, `All passed`. The new one took 58 seconds there.
- The patch applies to a fresh clone with no fuzz and gives the same files.

## Risks

- **"See the pictures" pressed at once still shows an empty day.** The words for that page, "Open another page for two minutes, then come back", are in T12.2 and were left there, so that they are not added twice. The two belong together.
- Real ChromeOS is a GUESS until the VM check in `tune/12.md` part 5 is run (5 times of 5 within two minutes). If it fails, say three.
- A page that is left out (a bank, a help site, a sign-in) gives no picture. "A page you both like" makes that unlikely.
- The check cannot press the toolbar sign. It opens the page the sign opens.

## May clash with

- Applied both ways round with E3, E15, E16, E17, P13, RT12, RT17, RT23, T12.4 and TU5, one at a time: nothing refused. The pairs were not run.
- `leftajar-next/trial` has its own `setup.ts` and needs the same line. It was not touched.
