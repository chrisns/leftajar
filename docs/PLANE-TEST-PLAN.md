# Test plan: a day on a plane

Use the pretend child, never a real one. Neither part changes a setting in Google Admin. Write what you saw in [TESTED-ON-CHROMEOS.md](TESTED-ON-CHROMEOS.md).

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

## B. Films kept in Leftajar

VLC for Android stays off: Leftajar cannot picture, limit or close an Android app, so it would play after bedtime. Leftajar has its own film player instead. VLC's engine is in it, walled off, for what Chrome cannot play. What passed on the ChromeOS test machine is in [TESTED-ON-CHROMEOS.md](TESTED-ON-CHROMEOS.md). A real Chromebook has more kinds of film and a slower processor, so all of it is worth doing again.

Have an `.mp4`, an `.mkv` and a `.webm`, each longer than ten minutes, and one with its `.srt` file.

| | Do | Should happen |
|---|---|---|
| B1 | In Files, pick a film, then **Open**, **Leftajar** | It asks once, then the film plays with sound, and the strip says "Fun time" |
| B2 | Do the same with the other kinds, then with an `.avi`, and one with Dolby sound | They play, after "One moment." for those two. Write down whether they are smooth, full screen, for ten minutes, and how hot the laptop gets |
| B3 | Press **Keep this film in Leftajar** for each. Delete them from Files, and empty the Trash | They are listed on the **Films** page |
| B4 | Wi-Fi off. Restart. Open **My time**, then **Watch a film** | They are still there, and play from where they were left |
| B5 | Play one full screen up to bedtime | The warnings show over it. At bedtime it stops, leaves full screen, and makes no sound |
| B6 | Shut the lid while a film plays before bedtime, and open it after | It is covered, and silent |
| B7 | Press keys, media keys, and reload the page | The film does not start |
| B8 | Use a code | It is open for the hour, and goes on from where it was |
| B9 | Open a film together with its `.srt` file, keep it, and open it from the list | The subtitles are there each time |
| B10 | Close a film part-way, in each player, and open it again from the same folder | It carries on from there |
| B11 | Look at free space with the family's films kept | At least 3 GB is left. Leftajar refuses a film that would leave less |

**Films left in Files.** They would play in Gallery, or in the preview that the space bar opens, at any hour. The settings under [Films](../docs-site/pages/setup-policies.md#films) shut both, and a double-click then opens the film in Leftajar. Pictures and worksheets still preview.
