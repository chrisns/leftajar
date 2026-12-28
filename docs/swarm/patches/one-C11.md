# C11. A test for the copies in `deploy/`

22 December 2026. **Built. Tests only: one new file, `server/test/deploy-copies.test.ts`, 6 tests, about 65 lines.** No product code, no new package.

## What was wrong

`deploy/` repeats by hand what the code decides: the update addresses, the shape of the household file and the `LEFTAJAR_` names. No test in the base reads it (checked).

**The queue's example is only partly right.** If the update address itself moves, 5 of today's tests fail already (PROVEN). They would be put right, and still nothing would mention the tunnel. The quiet cases are below.

## What the tests hold

1. The tunnel leads to `updates` and nowhere else, never to the picture server.
2. Every address the update server really gives out, for each folder in `release/settings.json`, gets through the tunnel.
3. The tunnel and the code agree on folder and package names, both ways.
4. The tunnel stops everything else, such as `/api/signIn` and `/health`.
5. The example household is accepted once real hashes are in it, and its folders are ones `release/` makes.
6. Each server is given exactly the settings it reads, and the public one is not given the key, the pictures or the household.

## Proof before: broken, and nobody noticed

Each break made alone in the clone, with the existing server, release and contract tests and not the new file. PROVEN.

```
folder names may be 30 long
      Tests  105 passed (105)
package names may have a letter
      Tests  105 passed (105)
setting renamed in the code
      Tests  105 passed (105)
release folder renamed
      Tests  105 passed (105)
tunnel pattern loses its ^
      Tests  105 passed (105)
```

## Proof after: the same breaks, with the new file

The first is from the final wording. The other eight were run just before a two-line change to test 2 only.

```
the update address moves in the code
⎯⎯⎯⎯⎯⎯⎯ Failed Tests 1 ⎯⎯⎯⎯⎯⎯⎯
 FAIL  server/test/deploy-copies.test.ts > the tunnel lets in every address the update server gives out
AssertionError: expected [ '/updates/trial/update.xml', …(1) ] to deeply equal []
- Expected
+ Received
- []
+ [
+   "/updates/trial/update.xml",
+   "/updates/trial/leftajar-65535.10.0.1.crx",
+ ]
      Tests  1 failed | 5 passed (6)

folder names may be 30 long
 FAIL  server/test/deploy-copies.test.ts > the tunnel and the server agree on what a folder and a package may be called
AssertionError: aaaaaaaaaaaaaaaaaaaaa: expected false to be true // Object.is equality
      Tests  1 failed | 5 passed (6)

package names may have a letter
 FAIL  server/test/deploy-copies.test.ts > the tunnel and the server agree on what a folder and a package may be called
AssertionError: leftajar-0.1.0-b.crx: expected false to be true // Object.is equality
      Tests  1 failed | 5 passed (6)

household key renamed
 FAIL  server/test/deploy-copies.test.ts > the example household is one the server takes, once real passphrase hashes are in it
Error: The household file needs exactly: timeZone, keepDays, parents, children
      Tests  1 failed | 5 passed (6)

setting renamed in the code
 FAIL  server/test/deploy-copies.test.ts > each server is given exactly the settings it reads
AssertionError: expected [ 'LEFTAJAR_DATA_DIR', …(7) ] to deeply equal [ 'LEFTAJAR_BIND', …(7) ]
      Tests  1 failed | 5 passed (6)

release folder renamed
 FAIL  server/test/deploy-copies.test.ts > the example household is one the server takes, once real passphrase hashes are in it
AssertionError: expected [ 'trial', 'kid-1', 'child-2' ] to deeply equal ArrayContaining ["child-1", "child-2"]
      Tests  1 failed | 5 passed (6)

tunnel pattern loses its ^
 FAIL  server/test/deploy-copies.test.ts > the tunnel stops everything else
AssertionError: /api/update/child-1/update.xml: expected true to be false // Object.is equality
      Tests  1 failed | 5 passed (6)

tunnel leads to family
 FAIL  server/test/deploy-copies.test.ts > the tunnel leads to the update server and nowhere else
AssertionError: expected [ 'http://family:80', …(1) ] to deeply equal [ 'http://updates:80', …(1) ]
      Tests  1 failed | 5 passed (6)

public server handed the household
 FAIL  server/test/deploy-copies.test.ts > each server is given exactly the settings it reads
AssertionError: expected [ 'LEFTAJAR_HOST', …(4) ] to deeply equal [ 'LEFTAJAR_HOST', …(3) ]
      Tests  1 failed | 5 passed (6)
```

Everything put back:

```
server/test/deploy-copies.test.ts   Tests  6 passed (6)
server/tsconfig.json: ok
server/tsconfig.tools.json: ok
all of server/                      Test Files  6 passed (6)   Tests  46 passed (46)
```

The patch applies to a fresh clone (`patch -p1`) and passes there with C6 and C7 also applied, and separately with S22. C4 was tried as a dry run only.

## Limits and risks

- It reads the files by line pattern, because there is no YAML reader in the project. A new layout makes it fail, not pass quietly.
- It assumes settings are read as `need(env, 'NAME')`, `readListen(env, 'NAME'` or `env['NAME']`, as now. Another style fails and says which name.
- The pattern is run by JavaScript, and cloudflared uses Go. Nothing in this pattern differs between them (GUESS, not run in cloudflared here).
- cloudflared 2026.8.2, the version named in `deploy/`, matches on the path alone, and anywhere in it unless `^` and `$` are there. DOCUMENTED, read 22 December 2026: [rule.go](https://github.com/cloudflare/cloudflared/blob/2026.8.2/ingress/rule.go), [proxy.go](https://github.com/cloudflare/cloudflared/blob/2026.8.2/proxy/proxy.go). The newest source does the same unless Cloudflare Access is switched on, which we do not use: [ingress.go](https://github.com/cloudflare/cloudflared/blob/master/ingress/ingress.go).

## What it may clash with

- **T24.2 (delete `deploy/`).** The better end state, and it makes most of this unneeded. Not done here: it would break the C4, C6, C7 and S22 patches. **When it goes in, keep only test 5, pointed at `server/household.example.json`, and drop the rest.** Bring tests 1 to 4 back if the tunnel files return.
- **C4 and C6** add their own test files. The names differ, so all can stay.
- **S22** changes the tunnel pattern and drops the address with no folder. This file leaves that address out on purpose, and passes before and after.
- Any patch that adds a `LEFTAJAR_` setting must add it to `deploy/` too, or test 6 fails. That is its job.
