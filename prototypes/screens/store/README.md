# store

The home server for the pictures: accept, seal, group, delete, keep, lock away, and write down who looked.

**It works on a desktop computer with invented pictures.** It has never met a real laptop, a real child's picture or a home server. See `../SPEC.md`. Check it with `npm run check -- store` from `screens/`.

## Try it

    node store/main.ts init   ~/leftajar-data
    node store/main.ts secret ~/leftajar-data parent Jo
    node store/main.ts secret ~/leftajar-data laptop laptop-1
    node store/main.ts serve  ~/leftajar-data household.json --pictures-only

`init` prints the passphrase once. **Lose it and every picture is lost.** `household.json` holds names, laptops and choices: `household.ts` has the shape. A change needs a restart.

After each restart the pictures are locked. Uploads and calls for help still work. A parent signs in, then types the passphrase.

## What it promises

- **"have-it" means it is on the disk.** The same minute sent twice changes nothing.
- **Pictures, addresses, titles and words are sealed.** Readable on the disk: names of people who acted, ids, times, sizes and fingerprints. The one address left readable is a locked-away page, because the server must refuse it while locked.
- **Seven days means seven days**, to the minute, by the earlier of the laptop's clock and ours. Clean-up runs before every answer.
- **Kept pictures outlast that**, even if the days are cut. On the review day it waits seven more days, then lets go.
- **Locked-away pictures are opened for nobody**, and their minutes become ordinary gaps. "Collected" keeps the file. Only "deleted" deletes it.
- **Child and parents get the same day** from the same code. A laptop reaches its own child only.
- **Every view is written down before it is sent.** The child sees one line for each sitting.
- **A help site sent by mistake** becomes a gap. Nothing is written down, so not even the disk tells it from a shut lid.

## Not real yet

| Missing | What happens now |
|---|---|
| The find part | `../app` joins it. Run alone, opening a day answers `not-built`, or with `--pictures-only` every page with text says it was not read |
| The clock | `correctMinutes` answers `not-built`. It is tested only with a pretend clock |
| Search | Refused unless the family turned it on. `../app` joins it. Alone it answers `not-built` |
| Telling a parent | Nobody is told when a child asks for help, a review is due or something is locked. `status` lists them |
| Passkeys | Each parent has a long random secret instead, and is asked again after 15 minutes away. Anyone who copies it is that parent |
| HTTPS | Plain HTTP on this computer only. Something in front must add it |
| A settings page | Edit the file. `../app` serves the parents' page |
| Clearing a refused page | No call for it |
| Cropping an export | Whole pictures only. **Check for other children before handing one over** |

## Good to know

- Words read from a picture are sealed in its own row, so they cannot outlive it.
- Calls the contract lacks are in `own-routes.ts`: who and which days, sign-in, unlock, status, export, audit.
- **An export is no longer sealed.** It is one HTML file that prints to PDF.
- Backups hold kept pictures only, one a night for 14 nights, if `BACKUPS` names a folder. The picture folder itself must have no snapshots or sync, or "deleted" is not true.
- A released or locked picture stays in older backups for up to 14 nights. `status` warns about a locked one.
- **An old backup cannot undo a lock.** A sealed list of locks, `locks-….age`, sits beside the nightly backups. `restore` puts those locks on again, and keeps deleted pictures deleted. Copy that file if you move a backup. Without it `restore` warns that a locked picture may open again.
- A backup that fails is printed as `BACKUP FAILED`, and the server carries on. **No page shows it yet.**
- If pictures cannot be saved, because the disk is nearly full for example, `home`, `status` and that day all say so until they arrive.
- `home` lists every call for help nobody has opened, whatever its day.
- Turning `on` off tells the laptop to stop. Pictures already waiting are still accepted.
- A minute that breaks the contract gets a 400, not "discard", so a mismatch between versions is noticed rather than losing pictures.
- `uploadMinute` can also answer 400, 409 (an id used for something else) or 413. None is an acknowledgement, so the laptop keeps its copy. A new laptop secret makes repeats of minutes already saved answer 409.
- One server for each folder: a second will not start.
