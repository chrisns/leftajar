# Leftajar

Leftajar takes a picture of a child's Chromebook screen once a minute and shows it to their parents, openly. The child is told before it starts, can always see the sign, and can look at the same pictures. The pictures stay on a small server at home and are deleted after a few days.

**Read the documentation: https://chrisns.github.io/leftajar/**

## Where it stands

This is version 0.1, written for one household.

- **It only shows.** Time limits are written for 0.2, which is not released and has not been on a Chromebook.
- **It passed every check in a ChromeOS virtual machine**, with a pretend child and stand-in pages: [what was tested](docs/TESTED-ON-CHROMEOS.md).
- **Nobody has yet run it on a real Chromebook with a real Google account.** Start with a pretend child, as the guide does.

It needs a Chromebook that no school or company manages, a Google Workspace or Cloud Identity account with its own domain, and a server at home that runs containers.

## What is here

| Folder | What it is |
|---|---|
| [`leftajar/`](leftajar/README.md) | The extension, the server, the parent's page, the release tool and their tests |
| [`leftajar/INSTALL.md`](leftajar/INSTALL.md) | How to put it on a laptop, and what to do when something goes wrong |
| [`docs/`](docs/FIRST-CHROMEBOOK.md) | The first 20 minutes on a real Chromebook, and the ChromeOS test |
| [`docs-site/`](docs-site/README.md) | The documentation site, built from the guides |
| [`docs/README.md`](docs/README.md) | My working notes: research, plans, reviews and patches. A record, not a guide |
| [`leftajar-next/`](leftajar-next/README.md) | **Unfinished, and unsafe to run for real.** Parts of the next versions. Some tests fail, and it lacks protections that 0.1 has against requests from other websites and against guessing passphrases. Do not use it with a real child or put it on the internet |
| [`prototypes/`](prototypes/README.md) | Early experiments |
| `tools/` | A ChromeOS virtual machine for testing |

## Run the tests

You need Node 22.18 or later.

```sh
cd leftajar
npm ci
npm run check                      # types, then tests
npx playwright install chromium    # once, for the next line
npm run browser                    # the parts that need a real browser, about ten minutes
```

`npm run prove` runs everything together and takes about twenty minutes. [`leftajar/README.md`](leftajar/README.md) says more.

## Before you use it

A picture can show other people: friends in a shared document, or a class on a call. Tell them, and know the law where you live. Leftajar must never be used to watch somebody in secret.

## Licence

[MIT](LICENSE). The documentation site uses fonts under the SIL Open Font License, which are fetched when it is built.
