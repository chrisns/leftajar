# E21. Four small dead things

**Built, but only two of the four are deleted.** One was already gone and one is not dead: 0.2 uses it.

| Item | What was found | Done |
|---|---|---|
| Exported type `Joined`, `extension/src/state.ts` 12 | No file in 0.1 or 0.2 imports it. The `Joined` schema above it is used and stays | Deleted |
| The "." export, `extension/package.json` | Nothing imports `@leftajar/extension` by itself. It pointed at the service worker, which runs as soon as it is loaded, so nothing should | Deleted |
| `unfinished.id` | The base has no `unfinished` field at all. Only the stored sample `0.1.0.json` still holds it, and it should: it is what that version left behind | Nothing to do |
| The rule for links, `extension/static/style.css` | No link in 0.1 uses it (My pictures has its own style, `day.css`). But the 0.2 page "This page cannot open" uses this same file and has a link to Childline: `leftajar-next/trial/extension/src/enforce/our-page.ts` 65 | **Kept** |

E21 says to keep the link rule if a link is added. One has been, in 0.2. The 0.2 copy has not changed `style.css`, so it would take the deletion when the two are joined. The Childline link would then lose its colour and fall back to the browser's own.

No row in TUNE-QUEUE.md covers this item.

## Proof

No new test. There is no behaviour to test, and E21 asks only that the old suite still passes.

What the package offers, asked from `proof/`, before:

```
@leftajar/extension -> extension/src/index.ts
@leftajar/extension/build -> extension/scripts/build.ts
@leftajar/extension/rig -> extension/scripts/rig.ts
```

After:

```
@leftajar/extension -> ERR_PACKAGE_PATH_NOT_EXPORTED
@leftajar/extension/build -> extension/scripts/build.ts
@leftajar/extension/rig -> extension/scripts/rig.ts
```

- Extension tests before: `Tests 72 passed (72)`. After, extension and release together: `Test Files 6 passed (6)`, `Tests 116 passed (116)`. The stored sample is among them.
- Type check of all six packages after: every line `ok`. This is what would show a lost import.
- The extension was built before and after: `diff -r` found no difference. So a laptop gets the same files, byte for byte.
- The patch applies to a fresh clone of the base and gives the same files.

Not run: the real-browser checks (`npm run browser`, `npm run prove`). The built files are the same, so they would test the same extension.

## Risks

None known for the laptops, since the build is the same. A later script that wants the worker by its bare package name will fail at once with a clear error.

## May clash with

- Any patch that edits the lines beside these in `state.ts` or the `exports` list. When this was written, no other saved patch changed `state.ts` or `extension/package.json`, but the unsaved clones RT19, RT21, TU1 and P20-merged change `state.ts`. None of them uses the type. A dry run of this patch goes on over RT19, RT21 and TU1. Over P20-merged the `state.ts` part is refused: delete the one `export type Joined` line by hand, if it is still there.
- 0.2 has its own copies of both dead lines, and adds `./made-up` to the same `exports` list. Delete them there when the two are joined.
- `one-P13` changes `style.css`. This patch does not touch that file.
