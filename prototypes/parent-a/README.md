# Parent page A: one calm feed

What needs you, then what is happening, then what has happened. Yellow appears only when somebody is waiting for an answer.

Everything here runs on an invented family held in memory. Nothing has been tried by a parent, on a real phone, or against a real server.

## Try it

From this directory: `node build.mjs`, then open `dist/index.html`. "Demo with an invented family" at the top switches between four moments and can cut the page off from home.

| Command | What it does |
|---|---|
| `npx vitest run parent-a` (from `prototypes/`) | Logic tests, then every job done by pressing buttons in the built page |
| `node shots.mjs` | Redraws the pictures in `shots/` |

If Playwright's own browser is missing, put `PARENT_A_BROWSER=chrome` in front of either to use the installed Google Chrome with a throwaway profile.

`startParentApp({ call, root })` in `src/index.ts` is the page itself. It takes the contract's typed client, so a real server needs no change here, only a way for parents to sign in.

## Choices worth arguing with

- **One button gives usable time.** After play hours, or close to the end, it sends an hours grant and a time grant, and says when play will end.
- **"On a homework site", never "doing homework".** That is all the laptop knows.
- **Sent is not done.** A pause reads "Pausing now" until the laptop reports it.
- **YouTube as homework gets a warning** and starts at one hour, because rules cannot tell videos apart.
- **Clashes.** Adding a site is reapplied on top of the other parent's save. A changed week is refused, not overwritten.
- **Taps are ignored for 0.4 seconds** after a refresh moves the page, so a new request cannot slide under a finger.

## Not here

- Sign-in. The only page built is the demo.
- Viewing or taking pictures, sending a message, closing a tab, setting up a laptop. Pictures the server lists are not shown.
- Making a new kind of day, or editing holiday dates. Leaving the week page drops unsaved changes without asking.
- Taking back time once given.
- Telling a parent about a request when the page is closed.

The demo laptops obey grants and pauses, but their clocks do not use up play time.

## What the contract is missing for this page

- `Overview` says a laptop is locked, not until when or by whom. After a reload the page can only say "paused".
- A parent cannot see whether a command arrived, was refused or expired. The page can only infer it.
- `DeviceView.tab` has no category, so the page works it out from the rules. A test holds it to the shared engine cases.
- There is no way to withdraw a grant a laptop already holds.
- There is no held request for parents, so the page asks every five seconds.
