# Leftajar

Leftajar takes a picture of a child's Chromebook screen once a minute and shows it to their parents, openly. The child is told before it starts, can always see the sign, and can look at the same pictures. It can also limit fun time. Homework stays open unless a parent sets a bedtime for it. The pictures stay at home, inside Home Assistant, and are deleted after a few days.

**Read the documentation: https://chrisns.github.io/leftajar/**

## Where it stands

It works on one real Chromebook, with a real Google account and a pretend child. No real child has used it yet. [What has been tested, and what has not](https://chrisns.github.io/leftajar/status.html).

You need a Chromebook that no school or company manages, Google Workspace or Cloud Identity with a domain of your own, and Home Assistant at home on an https address. [How to set it up](https://chrisns.github.io/leftajar/setup-plan.html).

It is written for one household. Each family must publish its own private copy of the extension: the one in the Chrome Web Store is only for mine.

## What is here

| Folder | What it is |
|---|---|
| [`leftajar/`](leftajar/README.md) | All of the code: the extension, the server, Home Assistant's part, the release tool and the tests |
| [`docs-site/`](docs-site/README.md) | The guide, which is the documentation site |
| [`docs/`](docs/README.md) | My working notes. A record, not a guide |
| [`leftajar-next/`](leftajar-next/README.md) | **Unfinished, and unsafe to run.** It lacks protections that `leftajar/` has. Do not use it with a real child or put it on the internet |
| [`prototypes/`](prototypes/README.md) | Early experiments |
| `tools/` | A ChromeOS virtual machine for testing |

## Run the tests

You need Node 22.18 or later.

```sh
cd leftajar
npm ci
npm run check                      # types, then tests
npx playwright install chromium    # once, for the next line
npm run browser                    # the parts that need a real browser, a few minutes
```

## Before you use it

A picture can show other people: friends in a shared document, or a class on a call. Tell them, and know the law where you live. Leftajar must never be used to watch somebody in secret.

## Licence

[MIT](LICENSE), for what is written here. The built extension also has VLC's engine in it, for films that Chrome cannot play. That is under the GPL, version 2 or later. I built it from VLC's source with the recipe from [libvlc-wasm](https://github.com/lucasgelfond/libvlc-wasm). [Where that source is, and how to build it](leftajar/extension/vlc-engine/README.md). The documentation site uses fonts under the SIL Open Font License, which are fetched when it is built.
