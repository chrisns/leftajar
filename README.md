# Leftajar

Leftajar takes a picture of a child's Chromebook screen once a minute and shows it to their parents, openly. The child is told before it starts, can always see the sign, and can look at the same pictures. It can also limit fun time. Homework stays open unless a parent sets a bedtime for it. The pictures stay at home, inside Home Assistant, and are deleted after a few days.

**Read the documentation: https://chrisns.github.io/leftajar/**

## Where it stands

Written for one household.

- **It passed every check in a ChromeOS virtual machine**, with a pretend child and stand-in pages: [what was tested](docs/TESTED-ON-CHROMEOS.md).
- **It has run on one real Chromebook with a real Google account**, pictures and time limits both, with a pretend child. That night its server moved into Home Assistant, and the laptop carried on. No real child has used it. Start with a pretend one, as the guide does: [what has been seen, and what has not](leftajar/INSTALL.md#proven-and-not).

It needs a Chromebook that no school or company manages, a Google Workspace or Cloud Identity account with its own domain, and Home Assistant at home, on an https address.

## What is here

| Folder | What it is |
|---|---|
| [`leftajar/`](leftajar/README.md) | The extension, the server, the parent's page, the release tool and their tests |
| [`leftajar/INSTALL.md`](leftajar/INSTALL.md) | How to put it on a laptop, and what to do when something goes wrong |
| [`docs/`](docs/FIRST-CHROMEBOOK.md) | The first 20 minutes on a real Chromebook, and the ChromeOS test |
| [`docs-site/`](docs-site/README.md) | The documentation site, built from the guides |
| [`docs/README.md`](docs/README.md) | My working notes: research, plans, reviews and patches. A record, not a guide |
| [`leftajar-next/`](leftajar-next/README.md) | **Unfinished, and unsafe to run for real.** Parts of the next versions. Some tests fail, and it lacks protections that `leftajar/` has against requests from other websites and against guessing passphrases. Do not use it with a real child or put it on the internet |
| [`prototypes/`](prototypes/README.md) | Early experiments |
| `tools/` | A ChromeOS virtual machine for testing |

## Run the tests

You need Node 22.18 or later.

```sh
cd leftajar
npm ci
npm run check                      # types, then tests
npx playwright install chromium    # once, for the next line
npm run browser                    # the parts that need a real browser, about seven minutes
```

`npm run prove` runs everything together and takes about eight minutes. [`leftajar/README.md`](leftajar/README.md) says more.

## Before you use it

A picture can show other people: friends in a shared document, or a class on a call. Tell them, and know the law where you live. Leftajar must never be used to watch somebody in secret.

## Licence

[MIT](LICENSE), for what is written here. The built extension also has VLC's engine in it, for films that Chrome cannot play. That is under the GPL, version 2 or later. I built it from VLC's source with the recipe from [libvlc-wasm](https://github.com/lucasgelfond/libvlc-wasm). [Where that source is, and how to build it](leftajar/extension/vlc-engine/README.md). The documentation site uses fonts under the SIL Open Font License, which are fetched when it is built.
