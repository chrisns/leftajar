# The extension

Takes one picture a minute of every Chrome window on show, while the laptop is in use, and sends it to our server. Read the README one level up first.

| File in `src/` | What it does |
|---|---|
| `worker.ts` | Listens to Chrome and keeps the one-minute timer. Joins the laptop |
| `minute.ts`, `windows.ts` | One minute's work: which windows show, picture each, or say why not |
| `page.ts` | May this page be pictured? The camera and the sign both ask here |
| `shelf.ts`, `shelf-database.ts` | What is waiting to be sent, and when to drop the oldest |
| `gaps.ts` | Why a minute is missing |
| `send.ts`, `update.ts` | Heartbeat, sending, and restarting into a new version |
| `state.ts` | Everything else that must survive, and the steps from older versions |
| `setup.ts`, `day.ts`, `sign.ts` | What people see: joining, My pictures (drawn by `parent/`), the pinned sign |

## Rules it follows

- **In use** means unlocked, and touched in the last two minutes, or making sound, or playing a video.
- **A page left out leaves no trace**: nothing in a message, a note, the console or what is saved. If we cannot look inside a page, it is left out. So is one with a box on show for a password or a card number, or with a bank on show in a frame.
- **Missed time** in one run of the browser was sleep, so `not-in-use`, only if Chrome gave no sign of life for a minute and a half. If it did, the fault was ours, so `failed`. After a restart, or if the timer was lost, the clock was changed or home had not answered just before, we say nothing and the server shows `no-word`: away from the internet anybody can set the clock, and a clock put forward looks just like sleep. No more than a day of it is called sleep.
- **The time is home's.** After a jump of more than a minute and a half since the last minute, or any step back, home is asked the time before the next picture, for five seconds at most. If the clock went back and home is away, we carry on from the last minute. If it is then put right while home is still away, we go by it again. An answer from home that took more than 30 seconds to be read says nothing about the time. A picture or gap ahead of home's time and of the laptop's own was made while the clock was wrong, so it is dropped and shows as `no-word`.
- **Trouble shows.** After ten minutes of failing on the page in use, or at once if nothing can be saved, the sign has a **!** and the heartbeat says so. The same after half an hour, in all, in which Chrome would not let us look inside an ordinary page and nothing was pictured. A page we leave out never counts towards it. A minute that Chrome never finishes is given up after 90 seconds.
- **If no minute finishes for about 200 seconds**, we ask home the time and restart the extension. Put the clock back and Chrome's alarms stop, and nothing else brings them back. To notice, the worker keeps itself awake while the laptop is in use.
- **The sign's words** are set on each tab, because Chrome hides the ones for the whole browser once a tab has its own. When they change, the tabs on show are drawn again.
- **A tab that came and went** while a picture was taken spoils it. So does an address that changed. It tries once more in the same minute.
- **The shelf** holds 4,000 pictures, 600 MB or 7 days, or fewer days if the household keeps fewer. What is dropped becomes a `no-room` gap. This holds away from home and after restarts too. The one exception: if the time goes on by more than 3 days at once while home cannot be asked, and there was a restart or some hours of sleep since it last could, that may be the clock and not the days, so those days are not counted against what was already waiting. Only the longest such jump is left out, so a laptop off for days again and again keeps nothing for ever. It still goes once 7 other days have passed, or as soon as home tells us the time. So a laptop switched off for 8 days, then used away from home, may hold them for up to 7 days more.
- **Joining as another child** throws away what the last one had waiting. Joining again for the same child keeps it.
- **An update** goes in as soon as our worker stops. While the laptop is in use we keep it awake, so we restart it ourselves when nobody has touched the laptop for a minute, or after an hour.
- **After an undo** this version may meet what a newer one saved. It leaves what it cannot read as it was, and opens a bigger database as it is.
- **Asking for updates**: hourly at most, and only while the server has something newer than this version and than any that waits. Chrome answers `throttled` for about five hours after each real look.

## Build and test

```sh
node extension/scripts/build.ts      # into extension/dist, to load by hand. It will not update itself
npx vitest run extension             # with a stand-in for Chrome
node extension/scripts/browser.ts    # in the real Chromium, one part after another, about fifteen minutes. --part windows does one
node extension/scripts/measure.ts    # picture sizes and times on this computer
node extension/scripts/sites.ts https://...   # are these real, signed-out pages pictured?
```

`release/` calls `buildExtension({ out, updateUrl })` from `@leftajar/extension/build`. It copies the version from `package.json` and refuses a directory that is not an earlier build.

## At each release

1. Run `browser.ts --keep <directory>`. Put its `left.json` in `test/stored/<version>.json`, with `databaseVersion` added and the pictures and token replaced. Never change an older one.
2. Changing what is saved? Add a step in `state.ts` or `shelf-database.ts`. Never edit an old one.

## Settings the laptops need

- Force-install it with `override_update_url`, and pin it (`toolbar_pin`), or the child has no sign.
- Managed settings: `serverUrl` (https) and, if wanted, `laptopName`. Without `serverUrl` a parent types the address.
- Turn off guest and incognito windows. It sees neither.
- Leave the policy that disables screenshots off. It stops ours too.

A later version may ask for more permissions. Chrome grants them without a prompt when an extension is installed by policy.
