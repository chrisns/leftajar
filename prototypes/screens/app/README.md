# app

The parts joined: `../capture` takes the pictures, `../store` keeps them, `../find` lists messages and guesses homework, and one set of pages shows a day to parents and child.

**It works on a desktop computer, in Chromium, with invented pages.** No Chromebook, no real Google Doc, no home server and no child yet. See `../SPEC.md`.

## Commands, from `screens/`

| Command | Does |
|---|---|
| `npm run evening` | Acts out the whole evening twice and prints the counts. Six and a half minutes here. Needs `tesseract` |
| `npm run evening -- --real-time --to 16:38` | The same acts at true speed, with Chrome's own timer |
| `npm run check -- app` | Types and tests, in seconds |
| `node app/extension.ts` | Builds the laptop's extension into `app/dist/extension` |

To run a server by hand:

    node store/main.ts init   ~/leftajar-data
    node store/main.ts secret ~/leftajar-data parent Jo
    node store/main.ts secret ~/leftajar-data laptop laptop-1
    node app/main.ts ~/leftajar-data app/family.example.json

Copy `family.example.json` and put your own names in it. **No picture is taken or accepted until `toldAt` has the time a parent went through the cards with that child.** The laptop needs the server's address and its secret in Chrome policy (`../capture/static/managed-schema.json`).

## The pages

The base is `review-b`: it already spoke HTTP, had a child's page, filters and dragging along the day. From `review-a`: "Worth a look" at the top, "Next page or message", and keeping for longer or letting go. Both tries are left as they were.

- **Parents:** `page/parent.ts`, served at `/`. Sign in with a secret, then the passphrase if the server has restarted.
- **Child:** `page/child.ts`, inside the extension, from "See all my pictures" in the toolbar. No sign-in. It is the same code and the same day, plus pictures not sent yet. With no server it does not open, and the toolbar page still shows what is waiting.
- **Marked words never move a line.** Every message is listed.
- **Pictures fold, and it says when that hides something.** A document whose pictures differ gets a tile for each until a computer has read them. On other sites the tile says "These pictures differ".
- **A call for help from any day is at the top** until a parent opens it.
- Whatever was not read says so. Chat in games is often missed, and the page says that too.

## Measured, 22 December 2026

The evening is 86 minutes. The laptop should send 61 of them, and it sent exactly those, with the right pages, grey boxes and labels. **These are small invented sets, so read them as how it fails, not as accuracy.**

| | Pictures only | Read by computer | Page text | Both |
|---|---|---|---|---|
| Unkind messages posted | 7 | 7 | 7 | 7 |
| Pictured | 5 | 5 | 5 | 5 |
| Listed for the parent | 0 | 3, one garbled | 2 | 3 |
| Marked by the word list | 0 | 0 | 0 | 0 |
| Marked wrongly | 0 | 0 | 0 | 0 |
| Lines that were not a message | 0 | 1 | 0 | 1 |
| Homework guess: right, wrong, not sure (18 sessions) | 1, 0, 17 | 4, 1, 13 | 1, 0, 17 | 4, 1, 13 |
| Larger set: 34 unkind messages, listed | 0 | 24 | 10 | 26 |
| Larger set: ordinary messages listed, of 59 | 0 | 47 | 31 | 50 |
| Larger set: lines that were not a message | 0 | 6 | 0 | 6 |
| Larger set: marked, and marked wrongly | 0, 0 | 0, 0 | 7, 3 | 7, 3 |
| On the server's disk | 2.5 MB | 2.7 MB | 2.5 MB | 2.7 MB |

60 pictures, 2.0 MB. About 2.7 MB sent, worked out from their sizes. Drawn pages are plainer than real ones, so real pictures will be bigger. Reading took 12 to 16 seconds.

**Run again on 22 December, after the review faults were fixed.** The same as before, but for one thing: false lines in the larger set went from 2 and 0 to 6 and 6. Four are a play script, "KNIGHT: Open the gate!", because "name: words" typed in a document is now listed. That is the price of seeing a quarrel typed there. Two are letters spaced apart, which the reader joins up, so they do not match the copy.

**The checks are harder now.** They look at what the laptop sent, before the server drops anything, and compare all 60 pictures with a second camera. The least alike was 2% off, and a blank one is about 100%.

**At true speed**, with Chrome's own timer and clock, the first 38 minutes also came out exactly as scripted: 34 minutes sent, each picture 30.0 to 30.6 seconds into its minute. The last 48 minutes were not run that way.

- **Never pictured:** one message was up for 12 seconds between two pictures. One came while the chat was shut.
- **Pictured, not listed:** "nell is such a n00b" in a game. "me", an answer to "who thinks nell should leave the group", ran into the next name: "me Rowan Example". That is the line counted as not a message.
- **The wrong guess:** homework that turned into a game was called own interest all through.
- "Pictured" means wholly on screen in a minute the server has a picture for. "Listed" is read from the parents' page itself. A line counts as garbled when it is at least 70% the same.
- The 18 sessions and the larger set are ready-made pictures sent to the same server. They did not go through the laptop. I had seen the larger set before I fixed the shop price fault below, so its count of false lines is a little flattering.

## What the join found

| Fault | Now |
|---|---|
| With page text off, nobody looked in the pictures for messages, and the page read as "no messages" | Pictures are used, and a document whose text was not copied is listed as not read |
| Capture's reader and the invented documents used different names, so all 41 invented documents came back unreadable | The invented pages now use the names capture found in Google's code. **This proves the parts fit, not that a real Doc can be read** |
| If Google renames only its comments, our reader says "shut", not "unreadable" | If the picture shows a message, that minute counts as not read |
| A shop price such as "6.00" was taken for a time, and the words under it for a message | A dot needs "am" or "pm" |
| Words read from pictures had nowhere to go | Sealed in the picture's own row. They go when it goes, or when it is locked away |

## Not real, or not done

- **Stand-ins in the evening** (`evening/stand-ins.js`): the lid, hands on the keyboard, an Android app in front, and which tab is hidden. A fast run also fakes the clock and Chrome's timer. How ChromeOS reports an Android app is a guess.
- **Play minutes are not joined.** No page offers to move them.
- **Nobody is told** when a child asks for help. A parent must open the page.
- Sign-in is a long secret, not a passkey. The server speaks plain HTTP. **Not for a real child yet.**
- Setting up a laptop, small versions of pictures, closing a locked picture and exporting have no page.
- To say what is new, opening a day also opens the days before it, up to a week. That is quick here and not timed on a home server.
