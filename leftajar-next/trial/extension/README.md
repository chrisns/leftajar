# The extension

> **Warning: unfinished. Do not use this with a real child, and do not put it on the internet.** It lacks protections that [0.1](../../../leftajar/README.md) has, against requests from other websites and against guessing passphrases.

Takes one picture a minute of every Chrome window on show, while the laptop is in use, and sends it to our server. Read the README one level up first.

| File in `src/` | What it does |
|---|---|
| `worker.ts` | Listens to Chrome and keeps the one-minute timer. Joins the laptop |
| `minute.ts`, `windows.ts` | One minute's work: which windows show, picture each, or say why not |
| `page.ts` | May this page be pictured? The camera and the sign both ask here |
| `shelf.ts`, `shelf-database.ts` | What is waiting to be sent, and when to drop the oldest |
| `send.ts`, `update.ts` | Heartbeat, sending, and restarting into a new version |
| `state.ts` | Everything else that must survive, and the steps from older versions |
| `enforce/` | Counts, warns, shuts and asks. It has its own README |
| `setup.ts`, `day.ts`, `sign.ts` | What people see: joining, My pictures (drawn by `parent/`), the pinned sign |

## Rules it follows

- **In use** means unlocked, and touched in the last two minutes, or making sound, or playing a video.
- **A page left out leaves no trace**: nothing in a message, a note, the console or what is saved. If we cannot look inside a page, it is left out.
- **Missed time** in one run of the browser was sleep, so it is `not-in-use`. After a restart, or if the timer was lost, we say nothing and the server shows `no-word`.
- **The shelf** holds 3,000 pictures, 300 MB or 7 days. What is dropped becomes a `no-room` gap.
- **Words of a page** are copied only from Google documents, by `find/`, just after the picture and under the same check. They wait on the shelf until their minute has gone, and never hold one up.
- **Joining as another child** throws away what the last one had waiting.
- **An update** goes in when nobody has touched the laptop for a minute, or after an hour. Half-typed work or a running game holds it back, for a day at most. Chrome's page says it may put one in sooner, when our worker is asleep.
- **Asking for updates**: hourly at most, and only while the server has something newer. Chrome answers `throttled` for about five hours after each real look.

## Build and test

```sh
node extension/scripts/build.ts      # into extension/dist, to load by hand. It will not update itself
npx vitest run extension             # with a stand-in for Chrome
node extension/scripts/browser.ts    # in the real Chromium, about seven minutes
node extension/scripts/enforce-browser.ts   # the limits, about six minutes. Not between 23:00 and 04:00
node extension/scripts/measure.ts    # picture sizes and times on this computer
node extension/scripts/sites.ts https://...   # are these real, signed-out pages pictured?
```

`release/` calls `buildExtension({ out, updateUrl })` from `@leftajar/extension/build`. It copies the version from `package.json` and refuses a directory that is not an earlier build.

## At each release

1. Run `browser.ts --keep <directory>`. Put its `left.json` in `test/stored/<version>.json`, with `databaseVersion` added and the pictures and token replaced. Never change an older one. `0.2.0-in-use.json` is the limits of 0.2 after an evening away from home, made by running 0.2's own code.
2. Changing what is saved? Add a step in `state.ts` or `shelf-database.ts`. Never edit an old one.

## Settings the laptops need

- Force-install it with `override_update_url`, and pin it (`toolbar_pin`), or the child has no sign.
- Managed settings: `serverUrl` (https) and, if wanted, `laptopName`. Without `serverUrl` a parent types the address.
- Turn off guest and incognito windows. It sees neither.
- Leave the policy that disables screenshots off. It stops ours too.

A later version may ask for more permissions. Chrome grants them without a prompt when an extension is installed by policy.
