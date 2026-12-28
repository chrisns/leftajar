# Challenge: parent sign-in

Checks `research.md` in this folder. 22 December 2026. Reading only: nothing was run on a phone, built or changed.

**PROVEN** = read in our code or files. **DOCUMENTED** = the maker says so, or it is in their source code. **REPORTED** = press or users. **GUESS** = my inference. Links are at the end.

## 1. Verdict

**"No passkeys for 0.1" holds.** The page is home-only and only parents use it. I tried to break that and could not.

**The advice around it has two serious faults.**

1. **Stolen Device Protection does not close the hole in 0.1.** The research says a child who knows the iPhone's PIN is "stopped". They are not. The phone is still signed in to Leftajar for up to 30 days, so nothing asks for a saved passphrase.
2. **The 15-minute lock may do almost nothing on Android.** "The saved passphrase and a face will do" assumes the phone asks for a face before filling it in. In Chrome for Android's source code, that check is off by default. A passkey always asks for something, and our server can insist on it.

So the real choice for 0.2 is not "lock now, passkeys perhaps later". It is: **on a phone that fills passwords in without asking, build the lock with a passkey, or do not count on it.**

### What to do instead

| When | Do |
|---|---|
| Now, two minutes a phone | Test 1 below. The design of the lock depends on the answer |
| Now | Change any phone PIN a child knows, and remove any child's face or finger. **This works on both kinds of phone today** |
| Now, Android | Turn off Extend Unlock for home, if it is on |
| Now, iPhone | *Then* set Stolen Device Protection to Always. It gives Leftajar little until the lock exists |
| 0.1 | No code. Write in the known gaps: "whoever can open a parent's phone can see every child's pictures" |
| Before phones can change limits | The lock, with the changes in section 4. Passkey unlock for any phone that fails test 1 |

## 2. Claims that did not hold

### 2.1 "Knows the phone's PIN: iPhone set to Always: stopped"

**Wrong for 0.1.** PROVEN from `sign-in.ts`: the cookie lasts 30 days, and `identifyParent` checks only that it is known, in date and tied to the present passphrase. The child unlocks the phone with the PIN and opens the page.

Apple's list covers *using saved passwords and passkeys* [1]. It does not mention a website that is already signed in. The setting starts to matter only when the page locks itself, or if the parent signs out after each use. The headline calls it a "free iPhone fix". It is half of one, and the other half is not built.

### 2.2 The same setting has limits the research leaves out

- **It is for iPhone.** Apple asks for an iPhone with iOS 17.3 or later [1][2]. A recent guide says it does not work on iPad (REPORTED [3]). If saved passwords are shared with a family iPad or a Mac, the passphrase is there too, without this protection. The table mentions tablets, but section 1 does not limit the claim.
- **It costs more than "if the reader breaks".** With Always on, changing the PIN, adding or removing a face, and signing out of the Apple account each need a face, **an hour's wait**, then a face again, even at home. DOCUMENTED [1][2].
- **So the order matters.** Change the PIN and remove extra faces first. The research gives no order.

### 2.3 "The saved passphrase and a face will do"

| Phone | What is known |
|---|---|
| Android, Chrome | Chromium has a switch for asking for a finger or face before filling in a password on Android. It is **off by default** in today's source [4][5]. DOCUMENTED. The press has reported tests since 2024, and I found nothing saying it has shipped [6]. Google's help says only that you "may need" a fingerprint or passcode [7] |
| iPhone, Safari | "Password AutoFill" is a switch under Face ID [8]. One user answer says that with it off, Safari fills passwords in without asking. REPORTED, and another user disagrees. Always may override it. GUESS |
| Another password manager | Depends on its own settings. Not checked |

If a phone fills it in without asking, the lock adds a tap or two, for the child as well as the parent.

**A passkey is different here.** If we ask for `userVerification: 'required'`, the phone must check somebody, and the signed answer says so [9]. A filled-in passphrase carries no such proof. This is the strongest argument *for* passkeys, and the research does not make it. The limit stays: a known PIN normally still passes.

### 2.4 "Android has no match that I could find"

There are two partial ones.

- **Private space.** Android can hold a second copy of an app behind **a different PIN**, and lock it each time the phone locks. DOCUMENTED [10]. If Chrome were signed in to Leftajar only there, a child who knows the phone's PIN would be stopped. GUESS: Google's page does not mention Chrome. **Traps:** locked apps show no notices, which hurts once children can ask for time. They also bypass the phone's VPN, so a private link from outside the house may not work. A forgotten PIN cannot be recovered.
- **Identity Check without home on the list.** The parent chooses the trusted places and can delete them [11]. If home is not one, the check should be strict at home. GUESS: set-up asks for places, and Google does not say what happens with none. Naming only a workplace might do. It would *still* not cover passwords filled in by Chrome [12]. It does list saved **passkeys**, so on Android a passkey can be better protected than a passphrase.

**And one setting to turn off.** Extend Unlock can use the same list of places to keep an Android phone *unlocked for longer* at home [11]. That is where the child is. DOCUMENTED. The research does not mention it.

Android's own app lock is not an answer. It is expected early in 2027, and accepts the phone's PIN. REPORTED [13].

**Do not fight Android over this.** A new PIN is free and takes a minute. Private space is for a parent who cannot keep the PIN secret.

### 2.5 Step A rests on two patches that have been dropped

The research says to add `sign-out-everyone` and "wrong tries written down" from `redteam/8.md`. The judge there **struck out both**, in a version saved after the research. PROVEN. Setting a new passphrase and restarting already signs that parent out everywhere. So step A has **no code**.

Use the recipe in `redteam/8.md`, item E, not section 7's list. It is stricter in two places: **wait ten minutes**, so that any joining code the child made has died, and remove any laptop you cannot point to.

### 2.6 "The policy page does not say they are exempt"

True of the extension and updates. But the risk is smaller than it sounds.

- The policy text says it stops pages from *loading*. It does not stop a page's own background requests [14].
- The part of Chromium I read that applies the list is a check on *navigation* [15].
- Our worker's calls and Chrome's update checks are not navigation, so they should pass. GUESS. I did not trace every place the list is used.

So blocking the parent page on the children's laptops is more promising than stated. It also stops a parent signing in there by habit. Keep the research's test 11 before using it. Android apps on the laptop may ignore the list [14].

## 3. What held up

| Claim | Result |
|---|---|
| Always refuses the PIN for saved passwords and passkeys, even at home | Yes [1][2] |
| Google names home as an example of a trusted place | Yes [12] |
| WebAuthn Level 3 finished on 25 August 2026 | Yes |
| 19 services in the first Cornell study, 31 people in the second | Yes, from the abstract and a news report. I could not read the papers either |
| NCSC treats household members as a separate threat, and a weak PIN as a risk to passkeys | Yes. It also says passkeys are at least as good as older two-step sign-in overall [16] |
| Chrome's leading dot, Firefox 152, library version and ten dependencies, £30 key | Yes |
| A Home Screen icon starts with Safari's sign-in | Yes, since iOS 17.2. `parent-phone-app/research.md` says to expect a second sign-in. **This one is right** |
| Ten wrong tries, 30 days, the page asks every minute | Yes, in the code |
| No email recovery, text codes, login server or security keys | Agreed |

Not checked: the 2016 thumb story, the Ofcom percentages, the passkey relay, and the signature timing.

## 4. Step B needs changing

1. **It breaks an agreed target.** `parent-ux.md` wants "Give 15" in under 5 seconds and 2 taps, with no fresh check. `security-privacy.md` also leaves it out. The research locks it because "extra time is just what a child would want". That is fair. But a lock parents hate gets taken out.
   **Instead:** let a locked page give **up to 15 minutes, once per child per day**. Show both parents who gave it. Lock everything else. The server must enforce this: today `give` accepts up to 240 minutes (`routes.ts`).
2. **It throws parents out in the middle of something.** Fifteen minutes from the last check will land while they are reading a day or writing to a child. **Instead:** a call made by a tap renews it. The every-minute refresh does not. Stop at one hour whatever happens. Keep half-written words.
3. **It could hide a call for help.** 0.2 lets a child raise a flag (`raiseFlag`). The research says the locked page shows one button. It must also say "Something needs a parent. Unlock to see it", with no name or detail.
4. **It quietly delays an earlier rule.** `screens-custody.md` wants a check before *pictures* after 15 minutes. That means 0.1, not 0.2. I agree with waiting: a child already sees their own pictures, so the leak is mostly one child looking at another's. But write it down as accepted.
5. **The size is too low.** "About 80 lines" leaves out the limit in 1, the renewal in 2, and passkeys where test 1 fails. GUESS: about 150 lines without passkeys. With them, add most of the research's own 400.

## 5. Two research files disagree

| | This research | `parent-phone-app/research.md` |
|---|---|---|
| Tie a passkey to | The exact address | The shorter domain |
| Why | Other home programs cannot ask for it | It survives a change of address |

**Use the exact address.** A change of address also loses the icon, the sign-in and the notices, so making a passkey again adds a minute. But this research is too sure that the name "need not change". A tunnel would probably need another name. **Settle the name before anyone makes a passkey.**

## 6. Tests to put first

On each parent's own phone, with a made-up passphrase and a throwaway server.

| | Do | What it decides |
|---|---|---|
| 1 | Save the passphrase, sign out, unlock the phone, tap to fill it in. **Does it ask for anything?** Then fail the face or finger and try the PIN. On iPhone, repeat with "Password AutoFill" off, and with Always on | Asks for nothing: a passphrase lock is no use on that phone |
| 2 | iPhone set to Always, still signed in. Lock the phone, open it with the **PIN only**, open Leftajar | I expect the pictures to show. That confirms 2.1 |
| 3 | Android, only if a PIN cannot be kept secret: Chrome in private space with its own PIN. Sign in, lock the phone, unlock with the phone's PIN | Pass: Leftajar cannot be opened. Write down what happens to notices |
| 4 | With step B: each parent uses it for a week. Count the unlocks | More than about five a day each: lengthen it. My figure, not a standard |

## 7. Questions for a parent

1. **Which phone does each parent use: iPhone or Android?** Still the first question.
2. **Does a child know a PIN, or have a face or finger on a phone?** If yes, fix that first. No code will.
3. **May a locked page still give 15 minutes, once a day?** *Recommended: yes.*

## Links

Opened 22 December 2026 unless marked. "No date" means the page shows none.

1. Apple, Stolen Device Protection, 1 December 2026: https://support.apple.com/en-gb/120340
2. Apple, Personal Safety guide, March 2026: https://support.apple.com/en-gb/guide/personal-safety/ips93055ab1a/web
3. Intego, search summary, about October 2026: https://www.intego.com/mac-security-blog/how-to-enable-stolen-device-protection-for-iphone/
4. Chromium source, main branch, `kBiometricTouchToFill`, no date: https://chromium.googlesource.com/chromium/src/+/main/components/password_manager/core/browser/features/password_features.cc . Google may be able to turn such a switch on remotely, hence test 1
5. The same, saying it is for Android: https://chromium.googlesource.com/chromium/src/+/main/components/password_manager/core/browser/features/password_features.h
6. Search summary, 2025: https://www.androidauthority.com/google-chrome-password-autofill-biometrics-3582675/
7. Google, saved passwords in Chrome for Android, no date: https://support.google.com/chrome/answer/95606?hl=en&co=GENIE.Platform%3DAndroid
8. Apple, Face ID, 28 October 2026: https://support.apple.com/en-gb/108411 . User answer, search summary only: https://discussions.apple.com/thread/254361318
9. web.dev, user verification, no date: https://web.dev/articles/webauthn-user-verification
10. Google, private space, no date: https://support.google.com/android/answer/15341885
11. Google, trusted places, no date: https://support.google.com/android/answer/15706581
12. Google, Identity Check, no date: https://support.google.com/android/answer/15146908
13. Droid Life, 18 November 2026: https://www.droid-life.com/2026/11/18/app-lock-is-back-on-android-17-heres-how-i-got-it/ . 9to5Google, 14 August 2026: https://9to5google.com/2026/08/14/android-17-qpr2-app-lock/
14. Chromium, URLBlocklist text, no date: https://chromium.googlesource.com/chromium/src/+/main/components/policy/resources/templates/policy_definitions/Miscellaneous/URLBlocklist.yaml
15. Chromium source, no date: https://chromium.googlesource.com/chromium/src/+/main/components/policy/content/policy_blocklist_navigation_throttle.h
16. NCSC, 23 April 2026: https://www.ncsc.gov.uk/paper/traditional-user-and-fido2-credentials-personal-use

Our files: `research.md`, `parent-phone-app/research.md`, `topics/parent-ux.md`, `topics/security-privacy.md`, `topics/screens-custody.md`, `swarm/redteam/8.md`; 0.1 `server/src/sign-in.ts`; in the 0.2 trial copy, `contract/src/routes.ts`.
