# review-b

**Joined into `../app`, which is the one to use.** This try is kept as it was.

The parents' and child's pages, second try. A timeline like a photo library: drag along a child's strip and the picture under your finger shows at once. Made without looking at `review-a`.

From `screens/`:

| Command | Does |
|---|---|
| `node review-b/serve.ts` | Opens http://127.0.0.1:4280/parent/Jo/ (or `Mal`), and `/child/nell/` (or `kit`), on this machine only |
| `npm run check -- review-b` | Types, and tests including the page in Chromium |
| `node review-b/shots.ts` | Draws the pages again into `shots/` |
| `node review-b/placeholder/draw.ts` | Draws the extra invented pages again |

## How it works

- **The strip.** Every child on one clock. Solid teal is homework, striped orange is personal, grey is "nobody has said". Red flags come from people. Small diamonds are software marks. No picture means no bar, whatever the reason.
- **The feed.** Pictures of one page in a row fold into one tile. A changed message always starts a new tile. A run of six or more shows its first and last picture.
- **One tap** marks a stretch homework or personal. Nothing is filled in first, no minutes move, and undo gives back the earlier answers. A sitting can be split at any picture.
- **Finding** looks at page names, sites and what the child said it was for. Searching what people wrote needs `maySearch`, a separate press, and is shown to the child. Try it with `--search-words`.
- **No filter for gaps**, on purpose.
- **Covered:** the picture a child picked when telling, and pictures close by with the same message. They are not even fetched until someone presses Look.
- **The child's page** is the same code and the same `Day`. It adds pictures not yet sent, who looked, and "Someone was horrible to me". The younger invented child gets bigger pictures and no search.

## Not real

- **Everything in `placeholder/`.** It holds invented days in memory. It has no sign-in: the address says who you are. It has no sealing.
- Messages, marks and guesses in the invented days are written by hand.
- Not answered, and refused by name: renewing or releasing a kept picture, closing a locked one, and everything the laptop sends. There are no buttons for them.
- "Give play time back" cannot see what was charged. The real store must check.
- Taking minutes has no button, even if the family turns it on.
- "Kit would like you to come" shows when the page is opened. No phone message is sent, and the page does not refresh itself.
- Pictures not yet sent come from the placeholder. In the extension they come from the laptop's own store.

## What the contract needs

1. A call for who is signed in, which children there are and which days have pictures. Here it is `household`, outside the contract.
2. A small version of each picture. Every tile loads the full file. Fine for the small drawn pages, unknown for real ones away from home.
3. A way to add a picture after telling. `tellParents` takes it only once, so the child is asked before "Yes", which adds a step.
4. A store must decide what opening a day means when more than one child is on one page. Here it writes one look for each child.
