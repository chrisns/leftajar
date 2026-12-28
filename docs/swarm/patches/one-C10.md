# C10. The 0.1.0 sample leaves out a screen to the left and an untitled page

22 December 2026. **Built.** One test sample changed. No product code.

## What was wrong
`contract/test/wire/0.1.0.json` had one screen at 0,0 and one titled page. The product also allows a screen or window at negative numbers, and a page with no title. If someone tightened those rules, every contract test would still pass, but the server would answer `bad-request` and the laptop would drop that minute for good.

Why both can be sent:
- PROVEN by reading: `contract/src/laptop.ts` 33 takes any whole number for left and top, and `contract/src/address.ts` 40 takes an empty title. `extension/src/minute.ts` 52 and 155 pass on Chrome's window position, and `page.ts` 42 sends `''` when Chrome gives no title.
- GUESS, not tried on a Chromebook: that ChromeOS gives negative numbers for a screen to the left or above.

The base did not have this already. TUNE-QUEUE.md has no row for it.

## The change
Added to `sendMinute` and to the `myDay` reply, after what was there:
- a second screen at left -1920, top -312
- a pictured window filling it, with the title `""`

## Proof (PROVEN, run here)
Files run each time: `contract.test.ts`, `wire.test.ts`, `server/test/pictures.test.ts`. Each row changes one rule, then puts it back.

| Rule changed | Old sample | New sample |
|---|---|---|
| none | 32 passed | 32 passed |
| `Area.left` no longer below 0 | 32 passed (the gap) | 6 failed |
| `Area.top` no longer below 0 | 32 passed (the gap) | 6 failed |
| `Page.title` at least 1 letter | 32 passed (the gap) | 4 failed |

They fail for the right reason. Real output, cut short, for `left`:
```
 ❯ server/test/pictures.test.ts (11 tests | 1 failed) 3443ms
   × what version 0.1.0 sends is taken as it is 231ms
 ❯ contract/test/wire.test.ts (3 tests | 2 failed) 9ms
   × 0.1.0.json: today's server understands it 5ms
    "path": [
      "screens",
      1,
      "left"
    ],
    "message": "Too small: expected number to be >=0"
```
and for `title`:
```
 FAIL  contract/test/wire.test.ts > 0.1.0.json: today's server understands it
    "path": [
      "windows",
      2,
      "page",
      "title"
    ],
    "message": "Too small: expected string to have >=1 characters"
```
`top` fails the same way as `left`, at `"screens", 1, "top"`.
Type check of `contract` and `server`: ok. The patch applies to a fresh clone with `patch -p1` and gives the same tree.

Not run: the rest of the server tests, and the extension and parent tests. They do not read this file.

## Risks
- None to the product.
- README.md says never to edit a sample after its release. I found no 0.1.0 release record in the base, so this edit is in time. Put it in before 0.1.0 goes to a laptop. After that, freeze the file.
- The sample is written by hand from what the code allows. No real two-screen Chromebook was used.

## Clashes
- Any other patch that edits `0.1.0.json`. None did when this was written: S5 and S10 only import it.
- A test that counts the windows in the sample would now see three. None does in the base.
