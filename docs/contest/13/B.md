# Moving day from Family Link

23 December 2026. Nothing here has been done on a real account or laptop. The only things run are the unzip test and the copy checker in part 2, on made-up files on a desktop computer.

**PROVEN**: run by me. **DOCUMENTED**: a vendor page or Chrome's source says so. **GUESS**: everything else. Numbers in brackets are sources at the end.

## The answer

This is for a child who has a homework account apart from their Family Link one.

1. **Rescue the schoolwork now, whether or not anyone ever moves.** A checked copy outside Google survives a closed account, a wiped laptop and a bad moving day.
2. **Do not move a child until 0.2 is proven.** Nothing changes that.
3. **Set up and test the new account days before the child gets its PIN.** A failed set-up then leaves an account only a parent can open.
4. **On moving day, shut the old account but leave it on the laptop.** It is the way back, and Chrome checks the parent code on the laptop itself, so it should open with no internet (DOCUMENTED, not tried).
5. **Delete nothing. No Powerwash. If in doubt, a parent keeps the laptop.** Nothing on the laptop gets worse while a parent holds it.

## 1. Before anything: look, change nothing (15 minutes)

Write on paper, not in git. For each laptop: who is the owner (the first account used on it), and which accounts are on the sign-in screen. For each child: any tablet or phone on the same Family Link account, which Android games matter, every school and club login, and, if there is a separate homework account, who issued it.

| You find | What changes |
|---|---|
| The owner is the homework account, or an unknown one | **Stop.** Decide this first. The cure may be a wipe |
| A tablet or phone on the child's Family Link account | **Do not use a zero daily limit.** Google says daily limits apply to each device [3], so plan for zero to shut the tablet too. Keep a small limit, or (parent-owned laptop only) take the old account off the laptop |
| The school issued the homework account | It is not moved. It is used inside the new account, never as a person on the sign-in screen |

## 2. Rescue the schoolwork (first, and again the day before)

Per child, about 45 minutes the first time (GUESS). Do it for **both** old accounts.

**On the child's laptop, in that account, on home Wi-Fi.**

1. Move anything wanted from Files > Downloads into a Drive folder "From this laptop". Google says anything in Downloads can be deleted when space runs low [5] (DOCUMENTED).
2. Open recent documents and leave the laptop on for five minutes, so offline edits can reach Drive (GUESS that this is enough).

**On a parent's computer, in a private window.** Do not sign the computer's Chrome profile in as the child.

3. Open **Shared with me**. For each piece of the child's schoolwork, **Make a copy** into a folder "Kept copies". Takeout exports only what the account owns [6] (DOCUMENTED, a university help page, not Google).
4. **Copy one:** Google Takeout, Drive only. Fetch every part. It expires in about 7 days, with 5 downloads [7] (DOCUMENTED).
5. **Copy two, a different route:** at drive.google.com select everything in My Drive and Download. If a child account is refused Takeout, this is the only copy.
6. Unpack each with the checker below (it needs Python 3), into a new dated folder, not by double-clicking.
7. Open five pieces the child cares about. Ask the child: "Is the thing you would be upset to lose in here?" Print or save as PDF the two or three they name.
8. Copy the folder to a second disk and verify it there. Keep the previous rescue until this one passes.

**Why not just unzip.** PROVEN on macOS: a zip holding four files, two with the same name and two differing only in capitals, unpacked to **two** files with `unzip -o` and with `ditto -x -k`. Both exited 0, and `unzip -t` had passed. With `ditto`, one survivor had the first file's name and the second file's words. I did not test what a double-click does. Drive allows two files of one name in a folder [8] (DOCUMENTED). Whether Takeout or Drive's download renames them first is not known.

```python
#!/usr/bin/env python3
# Unpack a rescue copy into a NEW folder and say what is wrong with it.
# python3 -I check-rescue.py NEWFOLDER download.zip [more.zip ...]
import hashlib, io, os, sys, zipfile

def fault(data, name):
    ext = os.path.splitext(name)[1].lower()
    if not data: return 'EMPTY'
    if ext in ('.gdoc', '.gsheet', '.gslides', '.gdraw', '.webloc'): return 'ONLY A LINK, not the work'
    if ext in ('.docx', '.xlsx', '.pptx', '.odt', '.ods', '.odp'):
        try:
            with zipfile.ZipFile(io.BytesIO(data)) as z:
                if z.testzip(): return 'DAMAGED'
        except Exception: return 'WILL NOT OPEN'
    if ext == '.pdf' and not (data.startswith(b'%PDF-') and b'%%EOF' in data[-2048:]): return 'CUT SHORT'
    if ext == '.png' and not (data.startswith(b'\x89PNG') and b'IEND' in data[-16:]): return 'CUT SHORT'

out, zips = sys.argv[1], sys.argv[2:]
if not zips or os.path.exists(out): sys.exit('Give a folder that does not exist yet, then the zip files.')
os.makedirs(out)
bad, sums, entries = [], [], 0
for path in zips:
    try: z = zipfile.ZipFile(path)
    except Exception: bad.append(('ZIP WILL NOT OPEN, fetch it again', path)); continue
    for info in z.infolist():
        if info.is_dir(): continue
        entries += 1
        parts = [p for p in info.filename.split('/') if p not in ('', '.', '..')]
        try: data = z.read(info)
        except Exception: bad.append(('DAMAGED IN THE DOWNLOAD', info.filename)); continue
        dest = os.path.join(out, *parts)
        os.makedirs(os.path.dirname(dest), exist_ok=True)
        stem, ext, n = *os.path.splitext(dest), 1
        while os.path.exists(dest):
            n += 1; dest = f'{stem} ~{n}{ext}'
        if n > 1: print('same name twice, both kept:', os.path.relpath(dest, out))
        with open(dest, 'xb') as f: f.write(data)
        rel = os.path.relpath(dest, out)
        sums.append(f'{hashlib.sha256(data).hexdigest()}  {rel}')
        why = fault(data, dest)
        if why: bad.append((why, rel))
with open(os.path.join(out, 'MANIFEST.sha256'), 'w') as f: f.write('\n'.join(sums) + '\n')
for why, name in bad: print(f'{why}: {name}')
print(f'{entries} files in the download, {len(sums)} written, {len(bad)} problems')
sys.exit(1 if bad or not sums else 0)
```

```sh
python3 -I check-rescue.py rescue-23dec/takeout takeout-*.zip
python3 -I check-rescue.py rescue-23dec/drive drive-download-*.zip
names() { cut -c67- "$1/MANIFEST.sha256" | sed 's!.*/!!' | sort; }
diff <(names rescue-23dec/takeout) <(names rescue-23dec/drive)   # open anything listed
cp -R rescue-23dec /Volumes/USB/
for d in /Volumes/USB/rescue-23dec/*; do (cd "$d" && shasum -a 256 -c --quiet MANIFEST.sha256); done
```

**Tested on made-up files (PROVEN):** a good set passes. It names an empty file, a cut .docx, a cut PDF, a .gdoc that is only a link, a damaged entry and a cut zip. It keeps both files of a clashing name. A path pointing outside the folder stays inside. A second copy altered by one byte fails `shasum -c`.

**It cannot tell** that a document opens but is blank or old, or that neither route exported a file. For other kinds of file, such as .jpg photos, it only sees that they are not empty. That is what step 7 is for. **Under about 20 files, skip the script:** open every one and count them against Drive.

**Lost even with a good copy:** version history, sharing, links already given to a teacher, Android app data and game progress.

Tell the child: "We keep a copy of your schoolwork so it cannot get lost." It sits on a parent's computer and is replaced, not piled up.

## 3. Rehearse with a pretend child (once, about 2 hours, GUESS)

On the child's own laptop. Every line must pass before a real account is made.

| # | Do | Pass |
|---|---|---|
| T1 | Check at least 2 GB is free, or adding a person may clear another out. Add the pretend managed account as a second person. A child-owned laptop asks for a parent code [1] | It signs in, and `chrome://policy` shows Leftajar's settings |
| T2 | Make, edit and reopen a Google Doc. Upload a rescued .docx | Works on the free account. If not: pay, or stay |
| T3 | Join a video lesson test in the browser, not an app (if the child has video lessons) | Camera, microphone and sound both ways |
| T4 | With homework sites listed, set a tiny fun limit, open Childline | Limit bites. Homework sites open. Childline opens and is not pictured |
| T5 | **Shut the old account** (the real one): daily limit zero all seven days, "Unlimited time" list cleared. Sign in online and watch it lock. Restart with Wi-Fi off, sign in | Locked, both times |
| T6 | Still offline, type the parent access code (Family Link app, or the web [2]) | Opens. Afterwards put the old limits back, and sign in online to see them arrive |
| T7 | **Break it:** get a join code, turn the home server off, then try to join | The join fails in words and the pretend account takes no pictures. Nothing else changes |
| T8 | **Break it:** remove Leftajar's row for the pretend unit, then use the laptop | Note how long until the parent page shows it has not been heard from. The adult-site filter and SafeSearch, set in Google and not by us, must still hold |
| T9 | **A parent who did not set it up** follows the card in part 6, alone, stopwatch running, Wi-Fi off | Under 10 minutes |

T6 rests on source code: Chrome computes the code from a secret already on the laptop, with no network call [9][10], and it lifts a used-up limit until the next daily reset [11], so offline you would type one each day. A zero limit counts as used up from the start [11]. If the app refuses zero, use the lowest limit plus Downtime over waking hours, and repeat T5 and T6 (GUESS).

## 4. Gates for a real child. All, or no move

- 0.2 has passed its "before limits replace Family Link" tests, including two weeks left alone.
- T1 to T9 passed on that laptop.
- The age question is settled with Google, or every parent accepts that the new account can be suspended and deleted after 30 days [12].
- A rescue less than 7 days old has passed.
- Every parent has read part 6, and one is at home all day.

**When:** a morning with no school next day and nothing due that week. Not the first week of term.

## 5. The move

### A few days before (parent only, child not needed)

1. Make the account in the child's unit **with every setting and Leftajar's row already on the unit**. Keep the password. **Set no PIN. Tell the child nothing secret.**
2. Check 2 GB is free. Add it to the child's laptop. Sign in. Wait for `chrome://policy`, join the laptop, and see one picture on the parent page.
3. On the parent page, save the limits and list every school and club site. Sign in to each once.
4. Bring across **only this term's live work**, uploaded from the checked copy or shared and copied. The rest stays where it is and on the parent's disk. Less moved is less to lose.
5. Sign out.

Google says settings can take up to 24 hours. This is why it is not done on the day. If anything fails, sign out and stop: the child cannot open the new account and has lost nothing.

### The morning, with the child (about an hour)

| Step | Do | Go on only if | If not, you are here |
|---|---|---|---|
| 1 | Old account, online: check Downloads again. Photograph every Family Link setting | Nothing new left behind | Nothing changed |
| 2 | Top up the rescue with anything newer | Checker passes | Nothing changed |
| 3 | Sign in to the new account with the child beside you. Do T3 and T4 again. Read them the list of what is watched | A picture from today on the parent page. A limit bites. Childline opens | Sign out. Nothing changed |
| 4 | The child opens three pieces of work, edits one. A parent sees the edit from another computer | Seen | Sign out. Nothing changed |
| 5 | **Now** shut the old account as in T5 (or as part 1 says, if there is a tablet) | Watched locking, online then offline | Put the limits back. No PIN today. Old account as before |
| 6 | Set the child's PIN | They can sign in | Put the limits back. Old account as before |
| 7 | Remove the homework account from **every** laptop's sign-in screen, not the account itself. A parent keeps its password. Parent-owned laptop: do it inside Settings > Manage other people, turn on "Limit who can sign in" with the old and new accounts only, guest off, then reopen the page: opening it can add people back [14] | Sign-in screen and allowed list show what you expect | Add it back. That needs internet |

**Stop by noon.** Unfinished means go back and pick another day.

Removing a person wipes their files on that laptop, so step 1 and part 2 come first. Never do it to the owner, and never press "Delete account" anywhere.

### The next five school days, then half a term

- **Each evening, one minute:** was the laptop heard from on a day they used it? Is there a picture? **If not, go back that evening.** A Leftajar that has silently gone leaves an account with no limits.
- **Each week:** copy new work out (a private window, part 2, and the checker), and look that the old account is still on the sign-in screen and still locked. Chrome can remove an unused person to make space [4] (DOCUMENTED). It never removes the owner [13].
- **After half a term:** copy work out once each half term. A parent-owned laptop may then drop the old account. A child-owned one keeps it, at zero.
- **Another child, if there is one:** only after the first has had five school days and one good weekly copy.

## 6. The way back (print this, keep it with the laptops)

1. **Take the laptop.** You now have as long as you need.
2. Family Link: put the old limits back, from the photographs.
3. The child signs in to the old account. Locked? Type the **parent access code**.
4. Check a limit shows.
5. New account, if Leftajar still works: leave it, its limits hold. Press **Stop fun** (needs the home server).
6. New account, if Leftajar is broken or gone: on Wi-Fi, sign in, move Downloads to Drive, wait, sign out, then remove that person from the sign-in screen. No Wi-Fi: keep the laptop until there is, or accept losing whatever has not synced.
7. Homework: it is in Drive and in a parent's copy. If the child needs the old homework account today, a parent adds it (internet, its password, and on a child-owned laptop the parent code; parent-owned, allow it first).

**Never:** Powerwash. Delete an account. Change the old account's password.

## 7. When something fails

| What fails | What happens | What survives |
|---|---|---|
| Google refuses the new account on a Family Link laptop | Found at T1, before any real account. Leftajar as designed cannot go on that laptop | Everything |
| Settings or Leftajar arrive late | Found days before. The child has no PIN | Everything |
| Home server or internet down on the day | Stop at step 3 | Old account as before |
| Google suspends or closes the new account | Way back the same day. An administrator has up to 30 days to move its files [12] | The old accounts, and the last copy (a week old at most in the trial) |
| Leftajar silently removed | Evening check, way back | Old account. In the trial, at most one day with no limits there |
| Parent code refused | Check the laptop's clock, try the newest code (GUESS). Online, simply raise the limit | The new account, the copies |
| Old account auto-removed | Add it again online | Its Google files. Not local files, already copied |
| Parent's phone lost | The code is also on the web [2] | Same way back |
| Laptop dies | Any computer | Drive, and a parent's copy |
| The parent's disk dies | Make the copy again | Google's copy |

## What it costs

- **Money:** £0 if a free account can edit Docs (T2). If not, a paid licence per child, £5.90 a month plus tax when an earlier note read it on 22 December (not rechecked).
- **Code:** none in Leftajar. One optional script of about 50 lines.
- **Parent time:** rescue 45 minutes a child, rehearsal 2 hours once, set-up and morning 2 hours a child, then a minute a night for a week and 10 minutes a week. All GUESS.

## What it gives up

- **It is slow.** Weeks at least, waiting for 0.2.
- **The old account stays visible on the laptop.** A parent code or a habit of "just ten minutes" opens it, with no pictures. Taking it off is tighter, but then the way back needs internet, a password and Google, and its local files are gone.
- **Android games end** on the laptop if the old account is shut. A parent decides; keeping them means a small limit and no pictures there.
- **Old work is not all moved** into the new account. The child may need a parent to fetch something.
- **A copy of a child's work sits on a parent's computer.** It holds no pictures, but it is theirs, so say so.
- **Nothing about Family Link is PROVEN.** T1, T5 and T6 could each fail and change the plan.

## Sources

Read 23 December 2026 unless said. Chrome source is at version 158.0.8127.138, paths under `chrome/browser/ash/`.

1. Adding a person on a child-owned laptop needs approval: `child_accounts/parent_access_code/parent_access_service.cc`, https://raw.githubusercontent.com/chromium/chromium/158.0.8127.138/chrome/browser/ash/child_accounts/parent_access_code/parent_access_service.cc
2. Parent access code, app or web: https://support.google.com/families/answer/7307262?hl=en-GB
3. Daily limits apply to each device: https://support.google.com/families/answer/7103340?hl=en-GB
4. Account removed automatically to free space: https://support.google.com/chromebook/answer/1059242?hl=en-GB
5. Downloads can be deleted: https://support.google.com/chromebook/answer/7587554?hl=en-GB
6. Takeout leaves out files shared with you: https://kb.wisc.edu/helpdesk/page.php?id=17244 (dated 9 August 2024)
7. Takeout expiry and downloads: https://support.google.com/accounts/answer/3024190?hl=en-GB
8. "This isn't necessarily unique within a folder": https://developers.google.com/workspace/drive/api/reference/rest/v3/files
9. The code is checked against settings held on the laptop: same file as 1
10. Code computation, no network: https://raw.githubusercontent.com/chromium/chromium/158.0.8127.138/chrome/browser/ash/child_accounts/parent_access_code/authenticator.cc
11. Zero limit and unlock until reset: `usage_time_limit_processor.cc` and `screen_time_controller.cc`, https://raw.githubusercontent.com/chromium/chromium/158.0.8127.138/chrome/browser/ash/child_accounts/usage_time_limit_processor.cc
12. Suspension over age and the administrator's file transfer: `docs/swarm/redteam/22.md` and its links (read 22 December, not rechecked)
13. The owner is never cleared for space: https://chromium.googlesource.com/chromiumos/platform2/+/refs/heads/main/cryptohome/cleanup/disk_cleanup.cc (read by an earlier note on 22 December, not rechecked)
14. Opening Manage other people adds everyone on the laptop to the allowed list: `extensions/users_private/users_private_api.cc`, as read in `docs/future/family-link-exit/PLAN.md` (22 December, not rechecked)
