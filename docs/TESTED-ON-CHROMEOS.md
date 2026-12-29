# Leftajar 0.1 on ChromeOS, 28 December 2026

**Every check passed.** Signed with a throwaway key. Chrome 160 (ChromiumOS R160-16905.9.0), a virtual machine with a fresh disk, a pretend child and stand-in pages. No developer tools were attached. **Not a real Chromebook.** Times are UK.

| Check | Result | Seen |
|---|---|---|
| Installs by policy alone | Pass | Asked for 3 s after sign-in with `installedby=policy`. Its set-up page opened by itself |
| Joins with a code | Pass | No address asked for |
| A picture a minute | Pass | 22 of 22 minutes, 44 pictures, two windows |
| Private pages | Pass | Childline, a password page, and help searches on Google, Maps, Qwant, ChatGPT and Google's AI page: all "Not pictured", homework beside them pictured each time. Searches for castles on Google and Maps, and a ChatGPT chat, were pictured. Childline was left out with home down too |
| Child turns it off | Pass | Switch grey and did not move when pressed, no Remove, Developer mode locked. "Pin to toolbar" can be switched off, and pictures carried on |
| Self-update to 0.1.1 | Pass | Fetched in 5 s. It waited while a key was pressed every 20 s, and was in within 2 minutes of hands off. No minute lost |
| Home down 6 minutes | Pass | All the waiting minutes arrived within a second of the first contact |
| Undo (0.1.0 sent as 0.1.2) | Pass | Released with home down, in within 2 minutes of hands off once home was back |
| Update server down | Pass | Pictures carried on. Leftajar wrote "Took too long" in its notes |
| Update with home down | Pass | 0.1.3 fetched as the child signed in again. Still joined, no minute lost |
| Keep this | Pass | 32 pictures, 09:25 to 09:40. Still there 14 days on |
| Lock this away | Pass | 2 pictures. They cannot be opened by the parent. The child is told "Some pictures are put away", with no name or time. A new picture of that page was refused |
| 7-day limit | Pass | Both clocks moved. 6 days on, 3 waiting minutes arrived with their true times. 8 days after that, 3 more were dropped on the laptop, and home had deleted everything but the kept and the locked |

The two updates that went in with hands off would take up to an hour with a child who never stops for a minute.

## Not run

- A real Chromebook, sleep and the lid, a real Google account or console, https, the real key, a real Zoom call.
- Chrome 158, which most Chromebooks had on 22 December.
- The screen lock, and joining by typing the address: both passed on 22 December and were not repeated.
- The hour's limit on a busy child, Chrome's own five-hourly look, "Let go", and a second parent.
- The real Google, Qwant and ChatGPT pages. Their stand-ins had the right addresses, but not their real titles or the way they change the address.

# Leftajar 0.2 on ChromeOS, 29 December 2026

**Every check run passed, but it was not the whole list** (see Not run). Also, two small faults in the sign's words were found and mended. The same virtual machine and Chrome 160, a throwaway key, a pretend child, one pretend parent and stand-in pages. **Not a real Chromebook.**

| Check | Result | Seen |
|---|---|---|
| Self-update from 0.1.0 to 0.2.0 | Pass | In within two minutes of being published, still joined and working. Whether a real laptop asks about the new permission cannot be seen here |
| Update from 0.2.0 to 0.2.4 | Pass | In at the next heartbeat but one |
| The sign on homework, fun and free pages | Pass | Bottom right, above the bar. It says which, and the minutes left |
| Fun runs out | Pass | Six minutes set. The game was left, and the page said that today's fun time is used up and when it opens again |
| Homework after that | Pass | Open, and using no fun time |
| 15 minutes from the parent | Pass | Sent straight to the server, not pressed on a phone. The game came back by itself within seconds |
| Bedtime | Pass | Warned at 10 and 3 minutes. Homework was covered and came back when bedtime was undone. Nothing had been typed in it. Childline still opened |
| Pages at Meet, Zoom, Teams and Childline addresses | Pass | Never pictured. The parent was told the service and the times of calls, and nothing about Childline |
| Only Teams allowed | Pass | Meet said "This call is not open now". Teams opened |
| "Something on a call upset me" | Pass | With the parent at once. The child was told what happens next, and about Childline |
| Connection cut for two minutes | Pass | Fun kept counting. The pictures arrived afterwards |
| Restart | Pass | Still joined, with the fun already used remembered |
| Laptop removed on the parent page | Pass | The last limits held, and the toolbar sign turned to a warning |

## Not run

- A real Chromebook, sleep and the lid, a real Google account or console, real calls, and the older Chrome that some Chromebooks have.
- A second parent. There was one.
- Hours for calls. Only the choice of service was tried.
- Pressing "I still need this page", and watching free minutes turn into fun time. Both pass in the browser checks on a Mac.
- A full-screen game, and typed work under the bedtime cover.

# The power cut soon after an update, 29 December 2026

An earlier run that day found that cutting the power within ten minutes of an update left every file of Leftajar empty, and that it stayed broken until a newer version came. **A real Chromebook should mend itself, but that is unproven.** ChromeOS keeps new files in memory for ten minutes or more, so the files really are lost. Google's own Chrome checks the files of an extension that a policy installed, and fetches it again when they are damaged. The open Chromium on the test machine has that check switched off, so these runs switched it on by hand. These runs used the same machine and Chrome 160, Leftajar 0.2.7, a throwaway key and a pretend child. **Not a real Chromebook.**

| Check | Result | Seen |
|---|---|---|
| Power cut 52 seconds after 0.2.7 was first heard from, file checks on | Mended itself | Damage found at sign-in: the list of what each file should hold was there, but empty. The same version was fetched and in within 2 seconds. Still joined, and heard from 40 seconds later |
| Power cut again, file checks off | Broken | 23 of 23 files empty. Asked for updates and was offered nothing newer. No word from it |
| The same broken laptop, file checks on, update server stopped | Waited | Chrome asked again and again, less often each time. No word from Leftajar |
| Update server started again | Mended itself | Within 35 seconds, with nobody signing in again. Still joined, and working |

From Chromium's source, not seen: the check is on by default in Google's Chrome 140, 158 and 160, though Google can change that from afar. Chrome turns a damaged extension off until it is mended. The longest wait between two tries is about 30 minutes.

So the mend needs the update server, and while a damaged laptop cannot reach it, Leftajar is off: no pictures and no limits.

## Not run

- A power cut on a real Chromebook.
- Chrome 158. Its source was read, not run.
