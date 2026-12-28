# review-a: start with what needs a look

**Joined into `../app`, which is the one to use.** This try is kept as it was.

A parent's page for a phone. First, people who asked. Then messages. Then homework claims. Then the day as a film strip.

**Practice only.** The people are invented, the server is a stand-in inside the page, and a reload forgets everything. It has never met a real server, laptop or phone.

Run from `screens/`:

| Command | What it does |
|---|---|
| `node review-a/build.mjs` | Makes `dist/index.html`, one file. Open it from disk |
| `npm run check -- review-a` | Types and the rules' tests |
| `node review-a/check-page.mjs` | Does every job in Chromium against the built page. **Not part of `npm run check`** |
| `node review-a/shots.mjs r3` | Takes the pictures in `shots/r3` |

Add to the address: `?scene=answered` for the day from `../fixtures`, already answered by Jo. `?scene=late` for after play has closed. `?scene=whole-screen` for whole-screen pictures. `?fail=label` (or any route name) to see a failure. The dark bar at the top swaps parents.

## How it behaves

- **Order:** a child's flag, the other parent's note, messages, homework claims. A listed word is underlined where it stands. It never moves a line.
- **Activities:** going back and forth between pages is one activity. A page that returns within five minutes counts as still in use. Grouping is by address and time, never likeness.
- **Folding:** three or more ordinary pictures of one page fold up. New or vanished messages, failed reads, gaps, grey boxes and covered pictures never fold.
- **Homework in one tap:** the button says how many minutes it gives back before it is pressed. One tap makes two records, the label and the give-back. If the second fails, the page says so and offers it again.
- **Minutes given back are not taken away** if you change your mind.
- **Gap minutes are left out of that number.** Counting them would show which gaps used play time.
- **Tell the other parent** is the contract's parent `flag`. It waits at the top of their page. Nothing is sent to a phone. The child can read it.
- **Pictures joined to a child's flag start covered,** with their words, and are not even loaded until asked for.

## Not real

| Thing | Where | Needs |
|---|---|---|
| The server | `practice/server.ts` | `../store` |
| Which minutes used play time, minutes left, and the day a give-back lands on | `src/outside-contract.ts` | The main prototype. The contract has no field for them |
| Who is signed in, the other parent's name, the list of children | `src/outside-contract.ts` | A sign-in and a route. The contract has neither |
| Messages, listed words, suggestions | `practice/` | `../find` |
| Children, pages and 12 extra drawings | `practice/` | Real days |

## Not built

- The child's page.
- Taking minutes. If the parents turn it on, the page says it cannot do it.
- Closing a locked-away record, searching the words, exporting for a school, a reminder when a kept picture is due.
- "Not a worry" on a listed word, and remembering which messages were read. The contract has no record for either.
- Locking away a whole-screen picture that shows no Chrome window. The page draws one, but `lockAway` works by page.
- The bigger set in `../fixtures/set`. It arrived while this was being built, so a full-size day is untried here.
- Small versions of pictures. Each frame loads the whole picture when it nears the screen.

## Pictures of the page

`shots/r1`, `r2` and `r3` are the three rounds. r2 stopped small pictures cutting off the comment column, gave each headline its own line, put the minutes question only where minutes are at stake, and stopped claims being asked twice. r3 made Enlarge open at the comments, said "gave back" after giving, showed a flag to the second parent after the first had opened it, and covered flagged words in the messages list.
