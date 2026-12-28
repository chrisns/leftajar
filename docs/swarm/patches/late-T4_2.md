# T4.2. Save a picture under its own name and sync the folder

23 December 2026. **Already done. No patch.** The base already has change B of `tune/4.md`, built as `one-S5` (see `one-S5.md`). It is the full cure, so it also closes FIX-QUEUE S5's first half. There is no `late-T4_2.patch`: the clone does not differ from the base.

## In the base

- `server/src/picture-files.ts`: `writePicture` writes under the random name (no `.part`, no rename), syncs the file, and removes it if the write or sync fails. `syncNames` syncs the folder.
- `server/src/minutes.ts`: `await syncNames(core)` after the files and before the row is saved.
- `server/test/pictures.test.ts`: one test for each.

## Proof, in the clone `factory/late/T4_2`

```
pictures.test.ts as it is                        Tests  21 passed (21)
without "await syncNames(core)"                  Tests  1 failed | 20 passed (21)
  x the names of the files are safely on the disk before the minute is noted down
without the "rm" when the write fails            Tests  1 failed | 20 passed (21)
  x a disk that fills part way through a picture leaves no part of it ...
  + [ "a83cbb3b-e222-4202-9670-ece1765578ad" ]   (a half file left behind)
both put back                                    Tests  21 passed (21)
server/test, all files                           Test Files  12 passed (12), Tests  87 passed (87)
npm run typecheck                                ok for every project
```

`diff -r` of base and clone, without `node_modules` and `dist`, is empty.

## Still not proven

- The power cut itself. `tune/4.md` asks for a VM test: send a minute, hard reset on the reply, 20 times. Not run.
- The full disk is pretended by the test.
- `one-S5.md` says `leftajar-next/trial` still needs the same change. Not looked at here.

## May clash with

Nothing: no code changed.
