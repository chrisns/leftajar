# C4. The family page was also served on plain http

22 December 2026. Patch: `one-C4.patch`, two files. Apply from the project folder with `patch -p1 < one-C4.patch`.

## What was wrong

`deploy/family-ingress.yaml` did not say which of Traefik's doors the page may use. Left unsaid, Traefik uses all of them, plain http included.

| Claim | Mark |
|---|---|
| The base file had no such line, and no redirect | PROVEN, read |
| A route that names no entry point gets all http and TCP ones, unless one is marked as the default | DOCUMENTED [1] |
| Traefik's chart marks neither web door as the default, and has no redirect from port 80 | DOCUMENTED [2] |
| k3s changes neither in its own Traefik settings | DOCUMENTED [3] |
| A cluster may have extra settings of its own. Whether plain http answers on one | Not checked |

## What changed

- `deploy/family-ingress.yaml`: `traefik.ingress.kubernetes.io/router.entrypoints: websecure`, with a comment.
- `server/test/family-ingress.test.ts`, new: finds the one Ingress and wants that whole line. `web,websecure` or a comment does not pass.

## Proof

Before, with only the test added (shortened):

```
× the family page is served on https only, so a passphrase never crosses the network in clear
AssertionError: expected '# The two hosts and the DNS name are …' to match /^ {4}t…/router\.entrypoints: websecure$
Test Files  1 failed (1)
     Tests  1 failed (1)
```

After, all the server's tests and its type check:

```
Test Files  6 passed (6)
     Tests  41 passed (41)
server/tsconfig.json: ok
server/tsconfig.tools.json: ok
```

`kustomize build` with made-up values, in a throwaway folder. The line survives and the host is still filled in:

```
kind: Ingress
metadata:
  annotations:
    external-dns.alpha.kubernetes.io/hostname: family.invalid
    traefik.ingress.kubernetes.io/router.entrypoints: websecure
  name: family
  namespace: leftajar
```

The patch went onto a fresh clone, which then matched mine.

**Not proven:** that Traefik refuses plain http. The test reads a file and nothing else. To check on a running server: `curl -I http://FAMILY_HOST/` must not return 200.

## Risks

- A bare `http://` address now fails instead of moving to https. Bookmark the https one. A browser that has opened the page once over https goes there by itself for a year (`server/src/parent-page.ts` line 12).
- This stops our page answering on http. It does not stop somebody on the same network faking one for a name typed for the first time. The bookmark does.
- On a Traefik whose https door is not called `websecure`, the page would not answer. That is the usual name [2].

## May clash with

- **T24.2 (delete `deploy/`).** It also closes C4, by removing the file, and is the better end state. Not done here: it also edits `INSTALL.md` and would break the C3, C5, C6 and C11 patches. **If T24.2 goes in, drop this patch, test included.** The test would fail on the missing file.
- **C6** is adding `server/test/deploy.test.ts`. This test was first given that name, and was renamed so both patches go on. It was run again after the rename and passes. **C11** may use that name too, which is not a clash with this one.
- **C3, C6, C7 and C8** touch `deploy/`. None had changed `family-ingress.yaml` when looked at.

## Sources, read 22 December 2026 through a page-summarising tool

1. Traefik v3.8, entry points, undated: https://doc.traefik.io/traefik/reference/install-configuration/entrypoints/
2. Traefik Helm chart, main branch, undated: https://raw.githubusercontent.com/traefik/traefik-helm-chart/master/traefik/values.yaml
3. k3s, main branch, undated: https://raw.githubusercontent.com/k3s-io/k3s/main/manifests/traefik.yaml
