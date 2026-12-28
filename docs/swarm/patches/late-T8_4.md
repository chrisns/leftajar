# T8_4: already done, no patch

23 December 2026. Read only. No test, type check or build was run, and no clone was made: there is nothing to change.

**Row:** say in the README that opening a picture also sends the ones each side (`tune/8.md`, "the rest of S6").

**The base already says it.** `server/README.md` line 52, under "Written down", PROVEN by reading:

> Opening a full picture also sends the ones just before and after it, and each gets a line, looked at or not.

It came in with `patches/one-S6.patch` (see `one-S6.md`).

**The sentence is true of the base code** (PROVEN by reading):

- `parent/src/viewer.ts`, `fetchHere`: asks `pictures.ready` for the minute on each side.
- `parent/src/pictures.ts` line 63: `ready` fetches each as `/full`.
- `server/src/handlers.ts`, `openPicture`: every picture sent is written with `record`, a full one as `opened-full`, with no hourly merging.

**Limits:** a neighbour that is a gap has no picture, and only the main window's picture is fetched ahead. A picture the page still holds is not asked for again, so it gets no second line. None of this makes the sentence misleading enough to change.
