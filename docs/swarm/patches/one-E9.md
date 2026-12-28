# E9. Rejoining the same child after the server is rebuilt: already done

**No patch.** The base already has the cure, with tests. An empty `one-E9.patch` would be refused by `git apply`, so there is none. No row in TUNE-QUEUE.md closes this item. `leftajar/extension/src` is the same as the base.

## What was wrong

A rebuilt server gives the laptop a new id, and the laptop then deleted everything waiting under the old one: up to a week of pictures. The setup page promises they are kept for the same child. FIX-QUEUE.md describes that older code.

## What the base does

It is the queue's own cure:

- `contract/src/laptop.ts`: `PairReply` has an optional `childId`. The server fills it in and the laptop saves it.
- `extension/src/worker.ts`, `join`: if the saved child and the new one match, `shelf.refile(old, new)` moves pictures and gaps in one database step. Then `forgetOthers` deletes the rest.
- Another child, or no saved `childId`, moves nothing and deletes as before. This is the safe way to be wrong.

## Proof (PROVEN by running, in the clone)

The tests already there use a pretend server. So I also ran the real worker (with the pretend Chrome) against the **real server and its real database**: join, 20 minutes offline, start a new empty server with the same household, join again. That test is at the end of this file and is not in the clone.

Run: `minutes.test.ts`, `worker.test.ts`, `parts.test.ts`, `access.test.ts` and the extra one.

| Code | Same child: waiting pictures that arrive | Other child: arrive on either | Tests |
|---|---|---|---|
| Base as it is | **20 of 20** | **0** | 67 passed |
| The `refile` line taken out (the old fault) | **0 of 20** | 0 | **2 failed**, 65 passed |
| `refile` without the same-child check | 20 of 20 | **20, on the wrong child** | **2 failed**, 65 passed |

```
refile taken out:
 FAIL  extension/test/minutes.test.ts > sends what was waiting when it joins again as a new laptop for the same child
   expected 3 to be greater than or equal to 8
 FAIL  extra test, joined again as juniper      expected [ 0, 0 ] to deeply equal [ 20, 0 ]
same-child check taken out:
 FAIL  extension/test/worker.test.ts > never sends one child's pictures as another's
   expected '[...]' not to contain 'juniper-only'
 FAIL  extra test, joined again as rowan        expected [ 0, 20 ] to deeply equal [ 0, 0 ]
```

In each broken run one failure is a test the base already has, so no new test is needed. Type check: passed, exit 0. The code is put back and the clone matches the base (`diff -rq`, leaving out node_modules and dist).

**Not run:** real Chrome. The real browser database's `refile` is checked only by `extension/scripts/browser.ts`, which I did not run. V60 in TEST-PLAN.md is that proof.

## Why I did not add `redteam/17.md` fix 1 as well

TEST-PLAN.md picks fix 1 (the same id on any server) in place of the queue's cure. For pictures the base has already gone the other way, and it works, so a second cure is not worth having here. Two things follow:

1. **U15 needs new words.** It expects "same laptop id for the same child". With the base the id changes and the pictures follow. Test that the pictures arrive.
2. **0.2 is not covered.** Reading only: `leftajar-next/trial` clears the limits when the id changes (`becomes`), and its `worker.ts` has no `refile` at all. So the 0.2 merge must keep the base's `join`, and must either take fix 1 or not clear limits when `childId` is the same. Fix 1 helps only laptops that join after it, so choose before a child's laptop joins. No row in FIX-QUEUE.md or TUNE-QUEUE.md owns this choice, and no patch builds it.

## Risks left (by reading, not run)

- It rests on the same `childId` in `household.json` after the rebuild. Keep a second copy of that file. A changed `childId` deletes, as for another child.
- If the browser dies between saving the new id and moving the pictures, or the move fails, they stay under the old id, are never sent, and go after the days kept. The gap is a moment on a rare day. Not worth code.
- A code for the wrong child still empties the laptop. That is right, but the setup page does not say so clearly: `redteam/17.md`, missed A. No queue row or patch owns that wording either.

## May clash with

Nothing to merge. `one-E12.patch` also changes `join`, but does not touch these lines. Whoever merges a change to `join` in `worker.ts` must keep the `refile` line and its same-child check. The two tests named above catch either going.

## The extra test

Put it in `server/test/` to run it again.

```ts
import { expect, test } from 'vitest';
import { homework, Laptop } from '../../extension/test/laptop.ts';
import { pixels, setUp } from './helpers.ts';

// The real extension worker against the real server and its real database, rebuilt empty with the same household.
for (const child of ['juniper', 'rowan']) test('rebuilt server, joined again as ' + child, async () => {
  const l = new Laptop();
  l.chrome.capture = async () => pixels('whole').toString('base64'); // the real server wants a JPEG
  l.shrink = async () => pixels('small').toString('base64');
  let server = await setUp();
  const send = async (request: Request): Promise<Response> => {
    server.clock.now = l.time;
    const body = request.method === 'POST' ? await request.text() : null;
    return fetch(server.origin + new URL(request.url).pathname, { method: request.method, headers: request.headers, body });
  };
  Object.assign(l.server, { fetch: send });
  const code = async (childId: string) => { server.clock.now = l.time; return (await (await server.parent()).call('makePairingCode', { childId })).code; };
  const kept = async (childId: string) => (await (await server.parent()).call('day', { childId, localDate: null })).laptops.flatMap((x) => x.minutes.map((m) => m.id));
  l.chrome.open(homework);
  l.boot();
  expect(await l.chrome.join({ code: await code('juniper') })).toEqual({ ok: true });
  await l.worker.settled();
  const oldId = l.saved.joined!.deviceId;
  l.online = false;
  await l.pass(20);
  l.online = true;
  server = await setUp();
  await l.pass(1);
  const waiting = [...l.shelf.minutes.keys()];
  expect(l.saved.refused).toBe(true);
  expect(waiting.length).toBeGreaterThanOrEqual(20);
  expect(await l.chrome.join({ code: await code(child) })).toEqual({ ok: true });
  await l.worker.settled();
  await l.pass(2);
  expect(l.saved.joined!.deviceId).not.toBe(oldId);
  const arrived = { juniper: await kept('juniper'), rowan: await kept('rowan') };
  const old = (ids: string[]) => ids.filter((id) => waiting.includes(id)).length;
  console.log(child, { waiting: waiting.length, oldOnJuniper: old(arrived.juniper), oldOnRowan: old(arrived.rowan), stillHere: l.shelf.minutes.size, problems: l.saved.problems.map((p) => p.what), day: arrived.juniper.length });
  expect([old(arrived.juniper), old(arrived.rowan)]).toEqual(child === 'juniper' ? [waiting.length, 0] : [0, 0]);
});
```
