# Leftajar 0.1: independent verdict, 22 December 2026

**It works in the test machine, and it is ready to try on a real Chromebook with a pretend child.** It installed itself, took a picture every minute and updated itself three times while signed in, once more at sign-in, with nothing lost and nothing to join again. I found no fault that should stop that trial. Four small things are worth fixing, below.

**It is not ready for a real child.** No real Chromebook, Google account or Admin console has been involved yet.

Checked by someone who did not build it, on the code as it then stood, with a new disk and a new throwaway key. ChromiumOS with Chrome 160 in a virtual machine, pretend managed users, Google's fake policy server, made-up pages, plain http. Installed only by policy, never by hand.

## What works

| Asked | Result | Seen |
|---|---|---|
| 0.1.0 arrives by itself | **Yes** | Chrome asked for it as the user signed in, and it opened its own set-up page, pinned |
| Settings arrive by policy (F5) | **Yes** | No address box, and the laptop's name was already filled in |
| Joining without those settings | **Yes** | A second user typed the address and a code. A wrong code was refused in plain words, the right one worked, and pictures came |
| A picture every minute for 20 minutes | **Yes** | 24 minutes, 48 pictures, two windows side by side, 59.9 to 60.1 seconds apart. A film played and nothing was touched |
| 0.1.1 by the server's word, hands off | **Yes, at most 105 seconds** | Fetched 45 seconds after publishing, first heard from as 0.1.1 60 seconds after that |
| An update that changes stored data | **Yes** | I made a 0.1.3 with an extra database store and a new saved key |
| An update while pictures are waiting | **Yes** | The server was killed as Chrome fetched 0.1.3, and stayed away 5 and a half minutes. All of it arrived within half a second of the next contact |
| An undo | **Yes** | The code of 0.1.0, sent as 0.1.4, ran on top of 0.1.3's bigger data. Still joined, no minute lost |
| Chrome alone, at sign-in | **Yes** | 0.1.5 was fetched within a second or so of signing in, with no word from the server. First heard from 100 seconds later |
| The user cannot turn it off | **Yes** | Switch greyed out, no Remove button, "End task" greyed out, no incognito window. "Unregister" on Chrome's service worker page did not stop the pictures |
| Lock and unlock | **Yes** | Three minutes locked, with a film still playing, became one "Not in use" |
| Sign out and in, and machine restarts | **Yes** | Both users still joined. The machine restarted four times |
| Private pages | **Yes** | Pretend pages at Childline's and a bank's addresses, and one with a password box, showed only as "Not pictured" |

**The longest run** was 45 minutes in a row, across three updates and the dead server. The timer never slipped by more than a second.

**I looked at the pictures**, all 113 from the runs. In each one the clock drawn on the page agrees with the time recorded, give or take the few seconds a page took to load. The parent's phone page and the child's page both read clearly.

**Nothing private was left on the laptop.** Its database still held traces of ordinary pages but none of the private ones, so the search was looking in the right place. The help and bank names are there only in our own list of sites. The Childline and bank pages were plain http, so Chrome showed its own warning in front of Childline's.

## The other suites

Run on a copy, one at a time, at low priority. **All passed.**

| Suite | Result |
|---|---|
| Types | All 11 checks |
| vitest | 196 of 196 |
| Extension in a real browser | 21 of 21 |
| Parent and child pages | 30 of 30 |
| Parent page with the real server | 4 of 4 |
| `npm run prove` | All 15 steps, 8 minutes |

I ran the two halves of `npm run prove` one after the other, not as the single command. Its one note, that Chrome found no update, is expected on macOS.

## Worth fixing

None of these loses anything.

1. **A very busy child holds an update back.** While I changed page or tab every second or two, 0.1.4 sat fetched but not running for over 5 minutes. It went in within 40 seconds of my stopping. By design it goes in after an hour at most, which I did not wait for. `INSTALL.md` step 9 should say so, or a parent testing it will think it is broken.
2. **Homework beside a film counts as film.** With both on screen for 44 minutes, the parent's page said film 43 minutes and homework 5. Only the window in front is counted. The pictures show both, but the totals could start an unfair argument.
3. **"Outside Chrome" after signing in.** ChromeOS's own "Welcome Recap" screen is still marked as another app. A parent could take it for an Android app.
4. **The first minute after signing in can say "Not in use".** Seen twice. My sign-in was by script with no key pressed, so a child typing a password may never see it. Check on the real laptop.

## Sleep: one question settled

The last run saw the machine freeze after sleep and then restart, and could not say why. **It is the test machine, not Leftajar.** I put it to sleep at the sign-in screen with nobody signed in, and it restarted itself in the same way.

What Leftajar recorded around a four-minute sleep was right: "Not in use" while asleep, a picture on waking, "failed" while the screen was frozen, then "No word".

## What only a real Chromebook can settle

- **First:** whether a managed account can be added to a laptop that a child owns, in a family on Family Link.
- The Admin console sending these exact values, the licensing steps, and the developer mode setting. My policy tool did not know that last one, so the switch was still free to use here.
- Sleep and the lid.
- https, the real address, and the production key.
- Chrome's own check while signed in, about every five hours. I saw none in a 57 minute session, and a Chrome flag meant to hurry it did nothing in 12. It matters only if our server cannot give the word.
- Days of use, a full disk, low memory, a slow laptop, two screens and Android apps.

## Not tested

- The update server being down when a new version is announced.
- The hour's limit on a busy child.
- A search for a help service by name, in the test machine. The suites cover it.
- The docker image and the Kubernetes files.

## Two slips of mine

- The second user's sign-in failed at first because I gave the fake policy server the wrong name. That caused two of the four machine restarts. The sleep tests caused the others.
- The parent's page says "0.1.4, the newest" in my pictures while 0.1.5 was out. I had told only the update server, on purpose.

## What is left

- On the test disk 0.1.0, 0.1.1, 0.1.3, 0.1.4 and 0.1.5 are used. Do not use those numbers on it again.
- The main pictures and logs are in `docs/ship-shots/recheck`.
- The rig in `tools/chromeos-vm/rig` works. Its guessed line for made-up site names is right. For any user other than `tast-user`, set `policy_user` in the policy file under `raw`.
