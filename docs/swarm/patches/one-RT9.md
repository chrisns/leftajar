# RT9: somebody steals the laptop

22 December 2026. Base: the frozen 0.1 tree. Patch: `one-RT9.patch`, applied inside `leftajar/` with `patch -p1`.
PROVEN: run or read here. DOCUMENTED: vendor page or source, linked below. GUESS: needs a laptop.

**Put `one-RT4.patch` in with this one.** The most important cure in `redteam/9.md`, locking when the lid shuts (`ChromeOsLockOnIdleSuspend`), is already there, and the red team says to add it once. It is **not** in this patch.

## What was wrong

- Only a command on the server could cut off a lost laptop, and it left no line in the record.
- INSTALL.md had no theft plan, no serial numbers, no weak PIN rule, and did not say why the parent page must never be opened on a child's laptop.

The base had none of this. Neither FIX-QUEUE.md nor the tuning queue has an item for it.

| `9.md` asks for | Done |
|---|---|
| Lock on lid and sleep | In `one-RT4.patch`. Not repeated |
| No weak PINs | INSTALL.md step 4: `PinUnlockWeakPinsAllowed` `false` |
| Serial numbers | INSTALL.md, "Before you start", 7. The `Alt+V` tip is left out: it was from memory |
| Never sign in to the parent page on a child's laptop | INSTALL.md step 7 |
| A PIN that is not a birthday, not written down | INSTALL.md, "For a real child" |
| "If a laptop is stolen" | INSTALL.md, a new part, with the judge's corrections |
| "Lost or stolen" button | Built: contract, server, parent page, with a question first. It says **"Cut off this laptop"**, as the judge of `redteam/10.md` asks, so that it serves a sold or wiped laptop too |
| `remove-laptop` written in the record | Built. It now runs the same code as the button, and is recorded as `server  admin.mjs` |
| "Sign out everywhere" | **Not built.** `9.md` wants it before 0.2 is relied on or any outside route. `redteam/8.md` shows that a new passphrase and a restart does it, and INSTALL.md now says so |
| A held check-in ends; a thief's asks stay in the list | 0.2 only. Not here |

The red team asks for the button **before the family server can be reached from outside**. It is not needed for the pictures-at-home trial, but it is safe to put in now.

Changes to the red team's code:

- The question names the child as well as the laptop. On a shared laptop two children's lines may have the same name.
- After a failure the list is read again, so "if it is still in the list" can be trusted.
- INSTALL.md says to cut the laptop off under each child who used it. Each child's account on it has joined by itself. READ: `install_id` is one for each Chrome user.

## Proof

**Before.** The tests went in first:

```
× a parent cuts off a lost or stolen laptop: it can send and see nothing, and nothing else changes
  TypeError: Cannot read properties of undefined (reading 'input')      <- there is no such call
× the family program: pair, send, stop, start again, and remove a lost laptop
  expected [] to deeply equal [ StringContaining "server  admin.mjs  removed-laptop  juniper ..." ]
FAIL  cut off a lost or stolen laptop, only after a yes
  waiting for ... getByRole('button', { name: 'Lost or stolen' })      <- its first name
```

**After.**

```
npx vitest run contract server parent       Test Files 8 passed (8)   Tests 81 passed (81)
npx vitest run extension/test/worker.test.ts                          Tests 29 passed (29)
node parent/test/browser.ts                 ok  cut off a lost or stolen laptop, only after a yes
                                            All passed
node parent/test/with-server.ts             All passed
node scripts/typecheck.mjs                  every package ok
```

The server test shows that the next heartbeat, minute, gap, `myDay` and picture all get 401. The child's other laptop carries on. A laptop asking gets 403. A second try gets 404 and no second line. Its old pictures still open. A new code brings it back, with the old token still dead.

One part passed without new code: no "No word" after the removal. So the code was broken on purpose (`removed_at` taken out of `day-view.ts`), and the test failed with a `no-word` gap from 17:01 to 18:01. Put back.

The browser test shows that Cancel sends nothing, that a yes with home down says it could not tell, and that a yes removes that laptop only. The size, contrast and cut-off checks pass with the new button on a small phone and with very big text.

The patch goes on to a fresh clone and gives the same files, also with `git apply --check`. The rest of the extension's tests, `npm run prove` and the release tests were not run.

**No test covers INSTALL.md, and nobody has followed it.** What a password or cookie reset, Suspend, Family Link's Lock or online unlock `0` do to a laptop already open is a GUESS. INSTALL.md says so. TEST-PLAN.md RE1 measures most of it: correct the page to match.

## Platform claims

Opened 22 December 2026 through a page summariser.

- `PinUnlockWeakPinsAllowed` `false` refuses weak PINs. Unset only warns. DOCUMENTED [1]. The console calls it "Do not allow users to set a weak PIN", under Lock screen PIN. DOCUMENTED [2].
- Online unlock frequency `0` wants an online sign-in every time. DOCUMENTED [2].
- Reset sign-in cookies is at Directory > Users > the user > Security. Suspending resets them too. DOCUMENTED [3], updated 17 December 2026.
- Family Link: the child, Screen time, Lock. DOCUMENTED [4], no date. That an offline laptop does not lock until it is back online is a GUESS: the page does not say.
- After a reset, whoever signs in first owns the laptop, and files kept on it are gone. DOCUMENTED [6], no date.
- "Your devices" shows the time and a rough place. DOCUMENTED [5], no date.

1. https://raw.githubusercontent.com/chromium/chromium/main/components/policy/resources/templates/policy_definitions/QuickUnlock/PinUnlockWeakPinsAllowed.yaml (no date)
2. https://support.google.com/chrome/a/answer/2657289?hl=en-GB (no date)
3. https://knowledge.workspace.google.com/admin/devices/sign-a-user-out-of-a-managed-google-account?hl=en
4. https://support.google.com/families/answer/7103340?hl=en-GB
5. https://support.google.com/accounts/answer/3067630?hl=en
6. https://support.google.com/chromebook/answer/183084?hl=en-GB

## Risks

- **It cuts off the server, not the laptop.** Unsent pictures stay on the laptop, and "My pictures" there can still show up to 30 of them. The question and INSTALL.md say it does not lock the laptop.
- A parent may press it by mistake. It asks first, and joining again with a code undoes it. Pictures waiting on the laptop are kept.
- Either parent can do it. The record says which.
- A minute already being saved when the button is pressed may still arrive.
- The weak PIN row does nothing until PINs are allowed (`one-RT6.patch` or `one-RT3.patch`).

## What it may clash with

Each saved patch was tried on the base with this one already in. The names below had pieces refused. All of them go on to the plain base. The other patches saved by then had none refused, but new ones are arriving all the time.

| Patch | Refused | What to do |
|---|---|---|
| `one-RT8` | 2 of 3, INSTALL.md | It adds items 7 and 8 to "Before you start": make mine 9. In step 7, keep both sentences. Its part on a lost phone sits beside the stolen laptop part: keep both |
| `one-RT1`, `one-RT10` | 2 of 5 each, INSTALL.md | Join by hand |
| `one-RT2`, `one-RT15` | 1 piece each, INSTALL.md | Join by hand |
| `one-S18` | 1 of 2, `access.test.ts` | Two new tests in one place. Keep both |

- **`one-S9`** (no code): a laptop cut off and later joined again shows "No word" for the time between, and any day in between. It is known, small, and gone after 7 days. Its note says removals by `admin.mjs` are not recorded: with this patch they are.
- **`one-RT10`** was waiting for this button. Its "On the server, run" can now say "choose **Cut off this laptop**".
- The tests that read INSTALL.md in `one-RT1`, `RT3`, `RT11`, `RT13`, `RT15` and `RT16` were read against this text. None should fail because of it. They were not run together.
- INSTALL.md says elsewhere never to Powerwash. The recovered laptop is the one exception, and the text says so.
- `one-RT3` goes on, but also says never to use the parent page on a child's laptop. Keep one.
- `one-RT10`, `one-RT12` and `one-RT8` send a parent to the `remove-laptop` command. It still works. The button is easier.
- `one-RT15` moves where server commands are run from. If it goes in, change the one mention of `deploy/README.md` in "If a laptop is stolen", step 4. The command itself is harmless there, but `apply` from `deploy/` on a server already in use is not, so the passphrase step names no folder.
- `leftajar-next/trial` needs the same change. There, also test that a held check-in ends at once.
