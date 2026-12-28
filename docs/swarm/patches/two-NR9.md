# NR9. A second "stop" gives no countdown, and warnings are said twice

Not in the base before this. T16.2 mends two other losses.

## What was wrong

`warn()` in `rules/src/warn.ts` only wrote a reason's marks when that reason was next for the page in front, and wrote whatever that page's figure gave.

- A stop taken back left its marks, so the next stop's points counted as already said.
- A page with a later deadline of the same kind wiped the marks, so going back said the warning again.

## The change

- Before judging the page, each said point is kept only while there is no more time than that, measured without the page: fun left, or time to the next close or stop. No stop left in the day means the marks go.
- Trust time keeps a page open past the moment others shut. That page has a countdown of its own, kept under "`<reason> here`" in the same `points`. The saved shape still fits `state.ts`, and `worker.ts` needs no change.

## What the second look found

The first version of this patch broke an ordinary evening: fun used up on a game, then half an hour of "finding out" trust time. The marks from the game were kept, so the second page shut with **no warning at all**. With 2 minutes of fun left it only said that trust was ending. The base had this right. Two new tests cover it: they fail on the first version and pass now.

## Proof

`npx vitest run rules/test/evening.test.ts -t warnings`, the same tests on three versions of `warn.ts`:

| Version | Result |
|---|---|
| Base | 2 fail: the second stop, and the page with longer |
| First version of this patch | 2 fail: fun used up then trust, and a little fun left then trust |
| Now | 18 pass |

Two of the six new tests pass on all three versions. They are guards: homework while a stop is coming (E88), and the laptop closing said once across two pages.

1,000 made-up evenings (not kept in the patch), counting pages open over 10 minutes that shut with no warning for that reason: base 0, first version 2, now 0. On the 174 with one page and no orders, the warnings are the same as the base's.

On a fresh clone with this patch, `rules extension/test/enforce extension/test/worker.test.ts`: 12 files, 286 tests pass. `npm run typecheck -- rules extension`: ok. No browser or Chromebook run.

## Still open

- Found by reading, not tried: `extension/src/enforce/page/corner.ts` remembers note ids for the page's whole life. On a game not reloaded since the first stop, the second stop's immediate countdown note (`warn-10-stopped`) is probably still muted there. So on that page this patch alone may change nothing the child sees. The notice of the parent's order and the page's own 3 minute note should still show. The fix belongs in the page: its own item.
- With only a few minutes of trust left, going from a warned game to a trust page gives one more warning, because that page's figure is different. Chosen over the risk of silence.
- A stop taken back and pressed again between two looks is only new for points shorter than the time to the new stop.

## May clash with

Dry runs on top of this patch, one at a time: NR4, NR5, NR6, NR17, NR18, NC18 and T16_2 all apply. They were not tested together.
