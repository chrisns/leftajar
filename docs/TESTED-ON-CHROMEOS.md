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

# One-time codes on ChromeOS, 30 December 2026

**Every check run passed.** The same virtual machine and Chrome 160, a throwaway key and a throwaway secret, a pretend child and stand-in pages. Version 0.2.8 of the test line, updated from 0.2.7 with a database from before codes. The codes were worked out on another computer by Node's own `crypto`. **Not a real Chromebook, and not 1Password itself.** Times are UK.

| Check | Result | Seen |
|---|---|---|
| The secret arrives | Pass | Home said it was on the laptop at the next check-in |
| A code with the network cable out | Pass | 00:27, long after fun had closed. The saved game came back by itself, with "The code gave you 1 hr of fun. It is open until 01:27 at home" |
| A code from half an hour before | Pass | Refused |
| The used code, with the clock put back to when it was new | Pass | "That code has been used" |
| The next code | Pass | A second hour, on the end of the first |
| The first code, after a second had been used and the clock had gone a day forward and back within seconds | Pass | Refused, as it is after any newer code. Leftajar may not have looked while the clock was wrong, so this proves little about clocks. The tests on a Mac do that |
| Restart, with home still away | Pass | The time left was remembered, the game opened, and the first code was still refused |
| Three wrong codes | Pass | "Too many wrong codes. You can try again in 1 min" |
| Home comes back | Pass | Both codes were told once, with their times |
| The parent takes both back | Pass | Accepted by home. The page was not looked at afterwards |
| A web game that keeps itself on the laptop | Pass | Opened with no network |
| A film opened from Files, with fun closed | **Not stopped** | Chrome's Gallery opened over everything. Leftajar cannot cover it. The test image has an empty Gallery, so whether the film plays was not seen |

## Not run

- A real Chromebook, 1Password on a phone, a real plane, and the lid shut for hours.
- Another time zone. It passes in the tests on a Mac.
- The settings from step 4 of INSTALL.md. Only the few that the test machine needs were on.
- YouTube downloads, Google Docs with no network, and a plane's own Wi-Fi.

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

# Leftajar 0.2.0 on a real Chromebook, 30 December 2026

**Every check run passed. The restart, the lid and a real call were not tried.** A real, managed Chromebook with Chrome 158, the real key, a pretend child on a test account and a pretend parent. Times are UK.

| Check | Result | Seen |
|---|---|---|
| Self-update from 0.1.0, installed by policy | Pass | In by itself about six minutes after it was offered, still joined. Chrome asked nothing about the new permission |
| Fun closed for the night | Pass | A game was left for a page that says why and when it opens. A page on no list was covered and offered "I still need this page" |
| "I still need this page" | Pass | The page came back at once as homework |
| Asking for more minutes, and a yes | Pass | The answer popped up on the page in use. While fun is shut for the night, the parents' page offers to move closing time as well, and then the game opens |
| Fun runs out in a full-screen video | Pass | Seven minutes set. A warning over the video, then out of full screen and covered |
| Homework all the while | Pass | Google Docs stayed open and said that it used no fun time |
| Bedtime with half-typed words | Pass | Every page covered, Google Docs too. The words were still there when bedtime was undone |
| A Meet address, with nobody in it | Pass | No picture. The parent was told the service and the time |
| "Something on a call upset me" | Pass | With the parent within seconds |
| The server moved into Home Assistant, at the same address | Pass | Heard within a minute. Pictures, minutes and "fun until" all arrived. Nothing was done on the laptop |

## Not run

- A restart, a PIN or password after one, the lid, and a power cut.
- A real call with a person in it, a second parent, and printing.

# Leftajar 0.2.2 on a real Chromebook, 30 December 2026

**Every check run passed.** The same Chromebook, child and parent, with the server in Home Assistant. Times are UK.

| Check | Result | Seen |
|---|---|---|
| Self-update from 0.2.0 | Pass | In by itself two minutes after it was offered. A tab that showed our own "Fun is closed now" page was closed by it |
| A code with the Wi-Fi off | Pass | A wrong one was refused, with the time at home. The right one opened fun for an hour, after closing time. The parents' page listed it once the Wi-Fi was back |
| "Fun stopped for today" in Home Assistant, over a running code | Pass | The game was closed within 9 seconds. Switched off again, fun came back |
| "Give 15 more minutes" in Home Assistant | Pass | Said on the laptop within about 12 seconds |
| An archive copy of a closed site | Pass | Closed. A copy of a fun site used fun time |
| Childline through a translator | Pass | Left alone: no strip, no picture |
| Minutes given back for tomorrow | Pass | Heard by the laptop within a minute |

## Not run

- The same code typed twice, a restart after a code, another time zone, and a game that works with no internet. The one tried, 2048, does not load.
- Copying comments from a real Google document. It is off for every child.

# Leftajar 0.2.3 on a real Chromebook, 30 December 2026

**The faults that 0.2.3 mends are mended.** The same Chromebook, child and parent, with the server in Home Assistant. Times are UK. Three small faults were found, listed below.

| Check | Result | Seen |
|---|---|---|
| Self-update from 0.2.2 | Pass | It waited while a document with typed words was open, as it should. It was in within two minutes of closing that |
| A code after "Stop fun" | Pass | A code used at 08:22, fun stopped at 08:45, the next code used at 08:52: open until 09:52 |
| "Stop fun in 5 min", then a code | Pass | Used at 08:54, before the stop at 08:58: open until 09:58, and the game stayed open past 08:58 |
| A wrong code, and the same code twice | Pass | Each was refused in its own words. The digits did not stay on the screen |
| Printing, in the print window only | Pass | Our time strip is not on the paper. A page that is shut prints its cover and nothing under it |
| `"helpLine": "none"` | Pass | No page of the child's named anybody |
| Old news on the child's page | Pass | "For today", and "has stopped fun until 09:15" |
| Google Meet not allowed | Pass | Our own page stood in its place, and said when calls are open |

Found, to be mended in 0.2.4:

- Our "not open" page could be drawn again just as the child clicked the code box, and the first digit was lost.
- The child's own list still gave the old end for a code that a parent had stopped. The parents' page, and the time itself, were right.
- A code used after "Stop fun in 5 min" overrides it, but the laptop can still say "will stop fun at 08:58" next to it.

## Not run

- Our own pages opening again after an update. The version before 0.2.3 does not note them, so only the next update can show it.
- A restart, a PIN, the lid, a real call, a second parent, and paper out of a printer.

# Leftajar 0.2.4 on a real Chromebook, 30 December 2026

| Check | Result | Seen |
|---|---|---|
| Self-update from 0.2.3 | Pass | In by itself about three minutes after it was offered |
| Our own pages through an update | Pass | "My pictures" and a "This site is closed" page were open before it, and open and working after it |
| The child's list, and the time left | Pass | The same as before the update |

The three faults found in 0.2.3 are mended. The lost digit and the stopped code's end were checked in Chromium, and the news of a stop by a test. None was seen again on the Chromebook, because nobody tried to repeat them there.

# Films kept in Leftajar, on a real Chromebook, 30 December 2026

**A film kept in Leftajar shuts at bedtime with no internet, and a code opens it.** The same Chromebook, Chrome 158, the pretend child, and test films of 13 minutes with a tone. 0.2.5 and 0.2.6 were made for this trial and went on this laptop only. "No internet" is Wi-Fi off. Times are UK.

| Check | Version | Result | Seen |
|---|---|---|---|
| An `.mp4` and an `.mkv` (H.264, AAC) and a `.webm` | 0.2.5 | Pass | They open from Files or with **Open a film**, and play with the sound sign on the tab |
| An `.avi` | 0.2.5 | Pass | Refused in plain words |
| Kept in Leftajar, one with its `.srt` | 0.2.5 | Pass | All three were kept, and the subtitles with theirs |
| A kept film, no internet | 0.2.5 | Pass | It went on from where it was left, with subtitles, and goes full screen |
| Bedtime at 10:22, full screen, no internet | 0.2.5 | Pass | Playing at 10:21:57. At 10:22:00 out of full screen and covered. By 10:22:04 the sound sign was gone |
| Keys under the cover | 0.2.5 | Pass | Space, K, the media play key and F5 start nothing. Ctrl+S offers only the page, not the film |
| A code at 10:23, no internet | 0.2.5 | Pass | Open until 11:23. The film went on from 8 min 50 s, where bedtime stopped it. The parents' page showed the code once Wi-Fi was back |
| The player's own menu | 0.2.5 | **Fail**, mended in 0.2.6 | It offered **Download**, which would put a kept film back in Files. In 0.2.6 it offers captions, speed and picture-in-picture only |
| The keyboard's menu key | 0.2.6 | Pass | It opens Chrome's menu on an ordinary page, and nothing on the film page |
| Kept films through an update | 0.2.6 | Pass | All three were still listed |
| Bedtime at 10:45, not full screen | 0.2.6 | Pass | Covered at 10:45:02. The 3-minute warning showed on time |
| **Take off this laptop** | 0.2.6 | Pass | It asked first, and removed each film |

ChromeOS asks once whether Leftajar may open the file. Its box can be partly off the left of the screen, with **Open** still in reach.

## Not run

- A right click with a real mouse, and the hidden **Keep** button on a film that cannot play. Both pass in Chromium.
- A warning over a film that is full screen.
- A restart, the lid, a real film, ten minutes full screen for heat, and free space.

# Films kept in Leftajar, on the ChromeOS test machine, 30 December 2026

**A film kept in Leftajar shuts at bedtime with no internet, and a code opens it.** ChromiumOS 160 in a virtual machine, a made-up child, and test pictures with a tone. It is not a real Chromebook, and it was not a released version. The version tried also had VLC's engine in it, for the `.avi`. The player that is here has not, and plays only what Chrome plays, so the three rows with an `.avi` say nothing sure about it. "No internet" is the machine's network link cut.

| Check | Result | Seen |
|---|---|---|
| Opened from Files with **Open**, **Leftajar** | Pass | ChromeOS asks once. A `.webm` played in Chrome's player and an `.avi` in VLC's |
| Kept, then deleted from Files, no internet | Pass | The `.webm` played, and used fun time |
| A restart | Pass | The kept film was still listed |
| Fun time runs out, no internet | Pass | Covered and silent |
| A code after that, no internet | Pass | Open for the hour |
| "Stop fun" while the `.avi` plays | Pass | Covered, and the sound sign left the tab |
| Bedtime while the `.avi` plays full screen, no internet | Pass | Playing at 09:38:50, with bedtime at 09:39. At 09:39:08 it was out of full screen, covered and silent |

Found on the way: with Gallery turned off, the space bar in Files still plays a film. Turning that off as well stops pictures and PDFs from opening there.

## Not run

- A real film, Dolby sound, and the lid. Subtitles and a real Chromebook came later: see below.

# VLC's engine behind its wall, on the ChromeOS test machine, 30 December 2026

**An `.avi` and films with Dolby sound play with no internet, shut at bedtime, and open with a code.** ChromiumOS 160 in a virtual machine, a made-up child, and test pictures of 10 minutes with a tone. It is not a real Chromebook. The version was made for this trial, from the commit "The package check holds VLC's wall and files to what was agreed", before that was put on top of 0.2.6. "No internet" is the machine's network link cut, from 11:25:23 to the end of the last row but one.

**The engine is the ready-made one**, from the npm package `libvlc-wasm` 0.2.1. It was not built here from VLC's own source. Its scripts were only put together differently, so that they start behind the wall.

| Check | Result | Seen |
|---|---|---|
| An `.avi` (MPEG-4, MP3), an `.mkv` (H.264, Dolby Digital) and an `.mp4` (H.264, Dolby Digital Plus), opened from Files | Pass | Each played, with the sound sign on its tab. ChromeOS asked once for each |
| All three at once | Pass | They went on playing in three tabs |
| Kept in Leftajar | Pass | The `.avi` and the `.mkv` were kept. The `.mp4` was not tried |
| The 3-minute warning over a full-screen film | Pass | Shown at 11:30:02 |
| Bedtime at 11:33, all three playing, one full screen | Pass | Playing at 11:32:55. At 11:33:03 out of full screen and covered, and the tabs muted |
| Keys under the cover | Pass | Space and K start nothing |
| A code at 11:33 | Pass | Open until 12:33. The film was back at 5 min 17 s, where bedtime stopped it, and waited for a press |
| A kept film after that | Pass | The `.avi` went on from where bedtime stopped it |
| The internet back | Pass | Home was told of the code |

After bedtime the crossed-out sound mark stayed, very faint, on the front tab until the page was next drawn. The page VLC is in was gone, and Leftajar had muted the tab.

In Chromium on a Mac, not here: with that page stuck for good while it plays, "Stop fun" still covers the film and takes the page away, and the tab was silent 3 seconds later. `films-browser.ts --part hung` checks it.

### The same, with the engine built from VLC's source

30 December 2026, the same test machine, made-up version 0.2.14, no internet from 12:12:47. The engine was built from VLC's own source with the published recipe. It is close to the ready-made one, but not the same file. It is the one in the package now: see `leftajar/extension/vlc-engine`.

| Check | Result | Seen |
|---|---|---|
| The same three films, all at once | Pass | Each played, with the sound sign on its tab |
| Kept in Leftajar | Pass | The `.avi` and the `.mkv` |
| The 3-minute warning over a full-screen film | Pass | Shown at 12:17:03 |
| Bedtime at 12:20, all three playing, one full screen | Pass | Playing at 12:19:54. At 12:20:04 out of full screen and covered, and the tabs muted |
| Keys under the cover | Pass | Space and K start nothing |
| A code at 12:20 | Pass | Open until 13:20. The film was back at 5 min 31 s and waited for a press |
| A kept film after that | Pass | The `.avi` went on from where it stopped |
| The internet back | Pass | Home was told of the code |
| The picture after a pause | Once wrong | Mostly grey blocks about 3 seconds after a pause, play and full screen, with three films going. It was right again 13 seconds later, when next looked at |

The grey blocks did not come back in 24 more tries with this engine on this machine: 12 pauses and 6 full screens on a page that read the picture several times a second, and 6 full screens in Leftajar's own player with two pictures each. Six full screens with the ready-made engine did not show them either. The cause is not known, and neither is whether the ready-made engine can do it too.

### On a real Chromebook, version 0.2.7

30 December 2026, Chrome 158 on a Celeron, with Wi-Fi off. Test films of 25 minutes at 720p, with the engine built from VLC's source.

| Check | Result | Seen |
|---|---|---|
| A film starts when it is opened | **Fail** | The `.avi` and the Dolby `.mkv` stayed black, with "One moment.", for 45 to 80 seconds. One click on the picture started them. Chrome gives VLC's page no sound until somebody presses inside it. Version 0.2.8 says to press the picture |
| Dolby Digital `.mkv`, Dolby Digital Plus `.mp4`, DTS `.mkv` | Pass | Each played with sound after that press |
| An `.avi` with its `.srt` subtitles | Pass | About 40% of one core. 15 minutes of film took 15 minutes |
| Pause, play and full screen | Pass | 3 pauses and 3 changes to full screen, with no grey blocks |
| The 10-minute and 3-minute warnings over a full-screen film | Pass | 13:33 and 13:40 |
| Bedtime at 13:43, full screen | Pass | Playing at 13:42:55. Out of full screen and covered by 13:43:01 |
| Keys under the cover | Pass | Space, K, the media play key and F5 start nothing |
| Kept in Leftajar | Pass | The `.avi` and the Dolby `.mkv` |

### On the same Chromebook, version 0.2.8

The same day, with Wi-Fi off from 13:55.

| Check | Result | Seen |
|---|---|---|
| A Dolby `.mkv` opened from Files | Pass | "Press the picture to start the film." One press started it, at 1 min 52 s, where it had been left |
| A film opened in a tab that had been pressed before | Pass | It started by itself |
| A broken `.avi` | Pass | It asks for a press, then says that it cannot play. It is not offered to keep |
| Bedtime at 14:00, two films playing, one full screen | Pass | Playing at 13:59:56. Both covered and muted at 14:00:01 |
| A code with two film tabs open | **Fail** | It said "next.say is not iterable", and the code was lost. In this and in 0.2.6, pressing anything on one film's cover could also lift the cover of the other. Mended for 0.2.9 |
| A code with one film tab open, at 14:02 | Pass | Open until 15:02. The `.avi` was back at about 20 min 30 s, where it stopped, with its subtitles |

### On the same Chromebook, version 0.2.9

The same day, two film windows side by side: an `.avi` and a Dolby film, both playing.

| Check | Result | Seen |
|---|---|---|
| "Stop fun" from the parent page | Pass | Both covered and muted |
| A wrong code in one | Pass | Refused in plain words. The other stayed covered |
| The right code | Pass | Both opened until 15:40, and both films came back where they had stopped |
| A paused film in a tab at the back | Pass | Over 7 minutes there used no fun time |
| Taking the next version with a paused VLC film open | **Fail** | 0.2.9 did not go in for about 15 minutes, until that tab was closed. A press on VLC's picture was taken for typing, and Leftajar does not update while somebody types. Mended for 0.2.10 |

### On the same Chromebook, version 0.2.10

A kept Dolby film played with sound from where it was left, and paused on a press.

The mend for the update that a paused film held back is proved in Chromium only. On the laptop the fault was seen, but not the mend: that needs one more update to arrive while a pressed, paused film is open.

Two ways for VLC's page to reach the internet were found and shut before these trials: sending itself to a site, and opening a call connection. Those are the ways I know of. This does not show that there are no others.

## Not run

- A real film, the lid, a restart, a right click with a real mouse, and heat over a whole film.

# Leftajar as the player for every film, 31 December 2026

**A double-click on a film in Files opens it in Leftajar, also from a network share, and a limit silences whatever is playing.** The policies are under [Films](../docs-site/pages/setup-policies.md#films).

## On the ChromeOS test machine, Chrome 160, with the change to come after 0.2.10

The share was a Samba server beside the machine. The large films are real ones. The others are test pictures with a tone.

| Check | Result | Seen |
|---|---|---|
| A 7.8 GB film, 1080p, Dolby Digital Plus, from the share | Pass | It played with sound. In 0.2.10 a film from a share stayed black in VLC's engine |
| The same film closed at 0:28, and opened again | Pass | It went on from 0:28. Chrome's own player does the same |
| An `.mpg` from the share | Pass | |
| A 12 GB film, 4K, HEVC | **Fail** | It opened, and the picture broke up. The machine has no video chip, and a real Chromebook was not tried |
| Bedtime at 15:18, a `.webm` in a tab behind and an `.mpg` in front, both with sound | Pass | Both covered and silent at 15:18:12 |
| Fun given back | Pass | The film was where it had stopped, and its tab was not muted |
| An icon for films, by policy | Pass, but plain | It opens a window of its own, with the strip, and the share is in its picker. Chrome gives it a letter F, and took no picture in four tries |
| "Stop fun" with a Dolby film playing in that window | Pass | A warning, then covered. Given back, it was where it had stopped |

## On a real Chromebook, version 0.2.10

| Check | Result | Seen |
|---|---|---|
| Double-click on an `.mp4` on the share | Pass | It played in Leftajar. Files says the choice was set by the organisation |
| The space bar on it | Pass | A blocked sign, and nothing played |
| Gallery, and `file:///media/fuse/` | Pass | Both blocked |
| A web app in a window of its own | Pass | It was in the pictures |
| A 12 GB film in 4K from the share | **Fail** | Black. This is the fault mended above |

In Chromium on a Mac, `enforce-browser.ts --part sound` checks that "Stop fun" silences a tab behind, a player inside another page, a floating video and a game, that the page cannot start them again, that homework plays on, and that nothing stays muted afterwards.

## On a real Chromebook, version 0.2.11, 1 January 2027

The share was added by policy, and the laptop was muted.

| Check | Result | Seen |
|---|---|---|
| The share in Files | Pass | There once, and it opened with no password |
| A 7.3 GB film, Dolby Digital Plus, from the share | Pass | A good picture, in time. The tab showed sound, which nobody heard. Chrome asked once more to open it with Leftajar |
| The same film closed at about 20:50, and opened again | Pass | It went on from there, after a few seconds of black |
| A 12 GB film, 4K, HEVC | **Fail** | Over 30 seconds to start, then the picture broke up into grey. One film was tried |

Looked into the same evening, on the same laptop (two cores). Its video chip does H.264, VP8 and VP9 up to 4K, and no HEVC. VLC's engine in an Android app of our own got through about 14 to 17 of the 24 pictures a second of a 4K HEVC film, and the picture broke up. An HD film in HEVC, in the same app, ran at an even 24. So 4K in HEVC cannot be had on this laptop.

Leftajar now says so, with the change to come after 0.2.11. On the ChromeOS test machine (Chrome 160, three cores, no HEVC), with the extension loaded by hand and a made-up user:

| Check | Result | Seen |
|---|---|---|
| A test picture in 4K, HEVC | Pass | After 2 seconds: "This film is in 4K, and this laptop cannot keep up with it. Pick an HD film." VLC's page was gone |
| The first 60 MB of a real 4K film, HEVC | Pass | The same |
| An `.avi` | Pass | It went to VLC as before, with no message |

The real laptop was asked only what the message goes by: it has two cores, and Chrome there says it cannot play HEVC.

## Not run

- The message that a 4K film is too much for the laptop, on a real Chromebook.
