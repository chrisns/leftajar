# Parts of 0.2 and 0.3

> **Warning: unfinished. Do not use this with a real child, and do not put it on the internet.** Some tests fail. It lacks protections that [0.1](../leftajar/README.md) has, against requests from other websites and against guessing passphrases. It has never run on a Chromebook.

Work on time limits and on reading words in pictures, shared to show where Leftajar may go next.

| Folder | What it is |
|---|---|
| `contract/`, `rules/`, `enforce/`, `control/`, `parent/` | The parts of 0.2 |
| `find/` | The parts of 0.3 that read words in a picture |
| `merge/` | How the parts were joined |
| `trial/` | 0.2 joined to a copy of 0.1. Run `npm ci` and `npm test` here |

The separate parts do not all pass their tests here. They compare themselves with 0.1, which has changed since: 60 of 348 tests fail beside the 0.1 in this repository, and the types in `control/` no longer match it. The tests in `trial/` are the ones to run.

**The checks on GitHub leave this folder out.** They cover `leftajar/`, version 0.1, and nothing here. The failures above are known, no test has been switched off to hide them, and a green tick says nothing about this code.
