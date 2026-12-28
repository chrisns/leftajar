# The pages, with time, asking and saying

> **Warning: unfinished. Do not use this with a real child, and do not put it on the internet.** It lacks protections that [0.1](../../leftajar/README.md) has, against requests from other websites and against guessing passphrases. Some tests of these parts fail: see [the README one level up](../README.md).

0.1's two pages with 0.2's jobs added. Everything 0.1 did is still there.

```sh
node parent/scripts/practice.ts      # both pages with a pretend household, on this machine only
npx vitest run parent                # the sums and the words
node parent/test/browser.ts          # every job in a real browser. Pictures of it in parent/shots
node parent/test/browser.ts limits   # only the jobs with that in their name
```

## What enforce/ must hand the child's page

**Not joined yet.** enforce/ has no `MyControls`: its own page makes its own asks, and its `ask` takes no id. Somebody must write the few lines between them.

`startChildPage({ ..., controls })`, with `MyControls` from `src/child-now.ts`:

- `now()` is what the laptop holds: rules, orders, time used **with its unsent minutes**, and the child's own asks. It must work with home out of reach.
- `ask()` and `claim()` resolve once the thing is safe on the laptop, sent or not. The same id may come twice.

The page never calls `checkIn`. Without `controls` it is 0.1's page. `call` must be the joined client, for `myNotes`.
The two buttons on a web page itself (For school, Just finding out) are enforce/'s. This page only says so **afterwards**.

## What control/ must do

- One id, one effect, also for `answer`, `correct` and `press`. The page sends again after a lost reply.
- `answerAsk` with minutes makes the gift; with a site and no end, it changes the rules, today's and any waiting for tomorrow.
- `saveRules` for today, while others wait for tomorrow, is followed by a second save for tomorrow. Keep both. See `siteSaves` in `src/saving.ts`.
- Refusals reach a parent word for word, so write them plainly.

## Merging

| Here | Becomes |
|---|---|
| `html, times, strips, pictures, viewer` | Nothing: they only pass 0.1's own along |
| `words.ts` | Two lines at the end of `notice()` |
| `parent-page, child-page, day` | 0.1's with a few lines added. `diff` them against 0.1's first: it may have moved on |
| `control.css` | The end of `style.css`, which the extension copies too |
| All else in `src/` | New files |

The household in `test/` answers like a server, with the contract's sums. It is not control/, and passing here says nothing about control/.

## Rules

- Nothing is called done before the laptop says so. Too old is never "waiting".
- After a lost reply nothing can be changed, only sent again under the same id.
- What was typed lives in the sheet, not only in the box: the page redraws each minute.
- A change to the limits is kept as a change, so it goes on top of what the other parent has just saved.
- The minutes come from `pot()` and what may be given back from `whatIsWrongWithCorrection()`. No second sum.
- No answer is filled in for a parent. A guess sits under the pictures.
