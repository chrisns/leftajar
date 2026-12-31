# Notes

These are my working notes for Leftajar: research, plans, reviews, designs I turned down and tests. They are a record, not a guide. To put Leftajar on a laptop, follow [the guide](https://chrisns.github.io/leftajar/setup-plan.html).

| Folder | What it is |
|---|---|
| `context/` | Can a computer tell homework from play? Methods, made-up sessions and results |
| `spec/` | What each part should do, with test cases |
| `platform/` | What Chrome and ChromeOS really do |
| `findings/`, `topics/` | Early research and design choices |
| `future/`, `ideas/` | Plans for later. Most are not built |
| `contest/` | Rival designs, and how one was picked |
| `swarm/` | Reviews, faults found and the patches that mended them |
| `knowledge/` | Facts and lessons from all of the above, with how sure each one is |
| `legacy/` | Notes on [the earlier project](legacy/README.md) |

## Before you rely on them

- **Many are out of date.** Each says what was true on the day it was written. Where a note and the code differ, trust the code.
- **PROVEN, DOCUMENTED and GUESS** say how sure a statement is. PROVEN often means in a test copy or a virtual machine, not on a real Chromebook.
- **Every child, parent, school and message is made up.** Real details were taken out before publishing, so some sentences are vaguer than they once were.
- **Some files they mention are not here.** Notes that explain a gap that is still open are held back, and so are a few private ones.
- **`leftajar-next/` and `prototypes/` are gone.** They were an unfinished 0.2 and early experiments. Many notes name them. The last commit that has them is [`be6fb62`](https://github.com/chrisns/leftajar/tree/be6fb6224a086af48dda0d9a77ca5aacb613f1c9).
- **The patches are a record.** They were made against older code and will not all apply. Their line numbers may be off by a little.
- **Nothing here is legal or medical advice.**
