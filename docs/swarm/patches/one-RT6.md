# one-RT6: close the easy ways round, in INSTALL.md

22 December 2026. From `redteam/6.md`, "a child who wants more game time". Only `INSTALL.md` changes (3,222 words to 4,033). No code, so no type check or test suite was run. No test in the tree reads this file.

**Nothing here has been tried on a laptop, in the VM or in Google Admin.** The proof below shows that the guide now says it, not that Chrome does it.

## What was wrong

The base guide had none of the settings `6.md` asks for before the first real child, 0.1 included (its fix 2 and the PIN). It said "Keep the old account" and not that this gives two lots of time (hole 8). FIX-QUEUE.md and the tuning queue have no row for these. NR3 asks for one part, blocking `file:`, as a plain step in INSTALL.md: that part is done here. NR3's code is still to do.

## What was built

| Where | Added |
|---|---|
| Step 4, new part | Block every other extension |
| Step 4, table | Developer tools off, Crosh off, PIN allowed, blocked addresses. The fuller list from `2.md` section 3, as `6.md`'s judge asks |
| Step 8, new table | Try each way round, and check that worksheets, homework sites and offline documents still open. Homework wins: it says which line to remove |
| For a real child | The parent keeps the password and the child has a PIN. Settle the old account: close it, or leave a small limit |
| Unproven list | One line |

## Checked a second time, 22 December 2026

The settings and their policy values stand: read again in Chromium's files. Put right:

- **Backing out was wrong.** It said "Family Link as before". A parent who had closed the old account would leave the child locked out. It now says to open it again first. The first lines now promise "exactly as they are" for the trial only.
- **Making a PIN asks for the password first**, so a parent must be there. The guide now says so.
- **Google's switch "Block sensitive internal Chrome URLs" also shuts `chrome://policy`** (DOCUMENTED, as RT2 and RT3 cite, https://support.google.com/chrome/a/answer/15497328?hl=en, not opened again here). The guide now says to leave it off.
- A line taken out for homework must stay out for the real child, who gets step 4 again.
- `chrome://set-time` was seen refused in a tab only, not in the box that Settings can open.
- Google's page does not say which account a Family Link lock shuts, nor for how long. That is a GUESS, so the guide lists it as unproven. If it shut the new account too, it would shut homework.

## Everything else in 6.md

| Item | Answer |
|---|---|
| Fix 1, `mustJoin`, fix 4, the "Stop fun" words, the earlier no on an ask | 0.2. Not in this base. See `two-RT6.md`: it says the first half of fix 1 is in the 0.2 base already, and it builds the second half. It also counts on this patch for the old account's choices |
| A setting for the dinosaur | No row. Chromium's file says off by default for managed users. Step 8 looks, and names the setting if it is on |
| Fixes 5, 6, the Slides block, an alert for long "Not pictured" | The judge says do not build |

## Policy facts, checked again

All DOCUMENTED, Chromium tag 160.0.8195.16, read 22 December 2026 through a summarising tool. Files are under https://raw.githubusercontent.com/chromium/chromium/160.0.8195.16/components/policy/resources/templates/policy_definitions/

- `Miscellaneous/DeveloperToolsAvailability.yaml`: 2 is "Disallow DevTools".
- `Miscellaneous/SystemFeaturesDisableList.yaml`: `crosh` from version 99.
- `QuickUnlock/QuickUnlockModeAllowlist.yaml`: `["PIN"]`. Unset means no PIN for a managed account.
- `Extensions/ExtensionInstallBlocklist.yaml`: `*` blocks all. Unset means any can be installed.
- `Miscellaneous/URLBlocklist.yaml`: `file://*` is Google's own example. `javascript://*` covers typed code and bookmarks only.
- `data:*` is a valid pattern: Chromium's own test has it, https://raw.githubusercontent.com/chromium/chromium/160.0.8195.16/components/url_matcher/url_util_unittest.cc
- An extension's own entry wins over `*`: https://raw.githubusercontent.com/chromium/chromium/160.0.8195.16/chrome/browser/extensions/extension_management.cc
- Console steps for the extension block: https://support.google.com/chrome/a/answer/6177431?hl=en (no date)
- Family Link's limit counts each Chromebook separately, and it has a Lock: https://support.google.com/families/answer/7103340?hl=en (no date)
- Making a PIN, and that only some Chromebooks take it at sign-in: https://support.google.com/chromebook/answer/2587994?hl=en (no date, page opened in the second check)

PROVEN in the VM, without Leftajar (`docs/vm-platform-tests.md`): developer tools 2, Crosh, and the `chrome://` lines.
GUESS: the exact console words for the four new table rows.

## Proof

A throwaway script, not in the patch. A permanent test of prose would not be worth its keep.

**Before**

```
FAIL the promise that accounts stay as they are is for the trial only, and backing out opens the old one again
PASS settings table has five columns in every row
FAIL other extensions blocked, at the right place in the console
FAIL DeveloperToolsAvailability is 2
FAIL crosh off
FAIL PIN allowed
FAIL saved files, bookmark code and the clock page blocked
FAIL never blocks chrome://policy, chrome://extensions or everything
FAIL warns off the switch that hides chrome://policy
FAIL step 8 tries the ways round, and that homework still opens
FAIL real child: parent keeps the password, child has a PIN
FAIL real child: old account settled, not removed
PASS no long dashes
11 failed
```

**After**

```
PASS the promise that accounts stay as they are is for the trial only, and backing out opens the old one again
PASS settings table has five columns in every row
PASS other extensions blocked, at the right place in the console
PASS DeveloperToolsAvailability is 2
PASS crosh off
PASS PIN allowed
PASS saved files, bookmark code and the clock page blocked
PASS never blocks chrome://policy, chrome://extensions or everything
PASS warns off the switch that hides chrome://policy
PASS step 8 tries the ways round, and that homework still opens
PASS real child: parent keeps the password, child has a PIN
PASS real child: old account settled, not removed
PASS no long dashes
0 failed
```

**The patch on a fresh clone:** goes on, only `INSTALL.md` differs, and it is the same file byte for byte. 0 failed.

**Would it notice?** Each of 12 lines was taken out in turn (each new settings row, the extension block, three of the step 8 rows, the password, the old account, the switch, backing out). The script failed every time.

The script, run as `python3 check.py INSTALL.md`:

```python
import json,sys
t=open(sys.argv[1]).read(); fails=0
def ok(n,c):
    global fails; fails+=not c; print('PASS' if c else 'FAIL',n)
def part(a,b): return t.split(a,1)[-1].split(b,1)[0] if a in t else ''
ok('the promise that accounts stay as they are is for the trial only, and backing out opens the old one again', 'During the trial the children' in t and 'put that back in Family Link first' in t)
four=part('## 4. Set the policies','## 5.')
rows={}; ragged=[]
for l in part('### The settings around it','## 5.').splitlines():
    if l.startswith('|'):
        c=[x.strip() for x in l.strip('|').split('|')]
        if len(c)!=5: ragged.append(l)
        else: rows[c[2].strip('`')]=c[3].strip('`')
def val(p):
    try: return json.loads(rows.get(p,'null'))
    except ValueError: return 'BAD JSON'
ok('settings table has five columns in every row', len(rows)>5 and not ragged)
ok('other extensions blocked, at the right place in the console', 'User app settings' in four and 'ExtensionInstallBlocklist' in four)
ok('DeveloperToolsAvailability is 2', val('DeveloperToolsAvailability')==2)
ok('crosh off', val('SystemFeaturesDisableList')==['crosh'])
ok('PIN allowed', val('QuickUnlockModeAllowlist')==['PIN'])
u=val('URLBlocklist') or []
ok('saved files, bookmark code and the clock page blocked', {'file://*','data:*','javascript://*','view-source:*','chrome://set-time'}<=set(u))
ok('never blocks chrome://policy, chrome://extensions or everything', bool(u) and not {'chrome://policy','chrome://extensions','*','chrome://*'}&set(u))
ok('warns off the switch that hides chrome://policy', 'Block sensitive internal Chrome URLs** off' in four)
eight=part('## 8. See it work','## 9.')
ok('step 8 tries the ways round, and that homework still opens', all(x in eight for x in ['chrome://set-time','chrome://dino','PIN','PDF','Wi-Fi off, open a document']))
real=part('**For a real child**','## Backing out')
ok('real child: parent keeps the password, child has a PIN', 'keep the password yourself' in real.lower() and 'again before they choose the PIN' in real)
ok('real child: old account settled, not removed', 'two lots of time' in real and 'Do not delete' in real)
ok('no long dashes', chr(8211) not in t and chr(8212) not in t)
print(fails,'failed'); sys.exit(fails>0)
```

## Risks

- `file://*` or `data:*` could stop real homework opening. TEST-PLAN.md V12 and the new step 8 rows look for it.
- Blocking other extensions also stops Google Docs Offline if it is not allowed, and any extension a school needs. Step 8 looks at the first.
- If the console wrote the extension block in some unexpected way, Leftajar could be blocked. V11 also publishes an update with the settings on. Do V11 before a real child.
- Google's help prefers its own switch, "Block sensitive internal Chrome URLs", to naming `chrome://` pages by hand. The named ones are used because those were seen to work.
- A PIN does not stop a child removing the account. The guide says so.

## Clashes

Tried on the plain base: the other patch first, INSTALL.md only, then this one.

**`one-RT2.patch` and `one-RT3.patch` already hold most of this**: the same four rows, the extension block, the PIN and the old account. Use one copy, not three. The simplest join is RT3's settings and its test (`release/test/install.test.ts`), then add from here by hand:

- step 8: the homework sites, `chrome://dino` and PIN rows
- the real child: the choice to leave the old account a small limit, and that each laptop counts by itself
- backing out: open the old account again first
- a line taken out for homework stays out for the real child

RT3's test looks for an `ExtensionInstallBlocklist` table row. This patch says it in a sentence, so that test would fail on this patch alone.

| Patch | Then this one |
|---|---|
| RT2 | 3 of 7 pieces refused |
| RT3, RT4 | 1 of 7 refused, the "For a real child" part |
| RT5, RT10 | **Goes on, but wrongly**: `URLBlocklist` is then there twice. It must be one row holding every line, `chrome://net-export` too. RT5 also brings a second developer tools row and a second extension block |
| T18.2 | Goes on. Set these on `Leftajar`, not `Trial` |
| C5, C6, RT1, T6.3, T23.3 | Goes on cleanly |

RT4 says to set the old account to zero or lock it. Keep the choice from here, which is left to a parent, and RT4's sentence about a separate homework account, if a child has one.
