# C9. Can an old laptop read a new reply?

22 December 2026. **Built. Tests only, no product code.** Patch: `one-C9.patch` (`patch -p1` from the root of the base). The base did not have it. No row in `TUNE-QUEUE.md` closes it: T22.1 only changes when a wire record is asked for.

## What was wrong

`contract/test/wire.test.ts` read the saved 0.1.0 replies with **today's** schema. That shows today's code can read old replies, which nobody needs. The danger is the other way round: an old laptop reading a new reply. If it cannot read the heartbeat, it never hears of the mended version.

## The change

- `contract/test/wire/0.1.0.schemas.ts` (new): how 0.1.0 reads each of its five replies. A plain copy that imports only zod.
- `contract/test/every-shape.ts` (new): makes examples of everything today's schemas allow, one change at a time: each choice, null, a missing optional field, an empty list, odd words and numbers. It throws on a kind of schema it does not know, so it cannot skip one quietly.
- `contract/test/wire.test.ts`: one new test for each version. Every example, turned to JSON and given extra unknown fields, must be readable by the frozen copy. It also fails if a version has a `.json` and no `.schemas.ts`.

## Proof

The product code is right today, so I broke it on purpose, one line at a time in `contract/src/laptop.ts`, and put it back. PROVEN. Each time the three older wire tests and all of `contract.test.ts` **still passed**, and only the new test failed (`1 failed | 21 passed`):

| Break | What the new test said |
|---|---|
| Heartbeat `keptDays` may be null (the case in the queue) | `0.1.0 cannot read this heartbeat reply` ... `expected number, received null` |
| Heartbeat `keptDays` may be missing | heartbeat ... `expected number, received undefined` |
| Heartbeat `timeZone` may be null | heartbeat ... `expected string, received null` |
| Pair `childId` may be null | pair ... `expected string, received null` |
| Pair `token` may be 8 long | pair ... `expected string to have >=32 characters` |
| A new gap reason, `too-dark` | myDay ... `laptops, 0, gaps, 0, reason` ... `Invalid option` |
| A new picture source, `screen` | myDay ... `source, kind` ... `expected "window"` |
| `Area.left` may be a fraction | myDay ... `screens, 0, left` ... `expected int` |

The childId and timeZone rows are fields that `0.1.0.json` leaves out, so building on that sample alone would have missed them.

With the code put back:

```
Test Files  2 passed (2)
     Tests  22 passed (22)
contract/tsconfig.json: ok
contract/tsconfig.tools.json: ok
```

Checked once with throwaway tests, since removed:

- The frozen copy and today's five reply schemas give the same JSON Schema. That does not show the hand-written rules (version numbers, page address, gap order), which I compared by eye.
- A new field in the heartbeat, null included, does no harm.
- A kind of schema it does not know throws.

The new test was also tried on a copy of `leftajar-next/trial`. **A 0.1.0 laptop can read every example of its replies.** There, 0.2.0 and 0.3.0 fail only because they have no `.schemas.ts` yet.

The patch applies to a fresh clone (`git apply --check` and `patch`) and gives the same files as the working clone.

## Before 0.1.0 goes to a child's laptop

If another patch changes a reply before then, change `0.1.0.schemas.ts` with it. After that, never edit it. Only a comment guards this, as with `0.1.0.json`.

## Risks and limits

- Text and numbers are tried from a fixed list. A rule made looser in a way no example shows would be missed. Null, missing fields and new choices are always found.
- It checks that a reply can be read, not that the old laptop does the right thing with it.
- Error replies are not covered. An old laptop treats an error code it does not know as `internal` and tries again (`contract/src/client.ts`).
- A new gap reason or picture source now fails. That matches the README ("not new reasons or kinds"). `api.ts` says it breaks only the child's day page until the laptop updates, so allowing one later would be a deliberate choice.
- It reads zod's own description of a schema (`_zod.def`). A new major version of zod may need a small change here, and would fail loudly.

## May clash with

- **0.2 and 0.3 (`leftajar-next/trial`).** Its `wire.test.ts` has one more test at the end: keep both. Add `0.2.0.schemas.ts` and `0.3.0.schemas.ts` when each is released, or drop the `.json` of a version that never is.
- **T22.1** rewrites the README line about `contract/test/wire/`, so I left the README alone. When T22.1 goes in, add to that line: "Two files: `<version>.json` and `<version>.schemas.ts`." The release command's reminder names only the `.json`, but the new test asks for the other.
- **C10** corrects `0.1.0.json`. Different file, and the new test reads its replies, so run it again afterwards.
- **C1, C2, S5 and S10** touch none of these files.
