# NC11. Five sealed things could have been stored in plain text with every test green

**Built. One new test file, `server/test/control/sealed.test.ts`. No product code changed: it was right already.**

## What was wrong
`server/src/control/README.md` lists ten kinds of thing that are sealed. The code seals an eleventh, why a laptop refused its rules. The queue counted nine, four of them proven; counted this way it is eleven, six of them proven. It is the same item. I measured it: each kind in turn was stored as plain text, reading as well as writing, so the server still worked. Then the six test files that could notice were run (notes, asks, rules, reading, mended and the new one).

| Stored in plain text | Did an old test notice? | New test |
|---|---|---|
| orders | **No** | fails, names `order` |
| claims | **No** | fails, names `claimWords, claimPage, claimTitle` |
| flags | **No** | fails, names `childFlag, parentFlag` |
| the family's words | **No** | fails, names `familyMarked, familyTopic` |
| why a laptop refused rules | **No** | fails, names `rulesRefused` |
| answers to asks | Yes, by luck: `mended.test.ts` opens one itself | fails, names `askAnswer` |
| rules | Yes | fails, names `rulesSite, rulesDayOff` |
| asks | Yes | fails, names `askWords, askPage, askTitle` |
| page words | Yes | fails, names `pageAuthor, pageWords` |
| picture words | Yes | fails, names `pictureWords` |
| searches | Yes | fails, names `pictureWords, search` (the test searches for both) |

So the queue was right about orders, claims, flags, family words and refusals. The base already covered answers. Only those five old files were run with the leaks. That `orders`, `minutes`, `migration` and the 0.1 tests would not notice either is by reading: none of them looks on the disk for these words.

## What the test does
1. Saves one of everything through the real server, each with its own made-up word (21 words, also a minute's address and title).
2. Reads all of them back through the server, so an empty disk search cannot pass by mistake.
3. Looks in the database for every column of bytes and fails if one is empty. A sealed table added later must be added here too.
4. Searches every file in the data directory for every word, in any mix of capitals. A failure names what leaked.

## Proof (PROVEN, run in the clone)
- As the code stands: `Tests 1 passed (1)`, about 2 seconds.
- Five kinds that nobody guarded, for example orders: `Tests 1 failed | 33 passed (34)`, `expected [ 'order' ] to deeply equal []`. The 33 are the old tests, all green over a leak.
- A made-up table `later` with a sealed column, never filled: `expected [ 'later.sealed' ] to deeply equal []`.
- Code put back, `diff -r` of `server/src` against the base: same.
- Type check: `server/tsconfig.json: ok`, `server/tsconfig.tools.json: ok`.
- All of `server/test`: `Test Files 14 passed (14)`, `Tests 99 passed (99)`.
- The patch applies to a fresh clone of the base.

## Limits
- The words of a minute (address and title) are in the test, but that seal was not broken to prove it. `pictures.test.ts` already guards it, by reading.
- It finds plain text only. Something merely encoded, such as base64, would pass.
- Step 3 sees byte columns only. A new column of plain TEXT is caught only if the test puts one of its words there.
- Pictures themselves are checked in `pictures.test.ts`, not here.

## Risks
None to the product. It waits up to 8 seconds for the made-up picture reader.

## May clash with
No other patch touches this file. `two-RT3.patch` adds a table `hellos` with no BLOB column, so step 3 stays green (by reading). Two kinds of later change will make it fail, on purpose or nearly so:
- a new table with a BLOB column: add one of it to the test
- a change to the shape of a claim, ask, rules, flag or press: change the call here as in the other tests
