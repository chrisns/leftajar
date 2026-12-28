# C7. Where admin.mjs is

**Built. Words only, three lines in the two example files.** Patch: `one-C7.patch`. Apply in `leftajar/` with `patch -p1`.

## What was wrong

`deploy/README.md` step 4 already gives both commands in full in the base, build included. The two files open while they are being filled in did not:

- `deploy/household.example.json` (each parent): "made by: node admin.mjs passphrase"
- `deploy/family.env.example`, line 1: "Make it with: node admin.mjs new-key"

There is no `admin.mjs` in `deploy/` or in `leftajar/`. It is made by the build, in `server/dist`.

## The change

Each now says to work in `leftajar/` and gives the whole command:

```
npm run build -w @leftajar/server && node server/dist/admin.mjs passphrase
npm run build -w @leftajar/server && node server/dist/admin.mjs new-key
```

I did not use the `docker run` form in `FIX-QUEUE.md`: it needs the image on the machine, the README already uses the built program, and one way is enough.

## Proof

`FIX-QUEUE.md` says "No code test", so none was added to the project. A throwaway script took the commands out of the example files, deleted `server/dist`, ran each in `leftajar/`, then put the hash into the example household and gave it to the server's own reader.

Before:

```
FAILED  picture key | node admin.mjs new-key | Error: Cannot find module '<clone>/admin.mjs'
FAILED  passphrase | node admin.mjs passphrase | Error: Cannot find module '<clone>/admin.mjs'
ok      unfilled example refused | Household: a passphraseHash is not one. Make it with: node admin.mjs passphrase
FAILED  filled-in example refused | Household: a passphraseHash is not one. Make it with: node admin.mjs passphrase
```

After:

```
ok      picture key | npm run build -w @leftajar/server && node server/dist/admin.mjs new-key 
ok      passphrase | npm run build -w @leftajar/server && node server/dist/admin.mjs passphrase 
ok      unfilled example refused | Household: a passphraseHash is not one. Make it with: node admin.mjs passphrase
ok      filled-in example accepted
```

- Server tests: 5 files, 40 passed. Server type check: ok.
- The patch applies to a fresh clone, and the result is identical to mine.

**Not done:** `npm install` was not run (the clone already had its packages), so that part of README step 4 is unproven here. The passphrase was piped in, not typed at a prompt.

## Risks

- None to the running server: it reads neither example. An example left unfilled is still refused at the start.
- The server's own two messages (`household.ts`, `seal.ts`) still say `node admin.mjs ...`. That is right inside the image and wrong outside it. Left alone, to keep this small.

## Clashes

- **T24.2 (`tune/24.md` 4)** moves `household.example.json` to `server/` and deletes the rest of `deploy/`. Apply this first. The household wording names no `deploy/` path, so it survives the move. The `family.env.example` line goes with the folder.
- **`tune/15a.md`** adds a line at the end of `family.env.example`. This changes line 1 of a three-line file, so `patch` may need its context adjusted.
- **C5** and **S4** touch neither file.
