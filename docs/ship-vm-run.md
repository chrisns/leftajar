# Leftajar 0.1 on ChromeOS, 22 December 2026

**It works in the test machine.** The real signed package installed itself by policy, joined with a code, took a picture of both windows every minute, and updated itself with nobody touching it. No minute and no pairing was lost. Nothing was fixed or changed.

**Not a real Chromebook.** ChromiumOS test image R160 (Chrome 160) in a VM. Developer tools were left open to the test (`--force-devtools-available`), and made-up site names were pointed at a page server inside the machine. Pretend managed users, Google's fake policy server, a throwaway signing key, made-up pages. The two servers ran on a second computer over plain http, reached through a tunnel. No real Google account or Admin console was involved.

Pictures and logs are in `ship-shots/`. `minutes.txt` has every minute the server holds.

## Results

| Asked | Result | Seen |
|---|---|---|
| 0.1.0 arrives by policy alone | **Yes** | Asked for 5 s after the first sign-in, pinned, and opened its own set-up page. Never loaded by hand |
| Settings arrive (F5 in the design) | **Yes** | The set-up page had no address box, and the laptop used the address from policy (01, 04) |
| Joining without those settings | **Yes** | A second user with no settings got an address box. Address, name and code typed in, joined, 2 pictures arrived (02, 03) |
| A picture every minute for 20 minutes | **Yes** | 22 of 22 minutes, 44 pictures, two windows side by side (06) |
| 0.1.1 by the server's hint | **Yes, within 97 s** | Four versions came by the hint, taking between about 83 s and at most 142 s. Details below |
| Chrome alone, at sign-in | **Yes, 2 s** | Chrome checked as the user signed in, and the new version was running 2 s later |
| Chrome alone, while signed in | **Not measured** | Chrome made no check of its own in the 1 h 45 min of the main session. Later 0.1.5 sat on the update server for 7 minutes with no hint and was not fetched, even with a Chrome flag asking for a check every 2 minutes. The normal wait is believed to be about 5 hours |
| An undo release | **Yes** | The code of 0.1.0 sent out as 0.1.2. Arrived the same way |
| The user cannot turn it off | **Yes** | Switch greyed out, no Remove button, and Chrome refused all three calls to disable, remove or limit it (12 to 14) |
| Lock and unlock | **Yes** | 3 minutes locked became one "Not in use" gap, then pictures again (15) |
| Sign out and in | **Yes** | Still joined, nothing to set up (16, 17) |
| Server away, then back | **Yes** | Killed for 6 minutes. All 6 waiting minutes arrived within a second of the next heartbeat (07, 08) |
| Sleep and wake | **Partly** | See "Sleep" |

**The longest run:** 99 minutes in a row, each 59.9 to 60.1 s after the last. It spans three updates and the dead server. The clock drawn on the page matches the time recorded in every picture I looked at (06, 20). One full window gave a picture 1280 wide, the full width of the screen (21).

"Nothing clicked" means no prompt and no click. A still page needs some sign of life, so a Shift key was pressed every 40 s. For 13 minutes a film played and **nothing at all was touched**: pictures carried on, and 0.1.1 arrived in that time.

## Updates

| Version | Chrome fetched it | Running | Child was |
|---|---|---|---|
| 0.1.1 | 36 s after publishing | by 97 s | Watching a film, hands off |
| 0.1.2, an undo | 22 s after publishing | by 142 s | Clicking and typing |
| 0.1.3 | 52 s after publishing | 88 s | Pressing a key every 20 s |
| 0.1.4, no hint | At the next sign-in | 2 s after that | Just signed in |
| 0.1.5 | 48 s after the hint | 84 s after the hint | Pressing a key every 20 s |

"By" is the first heartbeat from the new version. The others were watched on the laptop. Versions differ in number only, so this proves delivery, not a change to stored data.

- Hint to download took about 0.1 s. Most of the wait is for the next heartbeat.
- Four updates in a few hours were not throttled. A check at sign-in that found nothing did not block the hint 8 minutes later.

## Found

1. **Updates do not wait for a quiet moment.** The README and INSTALL.md say the laptop restarts once nobody has touched it for a minute, or within the hour. In fact, if the child is busy, Chrome installs the update itself once our worker goes to sleep, about 35 s after fetching it. Leftajar's own record shows this: it notes each restart it makes, and it made one for 0.1.4 (at sign-in, with nobody typing) but none for 0.1.5. No minute was lost and nothing showed on screen, so this looks harmless and quicker. Two cautions. Opening pages and changing windows wake the worker, which probably explains why 0.1.2 took longer while I was clicking, so a very busy child may wait longer still. And if time limits later keep the worker awake, the "quiet" rule in `extension/src/update.ts` will take over, so test it then. The words need correcting.
2. **ChromeOS's own window overview is recorded as another app.** After signing in again, "Welcome Recap" was on screen and each minute was marked "other app in front". A parent could read that as an Android app (18).
3. **The child's page uses the laptop's time zone while the server is away.** It showed times 8 hours behind, because the test machine is set to Pacific time. With the server reachable it showed UK time. A laptop set to UK time would not show this (08, 22).
4. **Chrome's puzzle menu says "Extensions are not allowed on homework.example"** while Leftajar is working there. That is Chrome's wording for extensions a user cannot control. It may confuse a parent who is checking (14).

## Private pages

A pretend page at Childline's address and a page with a password box were opened while the server was away. Both came out as "Not pictured", with no name or address on the parent page, in the server's answers or in its log (10). I also searched the laptop's saved files and found neither name, but ordinary pages did not turn up either, so **that search proves nothing**.

## Sleep

The machine really slept for 4 minutes and woke by itself.

- The gap was right: "Not in use" while asleep, then a picture on waking.
- After that the VM's whole screen froze, the ChromeOS clock included (19). Leftajar recorded "failed" for those minutes and went on reporting to the server. Its notes for a grown-up were empty afterwards, so the exact reason is not known. They may have been lost in the restart below.
- About 4 minutes later the machine restarted itself. I did not find the cause. A virtual screen that does not survive sleep is my guess, not a finding.
- After the restart, with the policy server and home server both down, Leftajar still ran and was still joined. What it had saved arrived when the server came back. The 7 minutes between showed as "No word".

**Sleep and the lid need a real Chromebook.**

## Not tested

- The Admin console, real accounts, https, and the production key.
- Chrome's own check during a long session.
- An update while pictures are waiting to be sent, or while the update server is down.
- An update that changes what is stored.
- The child's developer mode switch, which was not locked here. INSTALL.md's policy for it was not set.
- Right-click on the toolbar sign: the test mouse could not do it.
- Banking pages, and what the toolbar sign says on a private page.
- Two screens, Android apps, a full disk, low memory, days of use.

## Mistakes in the run

- The first try at publishing 0.1.1 did not happen: a command was waiting for a yes. The servers rightly went on offering 0.1.0. It was published a few minutes later.
- The first try at joining with managed settings failed because my typing went into the wrong box.

## Notes on the rig

- Start the policy server, pages and tunnel before signing in.
- Take screenshots from inside the machine. The outside shot command returned old frames.
- Versions 0.1.0 to 0.1.5 are used. Never reuse a number on the same disk. 0.1.6 is made but not published.
