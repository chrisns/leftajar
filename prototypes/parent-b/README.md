# Parent page B: the children side by side

Speculative. A phone-first page with two live cards, against an invented household held in memory. No server, laptop or sign-in is involved.

Open `dist/index.html`, or from `prototypes/`:

| Command | Does |
|---|---|
| `node parent-b/build.ts` | Makes the one-file page |
| `npx vitest run parent-b` | Logic and fake server tests |
| `node parent-b/test/browser.ts` | Every job in Chromium, with pictures in `shots/` |

Add `#at=2026-12-22T18:20:00Z` to start at another moment. A second request arrives after 20 seconds. In the console, `practice.offline(true)`, `practice.silence('child-rowan', true)` and `practice.failNext('sendCommand')` make things go wrong.

## Ideas being tried

- The order is how often you need it: requests, now, today, rules. One scroll, no menu, every job one tap from the first screen.
- Position says which child: Juniper is always left, in the cards, the day and the rules. Colour says only what kind of time it is.
- Time runs downwards into the past, so each day hangs from its live card, and both share one clock.
- "Give time" says what will happen before you press it, and opens leisure hours if they would shut too soon.
- "Sent" and "arrived" are shown as different things.

## Not real

- `src/fake.ts` is both the server and the laptops. It refuses messages, pictures, closing tabs and enrolment, and those have no buttons here.
- Parent sign-in. `startParentApp` expects a client that is already signed in.

## What the contract made hard

1. The overview does not say what is on its way to a laptop, or until when a lock lasts. "Pause sent" is lost if the page reloads.
2. After-hours time takes two `grant` commands. One call that takes both would leave no half-done state.
3. Time cannot be taken back. Removing a grant from the policy may not reach a laptop that already has it as an extra grant.
4. `Domain` accepts `co.uk`. This page refuses the common UK endings, but the contract should.
