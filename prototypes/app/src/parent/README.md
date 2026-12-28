# Parent page

The two invented children side by side, from parent page B. Juniper is always left, Rowan always right. Colour says only what kind of time it is.

- `actions.ts`: what a parent can do. Tests drive it against the real server, with no page.
- `plan.ts`: which hours apply on a day, and changing one day, one weekday or a whole plan.
- `model.ts`: what the page shows, worked out from what the server says. "More time" adds hours when it would otherwise be lost.
- `app.ts`, `home.ts`, `sheets.ts`: the page. `html.ts` escapes every value and changes only what differs.
- `live.ts`: the page the server gives out, with the development sign-in. The token is only in the page's memory: reloading or closing the tab signs out, here and at the server.
- `demo.ts`, `fake.ts`: the practice page. Everything in it is invented.

Taken from the other two: warnings for sites that hold everything (A), ready-made refusals and the tap guard (A), a notice when a laptop is silent for three days (A), "just today" and one-weekday hours (C), counting time already left (C), notes about narrower rules (C).

Retrying a failed press cannot count twice. For time and sites the page first asks whether the first press arrived. Pauses and unpauses carry the same id again, and the server ignores one it has had, so a retry cannot undo what the other parent has done since. If the first press did not arrive, the time is worked out again from now. Every edit starts from the newest rules, and stops to ask if the other parent has just changed the same hours or the same site. One-off answers do not stop: the later one counts.

A pause or unpause waits a week for a laptop that is away. If a pause has ended by then, the laptop is not paused, and any older pause without an end is over too.

A yes to a site does not open it outside its hours. The question says so before the press, and the answer after it.

More time given during a pause counts from the end of the pause. If the pause has no end, the page asks whether to end it too. A call with no answer is given up after 10 seconds, or 15 for a change.
