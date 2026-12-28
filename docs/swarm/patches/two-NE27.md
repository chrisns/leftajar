# two-NE27: unused fields in enforce (and the second copy)

## What changes
`OpenTab.title`, `OpenTab.audible` and `View.url` were filled in and never used. All three are gone: small edits in `look.ts`, `view.ts` and `messages.ts`. No behaviour, saved data or message from a web page changes. `audible` stays as a local value in `look.ts`, where it decides `busy`.

## Changed by the second look
- **The new test file is dropped.** It only said that three names were absent, through a stub cast to `never`. The type check says it better: see Proof. No behaviour changed, so there is nothing for a unit test to show.
- **One hidden use of `View.url` found, and it is harmless.** `our-page.ts` puts the whole view into the text it compares to decide whether to redraw. The address there is read once, when the page loads, so it never changed that answer.
- **Three clashes found** that the first notes missed. See below.

## Kept on purpose: `News.at`
Nothing reads it, but it is saved on the laptop. Without it the first builder saw `extension/test/update.test.ts` fail ("reads all that version 0.2 left of the limits"). I read the code and did not run that again: an older build needs `at` and drops news without it, so a rollback would lose news.

## Second copy (`leftajar-next/enforce/`, `control/`): still there, not in this patch
So the main part of NE27 is NOT done. This patch does not edit `leftajar-next/`. Whoever does it should:
1. Delete `enforce/` and `control/` together. `enforce/test/home.ts` and `enforce/scripts/browser.ts` import `control/`.
2. Take both names out of `workspaces` in `leftajar-next/package.json`, and renew `package-lock.json`. Otherwise npm looks for folders that are gone. The first notes missed this.
3. Nothing else in `leftajar-next/` (outside `trial/`, which I left out of the search) imports them. `merge/` works from its own archives.

Test twins, compared line by line and not only by title (PROVEN by reading, old tests not run):
- `enforce/test`: every test has a twin. Apart from imports, the only difference is in `shutting.test.ts`, where the merged one checks more addresses.
- `control/test`: every test has a twin but two. `copies.test.ts` checks the hand copy of 0.1, and one test in `migration.test.ts` compares two ways to add the database step. Neither has a job after the merge. `migration.test.ts` also loses a few lines about the old 0.1 program and version numbers. I did not check whether other merged tests cover those.

## Proof
On a fresh clone of the base with this patch: `npx vitest run extension --maxWorkers=1`, then `npm run typecheck`.
```
 Test Files  11 passed (11)
      Tests  145 passed (145)
all 15 type check projects: ok
EXIT 0
```
Red, with the fields put back in the code but not the types (TypeScript names only the first extra field in each object, so `audible` is not listed):
```
extension/src/enforce/look.ts(65,33): error TS2353: ... 'title' does not exist in type 'Omit<OpenTab, "showing"> & ...
extension/src/enforce/view.ts(22,5): error TS2353: ... 'url' does not exist in type 'View'.
```
Not run: the browser scripts.

## Clashes
Tried one at a time with `patch`, in both orders, against every `two-` patch that edits these three files.
- **Clash, either order:** RT23 (`look.ts`), T13_2 and T16_1 (`view.ts`). One hunk each, on neighbouring lines. Put this patch in last and delete the three fields by hand; the type check finds any left over.
- **No clash:** NE3, NE5, NE12, RT2, RT11, T2_1.
- NE12, NE5, RT11 and this one together pass the extension type check.
