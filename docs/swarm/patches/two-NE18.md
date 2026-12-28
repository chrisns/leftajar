# NE18. "No help page was ever sent" searched a list that was always empty

**Already done in the base. No patch: nothing needed changing.**

## What the item said
The last check in `extension/scripts/enforce-browser.ts` searched only `home.sent`. The browser's requests reach the server without going through that list (it records what the test harness's own calls send), so the search could not fail.

## What the base has (PROVEN, by reading and by the runs below)
The cure in FIX-QUEUE.md is there:
- Lines 45 to 48: the test server keeps every request body in `bodies`, pictures left out.
- Line 354: it first expects more than 20 bodies, one naming the Cloudgame page, so an empty list fails.
- Line 355: it then searches `bodies` and `home.sent` for "childline".

My clone is the same as the base (`diff -rq`, without `node_modules`).

## Proof
Clean base (from an earlier run):

```
PASS  nothing went wrong at home, and no help page was ever sent
All passed
```

Broken on purpose: one line added to `review` in `extension/src/enforce/worker.ts`, so that a help address goes home with the check-in:

```
const leak = seen.tabs.find((tab) => isHelpSite(tab.url)); if (leak) data.rulesRefused = leak.url;
```

```
FAIL  nothing went wrong at home, and no help page was ever sent: Error: it was sent
1 FAILED
```

Every other check in that run passed. `home.sent` holds no request from the browser, so it was `bodies` that caught it (by reading).

## What this check does not catch
A help page in a **picture**. An earlier run made `mayPicture` in `contract/src/private.ts` end in `return true`. Its logs were matched to that clone by name and time (I did not watch these runs):
- `enforce-browser.ts` still passed everything. By reading, the script has Childline open for under a second at a time, so it is unlikely to be on screen when a minute is taken.
- `browser.ts`, the 0.1 check, caught it: "nothing sent names a page that was left out: childline was sent", 5 FAILED.

So the promise is covered for pictures by the 0.1 script, and for what enforcement sends by this one. I did not add a picture minute here: it would repeat the 0.1 check.

## Not run
No type check or other tests, because nothing changed. The guard against an empty list was checked by reading only. Not tried on a Chromebook.

## Clashes
`two-NE20.patch` changes lines 45 to 48 of the same script. It still keeps every body in `bodies`, so this check keeps working.
