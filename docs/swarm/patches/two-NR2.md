# two-NR2: a rule could shut part of Drive, class pages, Forms or sign-in

**Status:** built, then checked and corrected by a second agent on 23 December 2026. The first version still let three such rules through.

## What was wrong
`whatIsWrongWith` in `contract/src/rules.ts` tried only the root of each homework site, and one invented document in Docs. A rule on any other part passed, and then shut it.

## The change
Each rule that is not `school` or `neutral` is now judged by its own address. It is refused if it sits on or under a site that may never be shut, unless it is one document by its id (project decision 3):
- Docs, Sheets, Slides, Forms: `/document/d/<id>`, with or without `/u/0`, and `/d/e/<id>` for one published page or form.
- Drive: `/file/d/<id>`, with or without `/u/0`. Never a folder.

Any kind may be put on that one document, as before.

## What the check found (PROVEN, on the pretend laptop in `extension/test/enforce`)
These rules passed the old check and the first version of this patch. The laptop's own network rules then shut homework:

| Rule, "closed" | What it shut |
|---|---|
| `docs.google.com/a/school.example` | every document of that school |
| `docs.google.com/Document/d` (capital D) | every document |
| `docs.google.com/forms/d/E` (capital E) | every published form |

The probe's own lines, run on the first version of this patch ("says null" means accepted). The base gave the same for these five:

```
docs.google.com/a/school.example | says null | SHUT   (/a/school.example/document/d/1/edit)
docs.google.com/Document/d       | says null | SHUT   (/document/d/1/edit)
docs.google.com/forms/d/E        | says null | SHUT   (/forms/d/e/1FA/viewform)
docs.google.com/document/d/1     | says null | SHUT   (/document/d/1/edit, as meant)
docs.google.com/document/d/1     | says null | OPEN   (by another address, see Limits)
```

The cause is that `network.ts` ignores capitals in shut addresses, and reads `/a/<school>` as part of the path, while `covers()` does neither. The check now compares in small letters and refuses `/a` in Docs. It is also shorter: one pattern, no helper function.

## Proof (PROVEN, on a fresh copy of the base with the saved patch)
- New test on the old code: 1 failed, 13 passed. It fails at `drive.google.com/drive`.
- Each of the four parts of the new check taken out in turn: `rules.test.ts` fails every time.
- `contract/test`, `rules/test`, `server/test/control`, `extension/test/enforce`, `parent/test/judge.test.ts`: 23 files, 355 tests passed. Type check: every project ok.
- Not run: the other server and parent tests, `proof/`, any browser script, a real Chromebook.

## Limits
- **Saved rules that are now refused.** A laptop keeps its old rules and says so. On the server, an order that opens a site re-checks the whole list, so one such rule blocks it until a parent removes that rule. The message names the address.
- **One closed document has another door.** A rule on one document does not shut it at every address that reaches it. PROVEN on the pretend laptop. It was so before. It needs a change to `covers()` and `network.ts`, so it is a separate item. two-NR10 mends it for published pages only.
- **A school's address for one document** (`/a/school.example/document/d/<id>`) is refused. Before, it was saved and shut nothing. The parent can leave out the `/a/school.example` part.
- Still accepted, as before: the front doors (`docs.google.com/open`, `forms.gle`), published documents, sheets and slides, and a rule on all of `docs.google.com` or `google.com`. The last two leave homework open.

## Joining
- two-RT13 no longer clashes. NR10, NR11, RT13 and NR15 were put on top in that order with `patch -p1 -F3`: no failure in `contract/`, and `contract/test` passed (53). NR11 clashes with NR10 in `network.ts`, which is not from this patch.
- Dry run only, one at a time, no failure in the same files: NR1, RT14, NR8.
