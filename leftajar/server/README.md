# The servers

Two programs. They share no process, no key and no data. Home Assistant runs them both: `home-assistant/` puts them in its container, starts them and passes on what each address is for. They can be run by hand as well, as below, which is how the tests do it.

| | Family server, `family.mjs` | Update server, `updates.mjs` |
|---|---|---|
| Who should reach it | The household only | Anyone |
| Serves | The parent page (`/`), `/api`, pictures, `/health` | `/update/<folder>/update.xml`, the signed `.crx`, `/health` |
| Holds | Database, pictures, picture key, household file | A read-only copy of what `release/` staged |
| Usual port | 8080 | 8081 |

The update server refuses to start if it is handed the key, the data directory or the household file, and a test checks that it is built without the database code.

## Settings

Everything is an environment variable. A missing or unsafe one stops the program and says which.

| Name | Which | What |
|---|---|---|
| `LEFTAJAR_ORIGIN` | family | Its https address |
| `LEFTAJAR_UPDATE_ORIGIN` | updates | Its https address: `baseAddress` in `release/settings.json` |
| `LEFTAJAR_RELEASE_DIR` | both | A copy of `release/staged` |
| `LEFTAJAR_DATA_DIR` | family | Database and pictures. A local disk, not NFS |
| `LEFTAJAR_PARENT_DIR` | family | `parent/dist`. Home Assistant sets it |
| `LEFTAJAR_HOUSEHOLD` | family | Path of a file like `household.example.json`, here. Home Assistant writes its own |
| `LEFTAJAR_READER` | family, reader | Path of a socket, in a folder that nobody else can open. Without it the family server reads no pictures |
| `LEFTAJAR_PICTURE_KEY` | family | 32 bytes in base64 |
| `LEFTAJAR_HOST`, `LEFTAJAR_PORT` | both | `127.0.0.1` unless told otherwise |

`LEFTAJAR_INSIDE_TOKEN` is for `home-assistant/` alone, which makes a new one at each start. It opens `/inside`, where whoever holds it speaks as any parent. **Never set it anywhere else.**

The household file says which folder of releases each child's laptops follow (`updates`). It must be the folder in that laptop's policy. Otherwise the laptop is told of a version Chrome cannot find.

`copyMessages` beside a child is `true` or `false`, and off if it is left out. On, the laptop copies the comments shown in Google documents, and parents can list and search them. Off, copied words are refused, and those already held are deleted at the next clean-up. `INSTALL.md`, "Messages in Google documents", has the steps, and telling the child is the first.

`readPictures` beside a child, with `copyMessages`, has the words in their pictures read too. `src/reader-main.ts` does it, a third program that Home Assistant starts only when a child has this on. It has no key, no data and no picture on disk: the family server hands it one picture over a socket, and seals the words that come back. Only pictures taken after the child was told on that laptop are read. The laptop says so at each check-in, so a server that has just started reads nothing until it does. A picture that stops the program twice is marked as not read. One that never ends would hold up the rest until the server is started again.

Plain http works on `localhost` only. The extension takes it from the laptop's own `localhost` or `127.0.0.1` as well, so a test machine that reaches the servers through a tunnel needs no certificate. From anywhere else it insists on https.

## Try it here

```sh
npm run build -w @leftajar/server && node parent/scripts/build.ts
node server/dist/admin.mjs new-key
node server/dist/admin.mjs passphrase
LEFTAJAR_ORIGIN=http://localhost:8080 ... node server/dist/family.mjs
```

In a test, `openFamily(...)` and `createUpdates(...)` give a `fetch` that needs no port.

## What `admin.mjs` does

Inside Home Assistant's container, `sh /config/custom_components/leftajar/admin.sh /leftajar <job>` does what is written here as `node admin.mjs <job>`. It lists laptops, prints who looked at what, and removes a lost laptop when the parent page is down (**Cut off this laptop** does it there). `INSTALL.md` has them as short commands: "Jobs with no page yet". It works while the server runs.

`node admin.mjs forget <childId> <from> <to>` deletes pictures early, with their titles and addresses, for when something was pictured that should not have been. It leaves an ordinary "Not pictured" and one line in the record, saved first, that says only which child and when the command was run. It cannot be undone, and it cannot reach pictures still waiting on the laptop, so run it again when they have arrived.

`node admin.mjs locked` lists what is locked away: an id, the child, the laptop and when, never the page. `node admin.mjs delete-locked <id> <who> <reference> <date>` deletes it for good. **Only when the police have said so:** it asks who, their reference and the date, and writes them in the record for a year. It is the only way out, and there is no button for it. `forget` is refused for a time that a parent keeps.

## What it promises

- **Sealed.** Pictures, small copies, addresses and titles are AES-256-GCM. Times, laptop names, gap reasons and picture ids are not. **This protects a copy of the data directory alone.** The key is in the server's environment and in Home Assistant's own storage, on the same machine, so whoever steals or breaks into the whole server can open everything. A different key is refused at the start. There is no way to change the key yet.
- **Told first.** Raising `keptDays` also keeps pictures the child was told would go. Those already past the old number when the server starts are deleted first. Tell them, wait the old number of days, then change the file.
- **Deleted.** After `keptDays`, counted in hours from when a picture was taken, nothing will show it. The files and rows go within the hour, and at every start before anyone is answered. If a file will not go, its title and address do, nothing can show it, and it is tried every hour while the server runs. The log says so. The log also says when the database was too busy to wipe deleted words off the disk. A file from an upload that was cut off can stay for about two hours. A solid-state disk can keep old blocks, and so can snapshots and backups.
- **Kept.** "Keep this" holds that child's pictures from ten minutes before to five after, from all their laptops, until the day a parent chose to look again (14 days, 90 at most each time) and seven days more, counted from when home noticed the day had come. Then they are deleted. Nothing already past its days comes back. The gaps around them still go at `keptDays`. Either parent may keep them longer. It ends early only when both let go. Both parents and the child see who, when, any note and until when. The note is sealed. **There is no second copy.**
- **Locked away.** For a sexual or naked picture of anyone under 18. It takes every picture of that address, on that laptop, from that sitting (not left for ten minutes), then says how many more there are at other times and offers to take those too. An address is the site and path, with nothing after "?", so every video on one site can be one address. No call gives anybody the picture or its title. Parents see the address, the child only that some are put away. The files move, sealed, to `locked/` beside `pictures/`, which no clean-up touches. **Home keeps no new picture of that address for that child, from any laptop, until a parent presses "Picture it again",** and then only of what is taken after that. The overview says so every day. **This is a promise by the program:** whoever holds the data directory and the key can still open them.
- **Written down.** Each day that a parent opens, or any picture of it, before it is handed over. The same parent opening the same day again within the hour is not written twice. Which picture is never written. **A child's own looks are never written down,** and they are shown their day even if nothing can be written: it would be a diary of how often they open the page that leads to Childline. Kept 90 days, and a year for keeping, letting go, locking and forgetting: who, which child, when, and the date or an id. Never a site or a title.
- **Apart.** A laptop reaches its own child only. Somebody else's picture gets the same answer as one that never was.
- **Sent twice, kept once.** Only what can never succeed is `bad-request`. The laptop drops a gap that gets one. It keeps a minute and tries again, in case the fault is ours. A minute from the future is a `conflict`, to be sent again later.
- **Signing in** allows ten wrong tries in ten minutes for each name typed, a parent's or not. A browser that has signed in before has its own ten, so a stranger who uses up the first cannot keep a parent out of it. On a new browser, during such an attack, a parent has to wait. A try refused because the server is busy does not count. Signing in ends whoever was signed in on that browser before, and a new passphrase ends that parent's sign-ins for good. A page on another address, even one under the home's own domain, cannot use a parent's sign-in. Wrong pairing codes are not limited: there are a million million, and each lives ten minutes.
- **Checked again.** A page that may not be pictured is stored as not pictured, and nothing says so. A site added to that list later does not remove pictures already held.
- **`no-word`** is worked out when a day is opened. Under 45 seconds between two minutes is not a gap, and the last two and a half minutes of today are still on their way.
