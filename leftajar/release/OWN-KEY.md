# Releases from your own server, with your own key

The other way is a private Chrome Web Store item: `STORE.md`. This one needs no review by Google, but you hold a key that can put code on the laptops, and must look after it. The laptop that Leftajar has been tried on still takes its versions this way.

Laptops fetch each version from `https://leftajar.example.com/update/<folder>/update.xml`, served by Home Assistant. Each folder of releases is a channel: `trial`, `child-1`, `child-2`. The household says which one each child follows.

## Make the key, once

Whoever has it can put code on the laptops, so a person makes it, before any laptop has joined.

1. Close every other program working on this project. In `leftajar/`, run `npm ci`.
2. In `settings.json`, set `extensionId` to `""` and `signingKey` to a new file, such as `~/.config/leftajar/signing-2.pem`. `baseAddress` is your Home Assistant's address. Your own values go in `settings.local.json`, which git ignores.
3. Have a password manager make a passphrase of 20 characters or more. In `release/`, run `npm run create-key` and give it twice.
4. Put the extension ID that it prints in `settings.json`, and in Google's console: see below. **A row in the console with an old ID installs nothing, and says nothing.** Add a new row on every unit that has one, then remove the old row.
5. Put the key file and its passphrase in the password manager, and a copy of both offline. If either is lost, Leftajar must start again as a new extension.
6. Make `~/.config/leftajar/never-ship.txt`: the names of the children and parents, one on each line. A release refuses to run without it, and refuses any package that holds one.

## In Google's console

Follow [the policies page](https://chrisns.github.io/leftajar/setup-policies.html), with these differences in Leftajar's own row:

- Choose **+**, then **Add Chrome app or extension by ID**. Enter the ID, change **From the Chrome Web Store** to **From a custom URL**, and enter the update address.
- **Deployment settings > Installation URL**: the update address again.
- **Deployment settings > Update URL**: **Installation URL (see above)**. The console starts on the other choice, and with that one **it installs once and never updates**.
- **Minimum version required**: **No restriction**. **Version pinning**: **Not pinned**.

On the laptop, `chrome://policy` must show this in `ExtensionSettings`:

```json
{ "<extension ID>": { "installation_mode": "force_installed", "update_url": "https://leftajar.example.com/update/trial/update.xml", "override_update_url": true, "toolbar_pin": "force_pinned" } }
```

If `override_update_url` is missing or `false`, stop: that laptop would never update. A child on another channel needs a row of their own, on their own unit, with their own address.

## Release a version

| To | Run, in `release/` |
|---|---|
| Send a new version to the trial | `npm run release` |
| Give it to a child when the trial is happy | `npm run promote -- child-1` |
| Take a bad one back | `npm run undo -- 0.2.9`, with the version just before the bad one |
| Write the staged files again | `npm run restage` |
| See who has what | `npm run status` |

`npm run release` runs every test first. It then lists what changed and asks for `yes` and the passphrase. **Read the list.** A change in `worker.js` that nobody can explain is the alarm: stop. An agent can read it for you, but not the one that wrote the change. `npm run prove`, run beforehand, notes which code passed, and a release of that very code within 12 hours does not test it again.

Then copy what is inside `staged/` over what is in `releases/`, in the pictures' folder of Home Assistant. Take nothing away first. For a container:

```sh
docker cp staged/. homeassistant:/leftajar/releases/
```

Nothing needs a restart. A damaged or half-copied release is refused, and laptops keep what they have. The server tells each laptop within a minute, and it updates once nobody has touched it for a minute, or after an hour.

- `REFUSED` says why, and has changed nothing.
- `NOT FINISHED` means that the version is recorded but something after that failed. Put right what it says and run `npm run restage`. Do not run `release` again: that makes another version.
- `CHECK BEFORE YOU COPY IT` means that this version needs a newer Chrome than the last one. Copy it only when every laptop has that Chrome.

**Keep `history.json` and `kept/`,** and the file beside the key that ends `.last-version`. They are how a release knows which numbers are used, and how an undo finds the old code. Back them up after each release, but never commit them: they hold your address.

**After a release that mends a security fault,** and once every laptop has it and Chrome 158.0.8127.100 or newer, set the least version allowed for Leftajar (`minimum_version_required`) to that one. Set it too early and it switches Leftajar off. **Unproven.**

## With nobody at the keyboard

In `settings.local.json`, `"passphraseFrom"` takes the passphrase from 1Password's program `op`: `"op://Vault/Item/password"`, or `"op-environment://<its ID>/NAME"`. It goes to the release tool's memory and nowhere else. Then:

1. `npm run release` tests and builds, writes every changed line to `changes.diff`, and stops with nothing signed. It gives a code.
2. When somebody has read that file, `npm run release -- patch --agree <code>` builds again and signs. The code fits only those exact files.

**What that gives away:** any program that runs as you, while 1Password is unlocked, can get the passphrase. `"passphraseCache"` keeps it in a file, which is worse, and is only for development. **Before the first real child,** delete that file and the line, and make a new key and passphrase.

## Take a version back

An undo sends the older code out under a new, higher number, because Chrome never goes back.

1. If the server is the trouble, stop. An older server refuses to start.
2. `npm run undo -- <the version just before>`. Name no child, and everybody on the bad one goes back. Never go back past a version that mended a fault that protects a child.
3. Copy `staged/` to Home Assistant. Signing out and in on the laptop makes Chrome look at once.
4. It is mended when the phone shows the new number **and** a new picture.

Do not use `undo` after a new Chrome or for a stolen key. It mends neither.

## If the key is lost

Nothing can be sent to the laptops any more. Do steps 4 to 6 below. Leftajar goes on working until then.

## If the key may be stolen

**Not yet rehearsed on a laptop.** If a stranger has only the key, and cannot reach the server or Google's console, do steps 4 to 6 within a few days. **If this computer may be infected, do all of it now, from a different one.**

1. **Take Leftajar off.** On every unit, change its row to **Block, uninstall from Chrome**. On each laptop choose **Reload policies** on `chrome://policy`, and check that it has gone.
2. **Shut the update address.** In Home Assistant, **Settings > Devices & services > Leftajar**, choose **Disable**.
3. **Change what a thief could use.** Each child's Google password, and **Sign-in cookies > Reset**. If the computer was infected: the parents' passwords, Home Assistant, the domain name and GitHub, and look through the list of admins. Tell the children what happened. It is not their fault.
4. **Make a new key, on a clean computer,** from an offline copy of the project. Read every change made since that copy. Make a folder `retired`, and move `history.json`, `kept` and `staged` into it. Never delete them. Then make the key as above, with a file name never used before. `npm run release` starts a new history.
5. **Clear the old laptops.** Cut off each one on the parents' page. Empty the `releases` folder before you copy in the new `staged/`.
6. **Put the new one on.** A new row in the console with the new ID. **Leave the old ID blocked for ever.** Join each laptop again.

It costs any pictures still waiting on the laptops. The children's accounts and files are not touched.

## Moving to another ID

A new key, or the move to the store, is a new extension to Chrome. Each laptop is set up again, and what the old one had stored goes. Let **Still to arrive** go from the parents' page first. Give the unit the new ID with the same settings, see it arrive, and only then block the old one. Then join each laptop again.
