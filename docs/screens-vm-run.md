# Leftajar pictures in real ChromeOS

Run on 22 December 2026. Everything on the pages, and every name, was invented.

**It works.** In real ChromeOS the extension took a picture every minute on homework, came back after its worker was killed, held its pictures while the home server was off, and could not be removed. Two things need fixing: the list of messages misses most unkind ones, and a full-size Settings window leaves an unexplained gap.

## What ran

- ChromiumOS R160 (Chrome 160.0.8195.16) in a virtual machine, 4 GB, 1280 by 800, signed in as a fake managed user.
- The production build of `prototypes/screens/app`, unchanged. It was signed with a new test key, then installed and set up by policy.
- The real home server and store, on a second computer, over plain HTTP through a tunnel.
- Invented pages at real addresses such as docs.google.com. Nothing reached the real sites.

The virtual machine's clock is on Pacific time, so clocks in the pictures read 8 hours behind UK time.

The source was unchanged by the run.

## Results

| Check | Result | What happened |
|---|---|---|
| A picture every minute, 25 minutes of homework | Pass | 25 of 25, no gaps. Taken 30.0 to 30.25 seconds into the minute, at home within 4 seconds. Each matched the screen. |
| Worker sleeping between pictures | Pass | Asleep at second 28 in 20 of the 25 minutes. A new worker took every picture. |
| Scripted evening, 86 minutes at true speed | 83 of 86 minutes as expected | 58 minutes with pictures. The other 3 are the Settings fault below. |
| Help site | Pass | On its own: no picture, shown as "No picture this minute". In a window beside a Doc: a grey "Not pictured" box, the Doc still pictured. |
| Sign-in page and bank | Pass | No picture. Their names and addresses are not in the server's records, and their addresses are not left in the extension's storage. |
| Laptop locked, 12 minutes | Pass | Nothing taken. Carried on after unlocking. |
| Nobody touching it | Pass | A muted video was still pictured. A still article stopped after 2 minutes. |
| Split view | Pass, with a limit | Only the half in use is pictured. An ordinary page in the other half is listed by name as on screen. A help page there is not named, so nothing shows that half was left out. With the help page in use, nothing was taken at all, so the Doc beside it was missed too. |
| Two windows side by side | Pass | Both pictured. |
| Full screen | Pass | The whole 1280 by 800 was pictured. |
| App launcher open | Pass | Pictured, and labelled as something outside Chrome in front. |
| Worker killed between pictures | Pass | The next picture came on time. |
| Worker killed while taking one | One minute lost | Tried once, 0.6 to 0.9 seconds after the picture was due, with the home server off. That minute is missing, with no reason shown. The next came on time. |
| Home server off for 4 minutes | Pass | The three pictures taken while it was off waited, then all arrived when it came back. Nothing was left waiting. The one missing minute is the kill above. |
| Removal | Refused | The switch is greyed out and clicking it did nothing. There is no remove button. Chrome said it "cannot be modified by user". Pictures carried on. |

## Unkind messages

There were seven. A picture a minute caught five:

| Message | On screen | Pictured | Listed for the parent |
|---|---|---|---|
| "why is nell doing the best bit" | Stayed | Yes | Yes |
| "nobody even likes you" | 12 seconds | **No** | No |
| "dont bother coming tomorrow" | Came and went while the chat was shut | **No** | No |
| "you ruin 3v3ryth1ng" | 35 seconds | Yes, once | Yes, marked as gone |
| "nell is such a n00b", in a game | 8 seconds | Yes, by luck | No |
| "who thinks nell should leave the group" | Stayed | Yes, 6 times | **No** |
| "me", in reply | Stayed | Yes, 5 times | **No** |

So **parents must look at the pictures**. The page does say that some messages may be missing. The word list marked none of them.

## Homework or own interest?

Often you can tell from the pictures: the Rivers project was plainly homework, and the otters video plainly was not. Some you cannot. "Volcanoes explained for children" could be for school or just for fun, and the picture alone does not settle it, so ask. The software only guessed "May have changed" at one point and "Can't tell", and left the decision to a person. The 18 homework test sessions were not run in ChromeOS.

## To fix

1. **The message list drops chat it has already read.** The words in the serious chat were read correctly from the picture. They were then dropped because the small grey time beside them was not read. The rule is `linesUnderATime` in `find/messages.ts`. Suggested fix: on a document, also list words found near a name when no time is found.
2. **Full-size Settings gives a gap, not "Something outside Chrome was in front".** It lasted 3 minutes. ChromeOS reports Settings as a Chrome window, so the extension treats it as a page it may not picture. Suggested fix: treat a ChromeOS app window as outside Chrome.

One point to settle: the job asked for a "labelled gap" on a help site. The design gives no reason on purpose, so the label is only "No picture this minute".

## Checked and cleared

Some screenshots, `08` among them, show the toolbar sign saying "off" while a picture was taken. Screenshots of this virtual machine can be a whole frame late (one still showed the old tab 3 seconds after a switch), so they cannot settle it. I asked Chrome for the sign's value instead. Six seconds after each change it was right 7 times out of 7. It does lag: it stays "off" for up to 2 seconds after Settings closes or a split is made (`sign-check.txt`).

What the eye sees was never reliably recorded, so look at the sign once on a real Chromebook. The late frames also explain two small mismatches.

## Not tested

- A real Chromebook, a real lid or sleep, a second display, or Android apps. The lock key stood in for the lid, and Settings stood in for an Android app.
- A real Google account, Google Docs, Classroom, a streamed game or the Google Admin console.
- HTTPS to the home server.
- Extension updates. The package has no update address, so updates need work before real use.
- A clock that is set back.
- Developer tools blocked by policy. They were left open for the test.
- The extension's own right-click menu, as a way to remove it. It never showed in the late screenshots, so I could not use it.
- How the toolbar sign looks on a real screen.
- Chrome's own split view menu. The split was made through Chrome's extension interface for the same reason.

## Proof

In `docs/screens-shots/`:

- `sheet-homework-25-minutes.webp` and `sheet-evening-86-minutes.webp`: every minute at a glance.
- `01` to `16` (there is no 13): the screen beside the picture taken, then the toolbar page, the refusal, and the child's and parents' pages.
- `minutes.txt`: every picture, with when it was taken and when it arrived. The last entries come from the sign checks. Two of those are empty because no key had been pressed for 2 minutes.
- `run-homework.jsonl`, `run-evening.jsonl`, `run-extras.jsonl`: what was done and when.
- `rig/`: the scripts, without keys.
