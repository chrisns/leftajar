# The servers

> **Warning: unfinished. Do not use this with a real child, and do not put it on the internet.** It lacks protections that [0.1](../../../leftajar/README.md) has, against requests from other websites and against guessing passphrases.

Two programs from one image. They share no process, no key and no data.

| | Family server, `family.mjs` | Update server, `updates.mjs` |
|---|---|---|
| Who should reach it | The household only | Anyone |
| Serves | The parent page (`/`), `/api`, pictures, `/health` | `/update/[folder/]update.xml`, the signed `.crx`, `/health` |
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
| `LEFTAJAR_PARENT_DIR` | family | `parent/dist`. The image sets it |
| `LEFTAJAR_HOUSEHOLD` | family | Path of a file like `deploy/household.example.json` |
| `LEFTAJAR_PICTURE_KEY` | family | 32 bytes in base64 |
| `LEFTAJAR_SEARCH` | family | `on` lets a parent search the words. `off` unless told otherwise. Agree it at home first |
| `LEFTAJAR_HOST`, `LEFTAJAR_PORT` | both | `127.0.0.1` unless told otherwise |

The household file says which folder of releases each child's laptops follow (`updates`). It must be the folder in that laptop's policy. Otherwise the laptop is told of a version Chrome cannot find.

Plain http works on `localhost` only, and never in the image. The VM needs https too: the extension refuses anything else.

## Try it here

```sh
npm run build -w @leftajar/server && node parent/scripts/build.ts
node server/dist/admin.mjs new-key
node server/dist/admin.mjs passphrase
LEFTAJAR_ORIGIN=http://localhost:8080 ... node server/dist/family.mjs
```

In a test, `openFamily(...)` and `createUpdates(...)` give a `fetch` that needs no port.

## Reading the pictures

If `tesseract` and its English data are installed, as in the image, every picture is read one at a time at low priority, the newest first. A laptop never waits for it. The words are sealed and go with their picture. Without the program the server says so once in its log and carries on, and the parent page says nobody has read them. A picture it fails on, or that takes over 30 seconds, is marked and not tried again.

## Jobs with no page yet

`node admin.mjs` lists laptops, removes a lost one, and prints who looked at what. It works while the server runs.

## What it promises

- **Sealed.** Pictures, small copies, addresses and titles are AES-256-GCM. Times, laptop names, gap reasons and picture ids are not. **This protects a copy of the data directory alone.** The key is in the server's environment, and on k3s it sits in a Secret on the same machine, so whoever steals or breaks into the whole server can open everything. A different key is refused at the start. There is no way to change the key yet.
- **Deleted.** After `keptDays`, counted in hours from when a picture was taken, nothing will show it. The files and rows go within the hour, and at every start before anyone is answered. A solid-state disk can keep old blocks, and so can snapshots and backups.
- **Written down.** Each day and each picture opened, by a parent or a child, before it is handed over. Kept 90 days: who, which child, when, and the date or the picture's id. Never a site or a title.
- **Apart.** A laptop reaches its own child only. Somebody else's picture gets the same answer as one that never was.
- **Sent twice, kept once.** Only what can never succeed is `bad-request`, because the laptop drops those and sends the rest again.
- **Checked again.** A page that may not be pictured is stored as not pictured, and nothing says so. A site added to that list later does not remove pictures already held.
- **`no-word`** is worked out when a day is opened. Under 45 seconds between two minutes is not a gap, and the last two and a half minutes of today are still on their way.
