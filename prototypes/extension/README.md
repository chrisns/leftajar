# Chrome extension (prototype)

What runs on the laptop. It runs in Chromium 151 on a desktop computer, with a pretend server (`scripts/browser.ts`) and with the real one (`app/test/e2e/browser.ts`). It has never run on a Chromebook, with a managed account, or force-installed.

## Use it

```
npx vitest run extension                                  # from prototypes/: hand-written Chrome, in-process server
ENGINE=@prototype/engine-a npx vitest run extension        # the same, over a real engine
npm run typecheck -- extension
cd extension
node scripts/build.ts @prototype/engine-a                  # unpacked extension in dist/
node scripts/browser.ts @prototype/engine-a                # builds it and drives it in the cached Chromium
```

There is no default engine. Any package that exports `decide` fits (`src/engine.ts`), by name or by full path. One that exports `engine` with an `outlook` also supplies the words the child reads. The assembled system uses `app/src/engine/index.ts`. Building without naming one fails.

## How it works

`review()` in `src/worker.ts` is the whole thing: count the time since last time, look at the browser, then make the browser match the rules. Every event and a half-minute alarm run it. It is safe to repeat, and all it needs is in storage, so Chrome may stop the worker at any point.

| File | Job |
|---|---|
| `counting.ts` | Which tab a second belongs to, today's total, activity spans, warnings |
| `rules.ts` | Verdicts into network rules, which hold while the worker is asleep |
| `enforce.ts` | Covers open pages, including what network rules miss: encoded addresses, doubled slashes, in-page moves, `data:` |
| `commands.ts`, `pictures.ts` | What a parent can do |
| `link.ts` | Enrolment, held sync, upload queues |
| `tabs.ts` | `describe()` is the only way a page gets into a queue or a message. Help sites come out as nothing |
| `restart.ts` | Starting again, for a new version or for stuck alarms, and putting our own pages back after |
| `store.ts` | Saved state, one key each. Today's total is separate from the upload queue |
| `frames.ts` | Holds videos still in a covered page's frames, and closes picture-in-picture |
| `content.ts`, `popup.ts`, `blocked.ts` | The cover, the child's popup, the block page |

## Choices to argue with

- Time out covers the page and does not close it, so unsaved work survives. The child cannot reach it to save.
- A gap over a minute counts as one minute: the laptop was asleep. It also ends the visit, so a visit never spans a night or an afternoon with the lid shut.
- A page that does not answer within two seconds (it is showing `alert()`, or has not arrived) is left until it does. The rest of the browser is not kept waiting.
- A blank tab counts as the strictest of the page that opened it and the sites framed in it.
- A tab a parent closes may ask "Leave site?". If the child says no it stays open, and the parent is told so.
- Nothing is deleted for being old, and no timed pause is forgotten, until the server's clock agrees.
- A command is acknowledged only once it is saved. With a full disk the rules still hold, but the server keeps repeating the command.
- A locked screen stops the clock even if music is playing. The contract does not say.
- Two minutes without input is idle, unless something is playing.
- Muted video still counts, or a silent game beside homework would be free.
- A picture is refused if the page was still loading, changed during it, or has a help site in a frame.
- The parent sees the tab being counted. An idle child, or one on a covered page, shows as no tab.
- A new version is taken as soon as Chrome offers it, by starting the extension again, once everything is saved. Chrome would otherwise wait for a rest that a held sync never gives it. That closes our block pages, so they are opened again with the reason the child was typing. Checked in Chromium with a pretend offer.
- Chrome rings alarms by the laptop's clock, so when that is put back they stop until it catches up. The worker looks every 20 seconds by a clock nobody can change, does the alarm's work itself, and starts the extension again once to get the alarms going. This keeps the worker alive all the time, which costs some battery.
- A page that keeps changing its title is one visit until a name has lasted ten seconds. Under a second left over from one visit goes to the next of the same kind, so what is listed adds up to what was charged.
- A closed homework page has no button to ask with. More free time would not open it, and nor would a yes to the site. It says to go and ask a parent.
- A question still waiting is sent again every hour, in case the server was put back from a backup. The server ignores one it has.
- An answer that arrives after it has expired, or whose time is over, gives nothing, but the question closes and the child is told.
- Before setting up, nothing is stopped.
- If the engine throws, the last network rules stay, and open pages are left alone.

## Known gaps

- **Enrolment code in managed settings.** It works here, but codes last minutes and managed settings can take hours. Sending the server address that way and typing the code is realistic.
- **Tab list.** The contract sends only the tab in use. The list is shown to the child in the popup and goes no further.
- **Problems on the laptop** (refused rules, a broken engine, records set aside) show only in the popup. The contract has no way to tell a parent.
- **Redirects from help sites** through another domain are blocked and logged. See the main README.
- **Titles.** A search for a help site keeps its words in the title, because the contract keeps titles. The popup tells the child that titles can include what they searched for.
- **Rules in the popup.** The child sees what is left, what is watched, and any day that is kept, but not the list of sites and hours.
- **Clock, offline.** A wrong clock can make closing time come late, or bring the next day's time or the end of a timed pause early, until the server answers. Minutes played are still charged. Tested only against a pretend Chrome that follows Chromium's alarm rule; no real clock was changed.
- **Setting up again after the server lost its records.** The laptop tells the server today's total again. Earlier days are not told again, and the list of pages is gone. A question that was waiting is asked again, so a server that remembers the old one shows it twice.
- **Blank tabs.** If the page that opened one has closed or moved to another site, only its site is known, not the page. A tab whose link has not arrived yet has no address and is not judged until it does.
- **The page's own dialogue.** One opened after the cover, with `showModal()`, is drawn above it.
- **Developer tools** can remove the cover; it comes back, but a determined child can stop the script. Turn them off by policy.
- **Saving** compares every saved value, waiting pictures included, each time. Fine for twenty pictures at most, but not measured on a slow laptop.
- **Encoded slashes.** `/%2Fshorts` is not read as `/shorts`, because servers differ on it.
- **Frames** inside a page are not judged, except in a blank tab.
