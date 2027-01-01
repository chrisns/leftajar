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
| 4 | Press **Put it away** on the cover | The game stops, and homework in Chrome can be used. If the cover stays over Chrome, that is a fault to mend before anything else |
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

On pretend tablets with Android 11, 13 and 16, by `check/device.ts` and `check/whole.ts`: joining, covering, the sound, asking, **Put it away**, settings, a crash, a permission taken away, one pot of minutes, **Stop fun**, and Chrome closed. Not by these: several windows side by side, sleep, a restart, and anything that only ChromeOS has.
