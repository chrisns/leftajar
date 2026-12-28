# Desktop picture: the two fallbacks (prototype)

A small extension that tries two ways to picture the whole screen once a minute. It has run in headless Chromium 151 on a desktop computer. It has not run on a Chromebook. What it means, and what is still missed: `docs/topics/screens-desktop-fallbacks.md`.

```
npx vitest run desktop-capture            # from prototypes/: where windows sit, no browser
node desktop-capture/try.mjs              # both ways in the cached Chromium; pictures and report.json go to desktop-capture/shots/
```

| File in `extension/` | Job |
|---|---|
| `rebuild.js`, `layout.js` | Way 1: picture each Chrome window and put it where it sits. No click |
| `share.js`, `offscreen.*` | Way 2: hold one screen share, started by the child, and take a still from it |
| `start.*` | The child's Start button and the last picture |
| `fun-rules.json`, `setFun()` in `worker.js` | Fun is shut by the package. Only a session rule opens it, so failures leave it shut |
| `private.js` | A four-site stand-in for the shared list of help sites |

**Do not remove the fake-screen flags in `try.mjs`.** They stop it capturing the real screen of the computer it runs on. For that reason Chrome's own picker, its Stop button, and the "screens-only picker" button have never been exercised.

Not here on purpose: upload, retention, the policy contract, covering fun pages that are already open.
