# NP13: an ask for a youtu.be link could never be answered yes

## What was wrong
A youtu.be link is stopped before it can forward, so the ask carried `https://youtu.be/<id>`. The parent's sheet offers only youtube.com, and the server refused it: "A yes must open the page they asked for".

## The change (laptop only)
- `enforce/address.ts`: new `asYouTube()` turns `youtu.be/<id>` into `www.youtube.com/watch?v=<id>`, keeping `t` and the rest.
- `enforce/worker.ts`: `ask()` uses it. What leaves the laptop is `https://www.youtube.com/watch`, with no video id, as for any watch link.
- `enforce/our-page.ts`: the page shown in place of the link uses it too. Without this the yes is taken but the stopped tab stays shut, because no rule covers youtu.be.
- `test/enforce/short-link.test.ts`: two tests with the real worker and server.
- `test/parts.test.ts`: the package now names `www.youtube.com`, so that test's list of addresses has it.

The parent sheet, server, contract and unlisted-site behaviour are unchanged.

## Proof
Before (tests added, source untouched):
```
× a yes to youtube.com is taken for a youtu.be ask, and the video then opens
    -   "url": "https://www.youtube.com/watch",
    +   "url": "https://youtu.be/abc",
× our page in place of a youtu.be link goes on to the video after the yes
    ApiError: A yes must open the page they asked for
Tests  2 failed (2)
```
First run after the source change, `npx vitest run extension`: 1 failed, 146 passed. The failure was parts.test.ts seeing the new `www.youtube.com`.

After updating that list:
```
Test Files  12 passed (12)
     Tests  147 passed (147)
extension/tsconfig.json: ok
extension/tsconfig.tools.json: ok
```
The patch applies to a fresh clone of base and gives the same tree.

## Risks
- Not run in a real browser. The our-page test uses a stubbed page.
- The parent's "Look at the page" opens plain `/watch`, not the video. Full watch links already do this.
- The stopped page is now judged, and offers buttons, as YouTube and not as an unlisted site.
- GUESS: a youtu.be link to a Short is now treated as an ordinary video, so the Shorts rule would not catch it. Typing `watch?v=<id>` already does the same.
- Asks already stored with a youtu.be address still cannot get a yes. They expire.

## Clashes
On top of base plus each of two-NE3, NE8, NE12, NE22, RT2, RT3, RT6, RT7, RT16, RT18 and RT19 singly, a dry run of this patch applies. They have not been tested together. Several touch worker.ts, our-page.ts or parts.test.ts, so check the parts.test.ts address list after joining.
