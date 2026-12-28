# fixtures

One invented afternoon for an invented child, Nell. Every name, page and message is made up.

- `#fixtures` is safe in a browser. `captured`: each minute's event. `events`: the same, as stored. `day`: what the review pages receive. `pictureNameOf`: which file belongs to a picture id.
- `#fixtures/uploads` is for Node only: the events with their picture files, to feed to a store.
- `pictures/`: seven drawn pages. Redraw with `npm run fixtures:pictures`.

Real: sessions come from the contract's own rule, and fingerprints match the picture files. **By hand:** messages, highlight, suggestion, labels, correction, flag, hold and looks. They show the shape and prove nothing about the code that will make them.

It covers: a comment that disappears, a page whose text could not be read, a help-site gap beside a failed picture, a grey box, an outside-Chrome minute, homework that drifts into a game, and the same volcano page as own interest later.

## The larger set: `set/`

Drawn pages with an answer sheet, for testing capture, find, store and review. Import `../fixtures/set/index.ts` (safe in a browser) or `../fixtures/set/files.ts` (Node, with picture bytes).

| What | How many |
|---|---|
| Scenes | 76, in 85 pictures: 17 unkind (mild to serious), 2 where someone asks for an address or a secret, 16 that look bad and are not, 41 ordinary |
| Research sessions | 18, of 9 to 16 minutes: 9 mostly school, 9 mostly own interest, 5 that change part way |
| Pictures | 277, about 8 MB, 1366 wide, JPEG quality 60 |
| Scripted evening | 86 minutes, of which 61 should send something |

**Commands**, from `screens/`:

- `node fixtures/set/draw.ts` redraws everything and rewrites `pictures/`, `pictures.generated.ts` and `labels.json`. Run it after any change to a scene, session or page. Moving pictures differ slightly each time, so fingerprints change.
- `node fixtures/set/act-evening.ts --out <folder>` acts out the evening in Chromium in a few seconds and takes the pictures itself.
- `node fixtures/set/act-evening.ts --extension <folder> --real-time --from 16:01 --to 16:12` acts at real speed for an extension to picture. The clock starts on a whole minute.
- `node fixtures/set/serve.ts` shows the pages at http://127.0.0.1:8793 for looking at by hand.

**Using the labels**

- `labels` has one line for each scene picture. `worst` is about that picture: null once a message has gone. `visible` was measured when the page was drawn. `text` is what a correct page reader sends.
- `truth` in a session is what the invented child was really doing. **No picture shows it**, and the same pages turn up under both answers. `fairToSay` lists the suggestions that would be reasonable. It is one person's judgement.
- Do not tune a word list on this set and then quote the score. It was written by one person who knew what it was for.

**Not real**

- Comment class names are the ones `../capture` found in Google's page code. What is inside an open chat, and how things look, are invented. Passing here does not show that a real Google Doc can be read.
- Pages are plainer than real ones, so they say little about real legibility or file size.
- Addresses such as docs.google.com are answered inside the test browser. Nothing reaches them.
- A browser cannot shut a lid, open an Android app or go idle. `act-evening.ts` lists these as `notActed`; a capture test must pretend them through `onDesk`. Its mouse movements are seen by the page, but not by Chrome's idle check.
- Videos really play, but silently, so "is a tab making sound?" is not tested. A document's words are on a canvas, as Google's are.
- Which pages must not be pictured is known only to the script (`mustNotPicture`). It is in no event, label or report.
