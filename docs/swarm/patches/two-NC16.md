# two-NC16: the check that a laptop cannot confirm another child's order could not fail

**Status:** built. Tests only; the product code was right and is unchanged. The base did not already have it.

## What was wrong
In `server/test/control/orders.test.ts`, a laptop handed from the first child to the second sends "done" for the first child's order. The test then looked at the first child's list of laptops. That laptop has left the first child, so the list is empty whether or not the answer was kept.

## The change
The test now also reads `order_answers` in the database and expects no row. The old line stays: it still shows that the order exists and that the moved laptop is not listed.

## Proof (PROVEN, all run here)
The break: in `heardBack` (`server/src/control/orders.ts` line 88), `AND child_id = ?` became `AND ? IS NOT NULL`, so any laptop could answer for any child's order.

| Test | Code | Result |
|---|---|---|
| Old | broken | 16 passed: the fault was missed |
| New | broken | 1 failed, 15 passed |
| New | put back (`cmp` equal to base) | 16 passed |

The failure, shortened:

```
× a laptop handed to another child while it waits is told nothing more about the first
AssertionError: expected [ { order_id: 'gift', …(3) } ] to deeply equal []
+     "order_id": "gift",
+     "result": "done",
```

Type check: `server/tsconfig.json: ok`, `server/tsconfig.tools.json: ok`. All server tests: 13 files, 98 passed.

## Risks
None to the product. The test names a table, so renaming `order_answers` means changing it here too.

## Clashes
NC9, NC12, NC13, NC15 and RT9 touch the same test file. Their changes to that file apply cleanly with this one in either order (tried one at a time, not all together; the combined tests were not run). The patch applies to a fresh clone of the base.
