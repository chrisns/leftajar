# T8_1: already done, no patch

23 December 2026. The base already has row T8.1 (`tune/8.md`, changes A and B). The lines and checks match what `patches/one-P4.md` and `one-P6.md` describe (by reading). Neither patch reverses cleanly on the base, probably because later changes moved nearby lines (not checked). It closes P4 and P6.

## In the base (PROVEN by reading)

- `parent/src/viewer.ts`: `restMs = 150`. A moving slider or a held arrow key fetches only where it rests. Both `.about` elements have `data-key="about"`.
- `parent/src/pictures.ts`: `room` is 16 full and 2000 small. The 2000 has no test and was not measured.
- `parent/test/browser.ts`: the checks for it are there.

## Proof (PROVEN, run in a clone of the base)

`node parent/test/browser.ts`, base code:

```
      full pictures for one drag: 3
ok    a day of 700: only where the slider or a held key rests is fetched
ok    stepping into a gap keeps the slider and the focus
All passed
```

With the cure taken out (fetch at once, and no `data-key="about"`), then put back (only the telling lines):

```
      full pictures for one drag: 359
FAIL  a day of 700: only where the slider or a held key rests is fetched
      359 full pictures for one drag
FAIL  stepping into a gap keeps the slider and the focus
      the slider was replaced
FAIL  a drag goes on across gaps, and the keyboard is still there
      the slider was replaced
3 FAILED
```

With only the held-key part taken out (`go(now.at + step)`, no `event.repeat`), then put back:

```
      full pictures for one drag: 3
FAIL  a day of 700: only where the slider or a held key rests is fetched
      30 full pictures for one held key
1 FAILED
```

Type check: all packages ok. `parent/test/pages.test.ts`: 36 passed. The clone differs from the base in no source file.

## Risks, and what it may clash with

- Nothing changed, so nothing new clashes. `10b.md` change 3 (stay close) would still rewrite `go()`.

- Not tried on a real phone.
- One rest still writes three "opened-full" lines, two for pictures not looked at. The server README says so (see `late-T8_4.md`).
- Not checked here: `leftajar-next` has its own copy of the page. `one-P4.md` says it was not touched.
