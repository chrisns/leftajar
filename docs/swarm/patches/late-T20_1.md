# T20.1. The child's page is 16 pixels, not 12

**Status: already in the base. No patch, so there is no late-T20_1.patch.** It came in as `one-P13.patch` (`one-P13.md`; PROVEN, that patch reverses cleanly from the base), which closes FIX-QUEUE P13 too. 23 December 2026.

## What is there

- `extension/static/style.css`: the setup page is `1.125rem`.
- `parent/src/style.css`: no size on `:root`, `font-size: 1rem` on `body`.
- `extension/scripts/browser.ts`: checks the real My pictures is 16 in four places.
- `parent/test/browser.ts`: checks a browser text size of 24 is heard.

## Proof (all in the factory/late/T20_1 clone)

A short throwaway script built the extension, joined a pretend home and read the sizes on the real `day.html`. Both results below are PROVEN. That Chrome gives an extension page's body 75% is DOCUMENTED: sources 1 to 3 in `tune/20.md`.

```
as it is            ["html 16px","body 16px",".hello p 16px",".told li 16px"]
body size removed   ["html 16px","body 12px",".hello p 12px",".told li 12px"]
```

`node parent/test/browser.ts`:

```
as it is            ok    a larger size chosen in the browser is heard     (70 ok, All passed)
body set to 16px    FAIL  a larger size chosen in the browser is heard
                          '16px' !== '24px'                              (1 FAILED)
```

The clone was put back and matches the base (`diff -rq`, without node_modules or build output, is empty). No code changed, so no type check was run. The full seven-minute `extension/scripts/browser.ts` was not run again.

## Left

The by-eye checks in `tune/20.md` section 4 (a Chromebook or VM at 1366 by 768, and a child reading from where they sit).
