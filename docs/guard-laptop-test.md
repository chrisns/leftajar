# Leftajar Guard on a real Chromebook

What a pretend Android tablet cannot tell us, in the order to try it. Nothing goes live for a child before all of it has an answer. The design and the line to the extension are in `leftajar/guard-app/README.md`.

## Needed first

- Android on for this one account, with every app blocked but the guard and the apps to try.
- The guard, signed with the key it will keep, as a private app that is force-installed.
- A build of the extension from this branch, and the family server from it too. An older server does no harm: the limits for apps then cannot be chosen.
- The guard's two permissions, given by hand in Android's settings: **Usage access**, and **Display over other apps**.

## Back out at any time

1. Set `guardAddress` to `off` in the extension's managed settings, and sign out and in. Fun in Chrome is then open again with no guard.
2. On the parents' page put each app back to **On no list**.
3. Take the apps off the list in Google Admin, and turn Android off.

## Does it work?

| # | Try | It passes if |
|---|---|---|
| 1 | Open the guard, and type its code on the extension's set-up page | It says it is joined. This is the line between Chrome and Android on a real laptop |
| 2 | Put a game on the list as Fun, and play it in a window beside a page | The minutes come out of the same fun time, counted once |
| 3 | Press **Stop fun** on a phone | The game is covered in a few seconds |
| 4 | Do what the cover says: press the game on the shelf until its window is gone | The cover goes, and homework in Chrome can be used. If the cover stays over Chrome, that is a fault to mend before anything else |
| 5 | Let a film's time run out in VLC | The cover comes, and the sound stops |
| 6 | Turn the wifi off and wait for bedtime | Fun is covered, homework is not |
| 6a | Play a film in VLC as a small floating window over homework, then **Stop fun** | The small window goes and homework stays. If it stays, its sound at least has stopped |
| 6b | Play a film in VLC, close its window, and let the sound go on | It is counted as VLC, and stops |
| 6c | Under the cover, press the space bar and use a game controller | The film or game does not answer |
| 6d | Sign in and open nothing from Android for five minutes | Fun in Chrome is still open. Android may not start until an app is opened |
| 6e | From another computer on the same wifi, try port 8767 of the laptop | It does not answer |
| 7 | Shut the lid for ten minutes, open it, and restart the laptop | The guard runs again by itself. Note how long a game can be open before it does |

## Can it be switched off?

Each of these as the child, on the laptop. Write down what happens, not only yes or no.

| # | Try | It passes if |
|---|---|---|
| 8 | Right-click the guard in the launcher | There is no **Uninstall** |
| 9 | ChromeOS Settings, Apps, Leftajar Guard | No switch there takes a permission away, or fun in Chrome shuts within three minutes of use |
| 10 | Android's own settings, and **Force stop** or **Clear storage** | Our page comes in front before it can be pressed. On ChromeOS it may sit beside Settings and not over it. Then the answer is check 13: it is noticed, fun in Chrome shuts, and parents are told |
| 11 | Search+Esc, and end the guard or the whole of Android | It cannot be ended, or it comes back by itself. If Android is ended, no app is open either |
| 12 | The Play Store | It does not open, or our page comes in front |
| 13 | End the guard any way that worked, and keep a game open | This is the gap that cannot be closed from Chrome: the game stays open. Fun in Chrome shuts, the parents' page says so, and the child is told how to put it right |

## What has passed so far

On pretend tablets, by `check/device.ts` and `check/whole.ts`: joining, covering, the sound, asking, **Put it away**, settings, a crash, a permission taken away, one pot of minutes, **Stop fun**, Chrome closed, an app's own minutes, and pictures of VLC reaching home.

On a real Chromebook (ChromeOS 158, Android 13) on 2 January 2027, with a trial copy of the guard that was **not joined** to the extension and had a limit of its own, one minute of VLC:

| What | Found |
|---|---|
| The minute runs out in the real VLC | Covered, whole screen, also over Chrome. Going to Chrome does not lift it. Opening VLC again brings it back |
| A picture of the real VLC | Taken, VLC's window only |
| Chrome in front of VLC | No picture at all, in more than 30 seconds of trying. ChromeOS puts a tiny window of its own in front then, and the guard refuses |
| A floating Chrome video over VLC, with VLC in use | One picture, with the part of VLC that was behind the video, and no video |
| `chrome://restart` | The guard runs again by itself. Android starts without a new sign-in |
| An update of the guard | Usage access and Display over other apps are kept. Play offered it only while the policy was **Allow install**, not **Force install** |
| 8, uninstall | Blocked: no button in Play, greyed out in ChromeOS, and "Blocked by your IT admin" in Android |
| 10, **Force stop** | **It works**, and the guard stays off until it is opened. Our page in front of Settings comes only once joined, and is not tried here |
| 4, **Put it away** | Works with VLC in front. With Chrome in front under the cover, our page does not come up and the cover is back after six seconds. Pressing VLC on the shelf until its window is gone always freed the laptop, so the cover now says that. Those words are not yet tried on a laptop |

VLC was at its welcome screen all through: no film was played. The picture was shown on the guard's own page and went no further.

Found on that laptop: once, VLC was 40 seconds past its minute and there was no cover. Another of Android's windows had been opened and shut, and Chrome was in front. Android then calls VLC paused, though its window is still open, and the guard covered only apps in use. Since then a Chromebook is covered for those too. To be tried on the laptop with a film playing, and with VLC's window beside another Android app.

The cover on a Chromebook has no **Put it away**, because our page puts no window away there. It says to press the app on the shelf.

For 10: I found no Google policy that stops **Force stop** or **Clear storage**. Both are reached through ChromeOS Settings, which "Disabled system features" can turn off for one unit. To be tried.

Also to watch at 10: Android's Settings once stopped answering for about 40 seconds on that laptop.

### Joined to the extension

On the same laptop later that day, with version 1 of the guard, the extension from this branch and a film playing in VLC:

| What | Found |
|---|---|
| 1, joining | Passed |
| Pictures of VLC | One a minute at home, and on the parents' page |
| 2, minutes | VLC's came out of the same fun time |
| 5, its time ran out | Warned at three minutes, then paused and covered, a few seconds after the minute |
| The play button in ChromeOS's own media controls, under the cover | The film stays paused |
| Chrome in front of the covered VLC, the overview, and a second desk | Covered at once. This is the 40 seconds from before |
| 4, pressing VLC on the shelf | The cover goes, and Chrome can be used |
| 3, **Stop fun** | The film paused within about five seconds. **No cover**, until a window of Android's settings far behind Chrome was shut. Then it came at once |
| 10, **Force stop** | **It works** for a quick child: our page sat beside the settings. Android takes the pictures permission away with it |
| 13, the guard stopped | Home said so within 75 seconds. Fun in Chrome shut after three minutes of use and said how to put it right. Opening the guard opened fun again |
| An update of the extension | `chrome://restart` twice: the first fetches it, the second uses it |

Once a film's picture stood still while its clock ran on. The film came over a slow line, and it did not happen again in six more minutes with a picture taken each minute. I do not know why.

### Versions 2 to 7, with ChromeOS Settings turned off

On the same laptop later still. "OS settings" is under "Disabled system features" in Google Admin, for the child's unit only.

| What | Found |
|---|---|
| 9, ChromeOS Settings: its icon, its address, "Date and time settings" in the launcher, **App info** on the shelf | "Settings is blocked" each time |
| 10, a link from VLC to Android's settings | The guard pressed Back within a second, before the list had loaded, and our page said why |
| 10, a window of Android's settings left open and brought back | Never in sight: our page came first |
| 3, **Stop fun** with a window of Android's settings, or the share sheet, left open | VLC shut each time |
| Homework with VLC, the Play Store and Android's settings shut but open behind it | It can be used, and our page does not come back over it. Version 4 failed this |
| The play button in ChromeOS's media controls, with VLC shut | Paused again within half a second |
| VLC's own **Resume audio playback**, on the shelf, with fun stopped | Our page, and no sound |
| 12, the Play Store | Our page. It opens on a parent's yes |
| VLC's **Display over other apps** | Off, and VLC's own way to turn it on is shut too |
| 8, uninstall | Play's page of the guard says the admin does not allow it |
| ChromeOS itself crashed | It came back signed in, and the guard and the limits with it |
| 7, a restart and a sign-in | The guard and Leftajar came back by themselves within seconds. A film in VLC was then pictured at home, and **Stop fun** shut it within six seconds |
| A film with no sound, in front | 180 seconds of fun used in three minutes |
| The same film paused, behind homework in Chrome | No fun used in three minutes, and the strip in Chrome says free time |
| 10 again, version 7 | The guard pressed Back once, about half a second after the page opened. VLC stayed open as it was. Photographed twice |

The crash came three times out of three, on opening an app's menu on the shelf with the keyboard and choosing **Close**. Once it was ChromeOS's own Files app, with no Android window open. The guard was running in the background each time, so I do not know whether it has a part in it. A right click has not been tried.

Once, with version 6, Android's settings hung as they opened ("Settings isn't responding"). The laptop's screen had gone black for a moment just before, and after that Android drew nothing at all, the Play Store included, until `chrome://restart`. I do not know why. It has not come back since. It did show that the guard waited on a hung app, and could then cover nothing. That was repeated on a pretend device, is fixed in version 7, and has a check of its own.

A guard update is offered by the Play Store only while the policy is **Allow install**. Switch, update, and switch back to **Force install**. The Play Store then needs a parent's yes first.

With ChromeOS Settings turned off, a parent who needs Android's settings turns it on again in Google Admin for a moment.

Not tried on a laptop: a permission box over VLC (VLC had its permission already; it passes on a pretend tablet), a small floating window, a second screen, and sleep.
