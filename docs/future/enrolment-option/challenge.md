# Challenge: paid ChromeOS enrolment

22 December 2026. Challenges `research.md` in this folder. Every Google page below was opened today as full text, not through a summary. Google's help pages carry no edit date unless one is given. Nothing was bought, enrolled, wiped or tested.

**PROVEN** = seen working by us (there are none here). **DOCUMENTED** = a vendor page, contract or source code says so. **GUESS** = my reading.

## Verdict

**"Do not buy it now" stands.** I tried to break the price, the VAT, the wipe, the 30-second timer on the live view and the Googlebook notice. All held.

**The plan for when to buy does not stand as written.** Four things need changing:

1. The trigger, "first unexplained reset", is not something Leftajar can recognise today.
2. Enrolling does not bring Leftajar back after a reset. It brings back Google's rules. A parent must still join the laptop again.
3. The table suggests buying for a fixed bedtime without saying that it shuts Childline on that laptop.
4. A used laptop with the licence built in was dismissed as a dead end. Google's own page says that licence moves with the laptop. It could turn a yearly cost into a one-off one.

## What is wrong, most important first

### 1. "A reset is already loud" is not true of the code we have

The research says the child's next sign-in "should arrive as a new installation", and rests "buy at the first unexplained reset" on it.

- Joining needs a code that a parent makes. It works once and lasts ten minutes (`leftajar/server/src/laptops.ts`, `codeLifeMs`, `join`).
- A copy of Leftajar that has not joined sends nothing (`leftajar/extension/src/send.ts`, `caller`; `worker.ts`, `everyMinute`). The 0.2 trial copy does the same.
- So after a reset the server hears nothing at all. The parent sees "Last heard from" getting older, which looks just like a shut lid. DOCUMENTED in our source, not run.
- If the child then uses guest mode or another account, there is never a new installation to notice.

The gap itself is already known: `swarm/redteam/4.md` and `5.md` ask for an unjoined copy to tell home and for fun to stay shut until joined. This is not a new fault report. The point is what it does to **this** decision: a purchase must not hang on a signal that does not exist.

**What does work today:** the laptop shows the "join" page again and the child needs a parent for a code. That is a good human signal, but only if the child wants Leftajar back.

### 2. An enrolled laptop rejoins Google, not Leftajar

Forced rejoining restores Google's rules and, once the child signs in, our forced extension. It does not restore the join token, which the wipe erased. Nothing in our source sends a token by policy.

- Test 7 in the research ("rejoins with no password, and the parent page shows a new installation") **cannot pass** with the frozen code.
- Test 5 ("our extension installs itself and a picture arrives within two minutes") needs a parent to type a code first.
- The licence still does its real job: no guest, no stranger, no reset by keys. But pictures stay off until a parent acts.

### 3. The fixed bedtime also closes the help sites

Google says the schedule closes open sessions and stops sign-in ([device settings](https://support.google.com/chrome/a/answer/1375678?hl=en), [policy file](https://raw.githubusercontent.com/chromium/chromium/main/components/policy/resources/templates/policy_definitions/Miscellaneous/DeviceRestrictionSchedule.yaml)). DOCUMENTED. No page can open, so Childline cannot either.

`topics/time-policy.md` ("A device-wide schedule is a bad bedtime") and test D6 in `topics/test-strategy.md` already say this. The research recommends the schedule twice and warns only about "ten more minutes".

This breaks a project rule (help sites are never blocked), so "a parent wants a bedtime that holds when our software is down" is **not a good reason to buy**. If a parent still wants it, a child must be told of another way to call, first.

### 4. A used "Enterprise" Chromebook is a real option

The research says: "I found nothing saying a second owner can use it." Google does say it:

- [About bundled upgrades](https://support.google.com/chrome/a/answer/9773699?hl=en): it is simple to transfer these laptops and their built-in upgrades to other organisations. Deprovision, then enrol in the other one. DOCUMENTED.
- [Order options](https://support.google.com/chrome/a/answer/9147838?hl=en), a page the research itself cites, says a bundled laptop can be enrolled again in another domain unless blocked by policy. DOCUMENTED.

Another page says an upgrade cannot move to another domain ([use upgrades](https://support.google.com/chrome/a/answer/7613772?hl=en)). That line is about yearly standalone upgrades, so the two do not clash.

What follows (GUESS):
- When a laptop is due for replacement anyway, a released Enterprise model could cost nothing a year to enrol.
- **Worth paying extra only if** the extra is less than £48 for each year of updates left. With four years left, that is at most £192.
- Do not buy the *education* bundled version. Google says features depend on the account type, and whether one works with a free account is unclear.
- Real risks: a seller who did not release it (it [will not enrol](https://support.google.com/chrome/a/answer/16971717?hl=en)), a close update end date, and a licence that does not cover a later move to Googlebook OS ([notice](https://support.google.com/chrome/a/answer/16634428?hl=en), 23 September 2026).
- I found no UK used price that states the licence is included. Do not replace a working laptop for this.

### 5. The lapse "conflict" is mostly a misreading, and leaving is easier than stated

- "Current policies still apply" appears only in the answer about owning **both** lifetime and yearly licences ([renewals](https://support.google.com/chrome/a/answer/6080658?hl=en)). A family buying as above would own only yearly ones.
- For them, the [Directory API](https://developers.google.com/workspace/admin/directory/reference/rest/v1/chromeosdevices) is plain: when the yearly licence expires, the laptop no longer receives policies. Buy again and it returns to active. DOCUMENTED.
- The [retiring page](https://support.google.com/chrome/a/answer/3523633?hl=en) lists "Deprovision" as the action for a laptop whose subscription has expired. So a missed date should not trap the laptop. DOCUMENTED.
- Still unknown: whether a lapsed laptop keeps its old rules, and whether it still forces rejoining after a wipe.

The research also says both "turn automatic renewal off" and "do not let it lapse by accident". Pick one: **leave renewal on, and put a calendar date 30 days ahead to decide.** Being charged £48 is a smaller harm than silently losing the lock.

### 6. The doubt about Cloud Identity Free is a little too strong

The [contract](https://chromeenterprise.google/terms/chrome-online-agreement/) (28 May 2026) defines "Cloud Identity" as the **Free** service and says Google will supply it to a customer who has none. DOCUMENTED. So licence plus Free is a pairing Google expects. The trial page's "Purchased Google Workspace directly" line reads best as one of several cases, since the same list also says "Google Workspace *or* Cloud Identity". GUESS. The button must still be seen.

### 7. Smaller corrections

- **The ChromeOS link is the wrong post.** It opens the 9 December update. The 18 December one is on the [release list](https://chromereleases.googleblog.com/search/label/ChromeOS). Both are version 158, so the conclusion holds.
- **"Older security chip" matters more than the text suggests.** A public list of ways round enrolment claims that one method works on every version for laptops with an older security chip, and never on the newer chip. It is an unproven claim on a list that says it stopped being updated in 2025. But "an updated laptop is outside its range" was said of one tool only. Record the chip type before paying.
- **"One unique gain" undersells it.** Developer mode is also closed ([device settings](https://support.google.com/chrome/a/answer/1375678?hl=en)), and Google keeps a list of recent users and active times. That record would answer "was it reset, in guest, or just shut?" better than our silence can. The gain is a family of doors outside the child's account, not one door.
- **The live view question has a partial answer.** The [source](https://github.com/chromium/chromium/blob/main/remoting/host/chromeos/features.cc) has the 30-second automatic start switched on by default. The advice not to list the home Wi-Fi as managed is right.
- **The home guide's date** (10 December 2026) was not visible in the text I read. Treat it as unconfirmed.

## What was missed

1. **Who is allowed to enrol.** One [Google setting](https://support.google.com/chrome/a/answer/1360534?hl=en) lets everybody in the organisation enrol laptops. The page does not say which choice is the default. With a 50-laptop trial open, a child's account might enrol a friend's or a spare laptop. Set a child's group to "only re-enrol existing devices" before starting.
2. **A stray enrolment during the trial could cost money.** The bill depends on how many laptops were enrolled ([trial](https://support.google.com/chrome/a/answer/7679452?hl=en)). DOCUMENTED. This makes item 1 worth doing.
3. **Free steps come first.** Have a parent hold the child's password and own the laptop, turn guest off and limit sign-in. The red team notes that a child who resets then needs that password to get their own account back (`redteam/3.md`). It does not stop guest mode after a reset.
4. **Rejoining needs the internet.** The laptop asks Google during set-up whether it belongs to someone ([Chromium notes](https://chromium.googlesource.com/chromium/src/+/main/docs/enterprise/enrollment.md)). DOCUMENTED. What a wiped enrolled laptop allows with no network should be tested, not assumed.

## Exact changes for `research.md`

Replace four rows of "When it is worth it":

| What happens | Do this |
|---|---|
| Leftajar asks to be joined again and nobody knows why | Ask the child first. Check for a repair, a removed account or a full disk. If it was a reset, a parent resets it again and signs in **first**, then joins it |
| It happens a second time, or guest or a strange account was used | Enrol that laptop only, £48 |
| A parent wants a bedtime that holds when our software is down | Do not buy for this. It also shuts Childline on that laptop |
| Replacing a laptop | Normal Chromebook by default. Consider a used Enterprise model if the seller confirms in writing that it was deprovisioned, updates have at least four years left, and the extra is under £48 for each of those years |

Why the second reset and not the first: the first may be a repair or curiosity, enrolling costs a parent an afternoon, and we cannot yet tell a reset from a removed account. This is judgement. A parent who prefers the first is not wrong.

In "Dead ends", delete the "Used Enterprise Chromebook" entry. In "If payment stops", replace the two bullets with item 5 above. In "What to test", change steps 5 and 7 to "a parent types a new code, then a picture arrives within two minutes".

**Build this before thinking about the licence** (already asked for by the red team): an unjoined copy tells home, and fun stays shut until it is joined. It is free, covers more cases, and makes any later purchase an informed one.

## Measure later, by a parent

| # | Test | Pass |
|---|---|---|
| 1 | Settings, About, on each laptop: model, version, update end date. Look up the chip type for that model | Written down. More than two years of updates left, or do not pay |
| 2 | Stage C of `test-strategy.md` on a spare laptop: reset it, then use guest. Look at the parent page after 10 minutes and after a day | Record the exact words. **Expected today: only an older "Last heard from"** |
| 3 | In Google Admin, open Devices, Chrome, Devices. Look for "Start trial". **Do not press it** | Button present or not, with a photo |
| 4 | Trial only: allow resets, reset with Wi-Fi off, and try guest and sign-in | No way in until it is online |
| 5 | Trial only: reset with Wi-Fi on, child signs in | Extension returns. Pictures start only after a new code |
| 6 | Trial, spare laptop, no payment details: turn forced rejoining **off** first, then let day 30 pass. Note the console status, `chrome://policy`, and whether Deprovision can still be pressed | Deprovision works |
| 7 | If a used Enterprise laptop is ever bought: enrol it with **no** licences on the account, inside the return period | It enrols and shows as "bundled" |

Test 6 differs from the research's "finish by day 25". Only do it on a laptop nobody needs.

## Not settled

- Laptop models, chips and update dates, which decide more than anything above.
- What a lapsed laptop does after a wipe.
- UK used prices for Enterprise models with the licence confirmed.
- I read exploit pages for their claims only and followed no instructions on them. All are the authors' word.
