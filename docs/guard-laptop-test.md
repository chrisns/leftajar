# Leftajar Guard on a real Chromebook

What a pretend Android tablet cannot tell us, in the order to try it. Nothing goes live for a child before all of it has an answer. The design and the line to the extension are in `leftajar/guard-app/README.md`.

## Needed first

- Android on for this one account, with every app blocked but the guard and the apps to try.
- The guard, signed with the key it will keep, as a private app that is force-installed.
- A build of the extension from this branch, and the family server from it too. An older server does no harm: the limits for apps then cannot be chosen.
- The guard's two permissions, given by hand in Android's settings: **Usage access**, and **Display over other apps**.

## Does it work?

| # | Try | It passes if |
|---|---|---|
| 1 | Open the guard, and type its code on the extension's set-up page | It says it is joined. This is the line between Chrome and Android on a real laptop |
| 2 | Put a game on the list as Fun, and play it in a window beside a page | The minutes come out of the same fun time, counted once |
| 3 | Press **Stop fun** on a phone | The game is covered in a few seconds |
| 4 | Press **Put it away** on the cover | The game stops, and homework in Chrome can be used. If the cover stays over Chrome, that is a fault to mend before anything else |
| 5 | Let a film's time run out in VLC | The cover comes, and the sound stops |
| 6 | Turn the wifi off and wait for bedtime | Fun is covered, homework is not |
| 7 | Shut the lid for ten minutes, open it, and restart the laptop | The guard runs again by itself. Note how long a game can be open before it does |

## Can it be switched off?

Each of these as the child, on the laptop. Write down what happens, not only yes or no.

| # | Try | It passes if |
|---|---|---|
| 8 | Right-click the guard in the launcher | There is no **Uninstall** |
| 9 | ChromeOS Settings, Apps, Leftajar Guard | No switch there takes a permission away, or fun in Chrome shuts within three minutes of use |
| 10 | Android's own settings, and **Force stop** or **Clear storage** | Our page comes in front before it can be pressed |
| 11 | Search+Esc, and end the guard or the whole of Android | It cannot be ended, or it comes back by itself. If Android is ended, no app is open either |
| 12 | The Play Store | It does not open, or our page comes in front |
| 13 | End the guard any way that worked, and keep a game open | This is the gap that cannot be closed from Chrome: the game stays open. Fun in Chrome shuts, the parents' page says so, and the child is told how to put it right |

## What has passed so far

On a pretend tablet with Android 13, by `check/device.ts` and `check/whole.ts`: joining, covering, the sound, asking, **Put it away**, settings, a crash, a permission taken away, one pot of minutes, **Stop fun**, and Chrome closed. Not by these: several windows side by side, sleep, a restart, and anything that only ChromeOS has.
