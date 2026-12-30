# Test plan: a day on a plane

**Nothing here has been run on a real Chromebook.** Use the pretend child, never a real one. Part A needs no change to any setting. Part B changes Google Admin, so a parent says yes first. Write what you saw in [TESTED-ON-CHROMEOS.md](TESTED-ON-CHROMEOS.md).

## A. Codes, games and saved films

Set up codes from **Limits and sites**, with the key in the parents' real 1Password. Save a short film of your own in Downloads as `.mp4`, and again as `.mkv`. Then turn the laptop's Wi-Fi off, and stay off to the end of A7.

| | Do | Should happen |
|---|---|---|
| A1 | Use up the fun time, or wait for bedtime. Open a listed game | It is shut, with a box for a code |
| A2 | Type a wrong code, then the one 1Password shows | Refused, then an hour of fun |
| A3 | Type the same code again | Refused |
| A4 | Play a web game that keeps itself on the laptop | Works. Write down which game |
| A5 | Restart. Sign in with the password, then try the PIN another time | The time left is remembered, and the used code is refused |
| A6 | Shut the lid for an hour. Set the laptop to New York time. Use another code | It works, and says the time at home |
| A7 | At bedtime with no code, open each film from Files | Gallery plays it and Leftajar does not stop it. Write down which of the two play, with sound |
| A8 | Wi-Fi on again | The parents' page lists the codes that were used |

## B. VLC for Android

VLC is an Android app. Android apps are off for a managed account, so today a child cannot have it.

**Before you change anything**
- Leftajar cannot picture, limit or close an Android app. It says "Outside Chrome" and no more. So VLC needs no code, uses no fun time, and opens after bedtime.
- Turning Android off again deletes what was saved in the apps. Do not use that switch as a timer.
- [Google's page](https://support.google.com/chrome/a/answer/7131624?hl=en) says that without the paid ChromeOS upgrade Android apps can be managed "for users only". It asks for a subscription named Android Enterprise, and gives no price. **Stop if it asks for money or a card.**
- Laptops here are not enrolled. A second setting, for laptops the organisation does not manage, may matter.

| | Do | Should happen |
|---|---|---|
| B1 | In Google Admin, on a unit that holds only the pretend child: allow Android apps, set **Block all apps, admin manages allowlist**, and add only VLC | Saved, at no cost |
| B2 | On the laptop, reload `chrome://policy` | `ArcEnabled` is `true` for the pretend child |
| B3 | Open the Play Store. Look for VLC and for any game | VLC can be installed. Nothing else can |
| B4 | Look in Chrome and in **Apps** in Settings | Leftajar is still on and still locked. No other Android browser or app that opens web pages |
| B5 | Wi-Fi off. Open both films in VLC from Downloads | Both play, with sound and subtitles |
| B6 | Restart with Wi-Fi off, and open VLC again | It still opens. An app that needs to be online first is no use on a plane |
| B7 | Wi-Fi on. Try to open a web address, a network stream and a shared folder in VLC | Write down what it can reach. It would go round Leftajar and the blocked addresses |
| B8 | Play a film after bedtime, for ten minutes | It plays. The day shows "Outside Chrome", and fun time does not move |
| B9 | Look at free space, and at how the laptop runs with Leftajar and VLC together | Write down both |

**Then decide.** If Gallery played the family's films in A7, VLC adds nothing but a gap, and is best left off. If only VLC plays them, choose between changing the films to `.mp4` and accepting what B7 and B8 showed.
