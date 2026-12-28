# one-RT10: one laptop's token, in INSTALL.md

22 December 2026. From `redteam/10.md`, "someone who gets one laptop's token". Only `INSTALL.md` changes. No product code, so no type check was run.

**Nothing here has been tried on a laptop, in the VM or in Google Admin.** The proof shows that the guide now says it, not that Chrome does it.

**When merging, read "One list" below.** Two patches can go on cleanly and still leave the setting wrong.

## What was wrong

Neither queue has a row for any of this, and the base had none of it.

- Nothing stopped a child opening Chrome's network log page, which may show the laptop's secret, or importing a certificate authority.
- The guide never said that a wiped, sold or replaced laptop leaves a working secret behind, nor what to do about a false picture.

## What was built

| Where | Added |
|---|---|
| Step 4, table | `CACertificateManagementAllowed` `2`, and `chrome://net-export` in `URLBlocklist` (Fix 1) |
| Step 6 | Open `chrome://net-export` and see it refused before joining. `DeveloperToolsAvailability` must not be `1` |
| Step 7 | Join only a Chromebook, never Chrome on a Mac or Windows (from "Not known") |
| New part, "Cut a laptop off" | When, how, and how to join it again (step 9). A picture is a clue, not proof (step 4) |
| Unproven list | One line |

## Everything else in 10.md

| Item | Answer |
|---|---|
| Fix 2, the button | **Not built here, and in no queue.** It is wanted before 0.2, and `10.md` says to build it once, from `redteam/9.md` change 2. The RT9 clone already had `removeLaptop` in it, unfinished,, when I looked. Its button should say **"Cut off this laptop"**. Once it is in, change "On the server, run" in the new part |
| `DeveloperToolsAvailability` `2`, the rest of the blocked list, other extensions | In `one-RT3.patch` and `one-RT6.patch`. Not repeated |
| The sentence for the parent note | It is in INSTALL.md here, and is G15 in `ACCEPTED-GAPS.md` |
| Fixes 3, 4, 5, 7 | The judge says do not build. The 20,000 cap on gaps waits for `10.md` test 6 |
| Fix 6: one line for each kind of flag, and "What was it?" under a silent gap | 0.2 and later. Not in this base |

## Policy facts, checked again

DOCUMENTED, Chromium tag 160.0.8195.16, read 22 December 2026. No dates on the pages.

- `2` lets users view certificate authorities and not manage them. ChromeOS from version 78. https://raw.githubusercontent.com/chromium/chromium/160.0.8195.16/components/policy/resources/templates/policy_definitions/CertificateManagement/CACertificateManagementAllowed.yaml
- Its console name and choices, read through a summarising tool: https://support.google.com/chrome/a/answer/2657289?hl=en
- `URLBlocklist`: Google warns that blocking `chrome://` pages can cause errors or be got round. https://raw.githubusercontent.com/chromium/chromium/160.0.8195.16/components/policy/resources/templates/policy_definitions/Miscellaneous/URLBlocklist.yaml
- The log page covers all of Chrome: https://raw.githubusercontent.com/chromium/chromium/160.0.8195.16/components/net_log/resources/net_export.html
- `DeveloperToolsAvailability`: `1` opens policy-installed extensions too, `0` does not. https://raw.githubusercontent.com/chromium/chromium/160.0.8195.16/components/policy/resources/templates/policy_definitions/Miscellaneous/DeveloperToolsAvailability.yaml

PROVEN in the VM (`docs/vm-platform-tests.md`): six other `chrome://` pages were blocked this way, and an open page stays open.
GUESS: that our secret appears in that log, that `chrome://net-export` obeys the block like the others, and the console's words for the URL blocking row.

## Proof

A throwaway script, not in the patch. A permanent test of prose would not be worth its keep.

**Before**

```
PASS settings table has five columns in every row
FAIL nobody can import a certificate authority
FAIL one list of blocked addresses, and the network log is in it
FAIL never blocks chrome://policy, chrome://extensions or all of chrome://
FAIL step 6 opens the network log page
FAIL step 6 stops at DeveloperToolsAvailability 1
FAIL step 7: only on a Chromebook
FAIL cutting off covers wiped, sold and replaced
FAIL a picture is a clue, not proof
PASS no long dashes
8 failed
```

**After**

```
PASS settings table has five columns in every row
PASS nobody can import a certificate authority
PASS one list of blocked addresses, and the network log is in it
PASS never blocks chrome://policy, chrome://extensions or all of chrome://
PASS step 6 opens the network log page
PASS step 6 stops at DeveloperToolsAvailability 1
PASS step 7: only on a Chromebook
PASS cutting off covers wiped, sold and replaced
PASS a picture is a clue, not proof
PASS no long dashes
0 failed
```

**On a fresh clone**

```
patching file INSTALL.md
identical
git-apply-ok
```

What the new part says about the server (the secret stops at once, and one child's laptop cannot reach another's) is the base's own behaviour. Its tests, run in the clone, `access.test.ts` and `process.test.ts`:

```
 Test Files  2 passed (2)
      Tests  15 passed (15)
```

That waiting pictures survive joining again for the same child was read (`laptops.ts` `join`, `worker.ts` `join`), not tried here.

## Risks

- A parent who needs to add a certificate on that account cannot. We know of no home use for it. A school's Wi-Fi might ask for one.
- The block may not hold, or another page may show the same thing. TEST-PLAN.md V13 tries this. V14 tries the certificate.
- Neither row helps with a secret already taken. The new part says to cut the laptop off and join it again.

## What it may clash with

- **One list.** `one-RT3.patch` and `one-RT6.patch` also add a `URLBlocklist` row, in another place in the table. Both go on **with no refusal**, and leave two rows for one setting. A parent could then set only one. Keep one row: theirs, with `chrome://net-export` added, and delete this one. The script below fails until that is done.
- `one-RT4.patch`: put this one on **first**. The other way round, one piece is refused: the line at the end of the unproven list. Add it by hand. RT4 also has a short passage on removing a laptop joined to the wrong child. Both can stay.
- `one-C5.patch`: goes on in either order.
- **RT9:** `redteam/9.md` has a box, "If a laptop is stolen". Put it beside "Cut a laptop off" and do not say the same thing twice.
- **`redteam/15.md`** moves where server commands are run from. If it goes in, point the new part there too.
- **T18.2 (`tune/18.md`)** moves these settings from `Trial` to `Leftajar`. Set both rows there, once. T17.1 and T23.3 also change INSTALL.md by hand: neither covers anything here.
- `leftajar-next/trial` needs the same text.

The script, run as `python3 check.py INSTALL.md`:

```python
import json,sys
t=open(sys.argv[1]).read(); fails=0
def ok(n,c):
    global fails; fails+=not c; print('PASS' if c else 'FAIL',n)
def part(a,b): return t.split(a,1)[-1].split(b,1)[0] if a in t else ''
rows={}; blocked=[]; ragged=0
for l in part('### The settings around it','## 5.').splitlines():
    if l.startswith('|'):
        c=[x.strip() for x in l.strip('|').split('|')]
        ragged+=len(c)!=5
        if len(c)==5:
            rows[c[2].strip('`')]=c[3].strip('`')
            if c[2]=='`URLBlocklist`': blocked.append(json.loads(c[3].strip('`')))
ok('settings table has five columns in every row', len(rows)>5 and not ragged)
ok('nobody can import a certificate authority', rows.get('CACertificateManagementAllowed')=='2')
ok('one list of blocked addresses, and the network log is in it', len(blocked)==1 and 'chrome://net-export' in blocked[0])
ok('never blocks chrome://policy, chrome://extensions or all of chrome://', bool(blocked) and not {'chrome://policy','chrome://extensions','chrome://*'} & set(sum(blocked,[])))
six=part('## 6. Check the policies','## 7.')
ok('step 6 opens the network log page', '`chrome://net-export`' in six)
ok('step 6 stops at DeveloperToolsAvailability 1', 'DeveloperToolsAvailability' in six and '`1`' in six)
ok('step 7: only on a Chromebook', 'Chrome on a Mac or a Windows' in part('## 7. Join','## 8.'))
off=part('## Cut a laptop off','## Proven, and not')
ok('cutting off covers wiped, sold and replaced', all(w in off for w in ['wiped','sold','replaced','remove-laptop']))
ok('a picture is a clue, not proof', 'not proof' in off)
ok('no long dashes', chr(8211) not in t and chr(8212) not in t)
print(fails,'failed'); sys.exit(fails>0)
```
