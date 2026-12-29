# The first Chromebook, with the pretend child: 20 minutes

Written 22 December 2026. **Done once on a real Chromebook, on 29 December 2026, but not line by line.** Google let the account on, and Leftajar took pictures: the end of [INSTALL.md](../leftajar/INSTALL.md) says what was seen. Every other "you should see" comes from Google's pages, source code or our own code. Every time is a guess, and some screens may use other words. If a screen is not on this page, do not guess: use **Go back**, below.

**It answers two questions.** Will Google let our free account onto this laptop? Then, does Leftajar take pictures there?

- **Short of time? Do only the desk part, D1 to D9.** Google may need the night anyway. Do the laptop part in the daytime: Family Link's bedtime can lock the child's own account, and that looks like a failure.
- One parent, one laptop, one phone, all on the home Wi-Fi. Have the charger in. No real child uses the pretend account, but the laptop's usual person is needed for D13 and line 29.
- **Which laptop?** If a Family Link child's account owns one of them, use that one. It is the harder test. A pass on a parent's laptop says nothing about a child's. Lines 1 to 5 show how to tell.
- **It costs nothing.** If any page asks you to pay, stop.
- **The first time, part A and part B may need two sittings.** Past minute 12 at the end of part A, go to line 28 and do part B another day.
- **At 20 minutes, sign out, wherever you are.** Running out of time is not a failure. Carry on another day.
- Nothing here wipes a laptop, enrols it or removes an account.
- Photograph every new screen, but never a password or a code.

## Never press these, whatever the screen says

| Never | Because |
|---|---|
| **Powerwash**, **Reset** or **Enrol** (it may be spelt **Enroll**) | Reset and Powerwash erase the laptop. Enrolling hands it to an organisation |
| **Remove account**, during these 20 minutes. Google's help calls it **Remove this user** | It deletes that person's files from this laptop. The second press does it, with no password |
| **Enter**, while a box about a person is open | It can press **Remove account** for you. Use the touchpad only |
| The cross beside a name in **Manage other people** | The same, and it may not ask first |
| Anything that moves the laptop to **Beta** | Coming back erases it |

## The two ways out

| | Press | How it leaves the laptop |
|---|---|---|
| **Go back** | **Back** or **Cancel**. If neither works, hold the power button for about three seconds. If a menu shows, choose **Shut down**. If not, keep holding until the screen goes black. Then start it again | Up to line 10, nobody has been added. Exactly as it was |
| **Sign out** | The time, bottom right, then **Sign out**. If you cannot see it, press the power sign there first. Locking is not enough | Our pictures stop. The pretend child's name stays on the sign-in screen, which does no harm. Nobody else is changed |

Either is enough. You never need to remove anybody to be safe.

## The day before (not part of the 20 minutes)

**If a line fails, do not start.** Lines marked **(B)** matter only for part B. These lines are D1 to D15, so that they are not mixed up with lines 1 to 30 later.

### At the desk: about an hour (a guess)

**Read D1 to D5 before you touch anything.** They go with [INSTALL.md](../leftajar/INSTALL.md). Where the two differ, follow this page.

- **D1.** Sign in at `admin.google.com` with the account that runs it. Do INSTALL's numbered headings **1 to 4 only**. **Skip its "Before you start"**: that is for making a release. Stop before its heading 5.
  - **Before every save, read the unit's name.** The Leftajar row and its address go on `Trial`. Every other setting in heading 4 goes on `Leftajar`, which passes it down. Never save at the top: that reaches your own accounts. Only heading 1, about licences, is done there.
  - The button may say **Override** instead of **Save**. That is right.
  - No **Devices > Chrome** in the menu? Look for **Chrome browser**. If a setting has another name, use the search box on that page.
  - Look for the word **Verified** beside your domain, probably under **Account > Domains > Manage domains**. If it is not verified, stop: Google may send no settings.
- **D2.** When you make the pretend child, open **Manage user's password, organizational unit, and profile photo** *before* you press **Add new user** at the end. It is easy to miss, because Google marks it optional.
  - Choose the unit `Trial`.
  - Set a password yourself and write it down. If it offers to ask for a new password at the next sign-in, turn that off.
  - Write down the whole address, with the part after the @.
- **D3.** The family address is `https://leftajar.example.com`, wherever INSTALL asks for it.
- **D4.** Under **Update URL**, choose **Installation URL (see above)**. Leave **Minimum version required** at **No restriction**.
- **D5.** Open the pretend child's **Licenses**. You should see only Cloud Identity Free. If this account has ever had a paid licence, suspend it and make another pretend child. Taking the licence off is not enough: it can upset later tests.
- **D6.** Open a private window on your own computer, go to `accounts.google.com`, and sign in once as the pretend child. A welcome or terms page is normal: read it, and accept if you agree. You should reach an ordinary account page. If Google asks for a birthday, a face or an ID, close it and stop. If it cannot find the account, wait: a new one can take up to 24 hours.
  - **Does your domain make everyone use 2-Step Verification?** Turn it on for the pretend child now. A new account has only a few days' grace, or less, and then the laptop says "Your sign-in settings don't meet your organisation's 2-Step Verification policy". If that has happened, make backup codes under **Security** on the child's page in the console, sign in with one, and turn 2-step on.
- **D7. (B)** Share a Google Doc of yours with the pretend child. Put one comment in it. Nothing private: it will be pictured.
- **D8. (B)** On your phone, on the home Wi-Fi, open `https://leftajar.example.com` and sign in. Use the name and passphrase you put in the household file. Scroll to **Laptops** near the bottom. You should see **Join a laptop** under a made-up name, such as Trial One.
- **D9. (B)** On the same Wi-Fi, open `https://leftajar.example.com/update/trial/update.xml`. It looks like computer code. You should see a version, and the same extension ID as in the table at the top of INSTALL. It starts `pepipnk` until you make a key of your own. If the two differ, the key was changed and the console was not: INSTALL, "Before you start", 2.

**If D9 says "Not found", no version has been released yet.** You can still do part A: it needs none of our software. Skip the lines marked (B). **Do not make a release just for this.** INSTALL, "Before you start", says how, and which signing key to use.

### At the laptop: half an hour, more if it needs an update (a guess)

First do **lines 1 to 5 of part A** below, as a look. They change nothing, and tell you whose laptop it is. Then sign in as its usual person:

- **D10.** Press the time, bottom right, then **Settings**, **About ChromeOS**. Write down the version. Press **Check for updates**, and restart if asked. No such button may mean it is up to date. Leftajar needs version 140 or newer.
- **D11.** Settings, **System preferences**, **Storage management**. You need at least 5 GB free. A nearly full laptop can delete the files of people who are signed out.
- **D12.** Copy everybody's Downloads somewhere else, each to their own account or a stick. Each person must sign in for this. Open one copied file to check.
- **D13.** If the laptop is a child's Family Link laptop, have that child sign in on the home Wi-Fi for five minutes, then sign out. The laptop needs this to check your parent code.
- **D14.** Only if your own account owns it: Settings, **Privacy and security**, **Manage other people**. If **Limit who can sign in** is on, press **Add user** and add the pretend child's whole address. Leave everybody else on the list: the cross deletes their files.
- **D15.** Tell the children what you are trying, and that it is a pretend child.

## The 20 minutes

### Part A. Look first (minutes 0 to 3)

**Touchpad only until line 5 is done.** Do not press Enter.

| | Do | You should see | Stop if |
|---|---|---|---|
| 1 | Shut the laptop down fully: the time, the power sign, **Shut down**. Start it. Do not sign in | The usual names, and Wi-Fi on | It says **Welcome to your Chromebook**, or offers a reset. Turn it off. Press nothing else, and get help |
| 2 | Read the bottom of the screen | No "managed by" line | It says a school or company manages this Chromebook. **Go back.** Leave this laptop alone |
| 3 | Look for **Browse as Guest** at the bottom. Do not press it | It may or may not be there. Write down yes or no | See line 5 |
| 4 | Press a person, so that they are the big one in the middle. Press the small arrow by their name. Read the box, **but do not press Remove account in it**. Press the arrow again to close it. Do this for each person | One name has **(owner)** after it. Each box also shows the address, and says so if an organisation "manages this user" | Nobody says **(owner)**. **Go back** |
| 5 | Decide whose laptop it is, by the **(owner)** line | **A child you see in your Family Link app**, with no guest button. **Or you**, or the other parent, where guest may show | A Family Link child owns it **and** guest shows. Or the owner is a school or work account, or a child's account that is not in Family Link. **Go back** |

### Part A. Add the pretend child (minutes 3 to 8)

If lines 7 to 9 come in another order, that is fine.

| | Do | You should see | Stop if |
|---|---|---|---|
| 6 | Child's laptop only: on your phone open Family Link. Top left, choose that child's picture, then **Parent access code** | Six digits. They change, so leave them showing | No code there. Look at `g.co/YourFamily`. Still none: **Go back** |
| 7 | Press **Add Person**, at the bottom | A child's laptop says **Enter parent code**. Yours goes on to line 9 | A child's laptop asks for no code. **Go back.** The guard is not working |
| 8 | Type the six digits at once, out of any child's sight. A password will not work | It goes on. If it is refused, close the box, press **Add Person** again and type the code showing now | The second try is refused too. **Go back.** Check the laptop's clock, and do D13 again |
| 9 | At **Choose your setup**, choose **For work** (or **For work or school**), then **Next**. Not **For a child** | Google's sign-in page. If it goes straight there with no choice, carry on | It asks to **enrol** the laptop. **Go back** |
| 10 | Type the pretend child's **whole** address, with the part after the @, then the password | It lets you in | A wrong password, or "couldn't find" the account, is probably a slip: type it again. **Google refuses the account** in any other words: photograph them. Go back to the names and try once more, with a new parent code if asked, choosing **For personal use**. Refused again: **Go back**. This is the answer that sinks the plan, so nothing more should be built until we have thought again |
| 11 | Answer any other screens. Choose **Skip**, **No thanks** or **Not now** wherever you can: PIN, fingerprint, phone, Gemini, apps. A page headed **Control your data** may not let you skip: turn off what you do not want, and accept if you agree | Perhaps a message that the account is managed. Then an ordinary desktop | It asks for a birthday, a face, an ID or a payment, or offers to enrol or reset. Give nothing. Turn it off with the power button. The pretend child's name may stay on the list, which does no harm |

- **If Google wants to check it is you,** do it with your own phone. That is not a refusal. Nor is it if Google asks for *your* password, as the parent. Write it down either way.
- **If it drops straight back to the names,** check the Wi-Fi and sign in once more. If it happens twice, stop there. Do not reset anything.

### Part A. Did our settings arrive? (minutes 8 to 11)

| | Do | You should see | Stop if |
|---|---|---|---|
| 12 | **(B)** Wait up to two minutes. Touch nothing. No release yet? Skip this | A page called "Set up Leftajar" opens by itself | If not, go on to line 13 |
| 13 | Open Chrome. In the address bar type `chrome://policy` and press Enter. Press **Reload policies** | "Policies reloaded", and a list of settings | It says "No policies set": go to line 14 |
| 14 | Type `Incognito` in **Filter policies by name**. Find `IncognitoModeAvailability` | `1`, and **OK** under Status | Not there: wait a minute and reload once more. None of our settings by minute 11: **Sign out.** At the desk, check that the pretend child is in `Trial`, that the settings were saved on `Leftajar` and `Trial` says **Inherited**, and that the domain is verified. Google can take 24 hours, so try again tomorrow |
| 15 | Clear the filter. Find `ExtensionSettings` and press **Show more**. It should arrive even with no release | The extension ID from the table at the top of INSTALL (`pepipnk` until you make a key of your own), `override_update_url` `true`, and `toolbar_pin` `force_pinned`. The ID and address may be in `ExtensionInstallForcelist` instead | `override_update_url` is `false` or missing. **Sign out.** It would never update. Mend it at the desk |
| 16 | **(B)** Find `serverUrl`, in the Leftajar part further down | Exactly `https://leftajar.example.com` | It is anything else. **Sign out**, and mend it at the desk |
| 17 | **(B)** Open `chrome://extensions` | Leftajar is on. Its switch will not move. There is no Remove button | It is missing or off. Photograph any reason shown. **Sign out** |
| 18 | Press Ctrl, Shift and N together | No private window (a dark one, marked Incognito) | One opens. Close it, and sign out and in once. If it still opens, **Sign out** |

**No release yet? Part A is done. Go to line 28.**

**Coming back another day for part B?** Do D7 to D9 first. Then press the pretend child on the sign-in screen and type their password. No parent code is needed. Do lines 12 to 17, then start at line 19. Count the minutes from 8.

### Part B. Join the laptop (minutes 11 to 14)

| | Do | You should see | Stop if |
|---|---|---|---|
| 19 | Go to the "Set up Leftajar" page, or press the Leftajar sign at the top right of Chrome | No "Server address" box | The box is there. Reload the page once. Still there: **Sign out**. That fault is ours |
| 20 | Read the page aloud, as you would to a child | It says what is pictured, and who sees it | |
| 21 | On your phone, press **Join a laptop** under the made-up child | "Join a laptop for", the made-up name, a code, and the time it stops working | It is under a **real** child's name. Press **Done** and choose again |
| 22 | On the laptop, fill in **A name for this laptop**. Do not use a child's name | | |
| 23 | Fill in **Code from the parent page**. Press **We have read this. Join and start pictures** | "This laptop has joined. It belongs to", then the made-up name | Any other name. **Sign out.** The code fails: press **Done** on the phone, then **Join a laptop** for a new one. That fails too: **Sign out** |

### Part B. See a picture (minutes 14 to 18)

| | Do | You should see | Stop if |
|---|---|---|---|
| 24 | At `docs.google.com`, open the shared Doc. Press Ctrl and N for a second window, open any ordinary page, and drag it beside the first. Scroll now and then for two minutes | No question, and no "sharing your screen" box | Chrome asks to share or record. **Do not accept. Sign out** |
| 25 | On your phone, press **Done**, then press the picture under the made-up child's name, at the top | Both windows, with the Doc's words and its comment readable | The laptop's sign says "Leftajar has a problem", the phone says "Pictures are having trouble", or it still says "No pictures yet today" after four minutes. Photograph it. **Sign out** |
| 26 | On the laptop, press the Leftajar sign | The same picture | |
| 27 | **Only if it is before minute 16.** You will probably be too late. That is fine: do it another day. Open `childline.org.uk`, front page only, in one full-size window. Do not start a chat. Wait two minutes, then look at your phone | "Not pictured", with no name or address. The sign says "No pictures of this page". This is a quick look. | **The page, its name or its address is on your phone. Sign out.** No child may use Leftajar until this is mended |

"Not in use" at line 25 only means the page was still for two minutes. Scroll, and look again.

### Leave it as you found it (the last 2 minutes)

| | Do | You should see | If not |
|---|---|---|---|
| 28 | **Sign out**, as above | All the usual names, and the pretend child's | A usual name is missing: the laptop was probably too full. Add them again. Their Drive is safe, and their Downloads are in your copy |
| 29 | Have the laptop's usual person sign in | Their files, as before. If Family Link says it is bedtime or time is up, that is not a fault: look again later | Stop using the laptop for this. Write down what is missing |
| 30 | If it is a child's laptop, open Family Link on your phone | Their limits, as before. Write down any new alert | Put them back there. Do not go on with other tests |

Write down the laptop, its ChromeOS version, how far you got, and the minutes.

## What the result means

| You got to | It means |
|---|---|
| Line 5 or before | This laptop is not suitable as it is. Try the other one. Do not wipe this one to change its owner |
| Line 10, refused | Stop and think again |
| Line 14, nothing by the next day | First check the unit, the save and the domain again, then try once more. All right, and still nothing: Google does not send our settings here, and the plan fails on this laptop |
| Line 18 | **The biggest doubt is gone for this laptop.** If a parent owns it, the doubt is still there for a child's laptop |
| Line 30, with part B | 0.1 works here once. It does not mean it works for days |

**A pass does not mean a real child can move.** 0.1 has no limits, and Family Link does not follow the new account. Children stay on Family Link until a version with limits is proven.

## Taking the pretend child off again

**You do not need to, and the next tests need them there.** Do this only when you have finished, on another day, without hurrying. Pictures not yet sent are lost.

1. Sign the pretend child out.
2. In the Admin console, choose `Trial`, then the Leftajar row. Set **Installation policy** to **Block, uninstall from Chrome**, and save.
3. At the sign-in screen, press **the pretend child**, then the small arrow by their name. Touchpad only.
4. Read the name and the address. If it is not the pretend child, or it says **(owner)**, press the arrow again and stop.
5. Press **Remove account** (Google's help says **Remove this user**). The first press only shows a warning.
6. Read the name again. To back out, press the arrow. To go on, press **Remove account** again. There is no undo.
7. In the Admin console, suspend the pretend account. That can be undone.

Everybody else, and every account at Google, stays as it was.

## Next, on other days, in this order

| | What | Time |
|---|---|---|
| 1 | Lock the old account in Family Link. Does the pretend child still open? | 15 min |
| 2 | Restart twice. Is Leftajar still on each time? | 5 min |
| 3 | Can the pretend child make a Google Doc and keep it? Again on days 7 and 15 | 10 min each |
| 4 | Shut the lid, and wake it | 15 min |
| 5 | Line 27, if you missed it. **Before any real child** | 5 min |
| 6 | Publish a second version, and see it arrive | 15 min, or overnight |
| 7 | Turn extension sync off. Do pictures go on? | 15 min |
| 8 | Before the next Chrome update: photograph every row of `chrome://policy` | 5 min |
| 9 | Remove the pretend child and add them back | 10 min |
| 10 | Any other laptop: lines 1 to 18, then 28 to 30 | 15 min |
| 11 | From version 0.2: a test lesson and its call side by side on a split screen. Read both addresses off the screen, list both as Homework, then see that ten minutes use no fun time | 20 min |

## Where the screen names come from

### Screen names, checked again on 22 December 2026

All DOCUMENTED, none seen on a laptop. The ChromeOS words are from version 158.0.8127.138, the stable one. Google's help pages show no date.

| Words | Source |
|---|---|
| **Remove account**, pressed twice. Google's help still says **Remove this user** | [Words](https://github.com/chromium/chromium/blob/158.0.8127.138/ash/ash_strings.grd), [the box](https://github.com/chromium/chromium/blob/158.0.8127.138/ash/login/ui/login_remove_account_dialog.cc), [help](https://support.google.com/chromebook/answer/1059260?hl=en-GB) |
| Enter can press it: opened from the keyboard, the box puts you on that button | [Source](https://github.com/chromium/chromium/blob/158.0.8127.138/ash/login/ui/login_auth_user_view.cc) |
| **Enter parent code**, **(owner)** | [Words](https://github.com/chromium/chromium/blob/158.0.8127.138/ash/ash_strings.grd) |
| **Add Person**, **Browse as Guest**, "manages this user" | [Words](https://github.com/chromium/chromium/blob/158.0.8127.138/chromeos/chromeos_strings.grd) |
| **Choose your setup**, **For work**, **Control your data**. Google's help says **For work or school** | [Words](https://github.com/chromium/chromium/blob/158.0.8127.138/ash/login/resources/ash_login_strings.grd), [help](https://support.google.com/chromebook/answer/1059242?hl=en-GB) |
| **Sign out**, **Shut down**, three seconds on the power button | [Help](https://support.google.com/chromebook/answer/3420029?hl=en-GB) |
| **Limit who can sign in**, **Manage other people**, **Add user**, **Storage management** | [Words](https://github.com/chromium/chromium/blob/158.0.8127.138/chrome/app/os_settings_strings.grdp) |
| **About ChromeOS**, **Check for updates** | [Help](https://support.google.com/chromebook/answer/177889?hl=en-GB) |
| **Reload policies**, **Filter policies by name**, **Show more** | [Words](https://github.com/chromium/chromium/blob/158.0.8127.138/components/policy_strings.grdp) |
| **Parent access code**, top left in Family Link | [Help](https://support.google.com/families/answer/7307262?hl=en-GB) |
| The new user's unit and password, behind one optional line. Up to 24 hours to be ready | [Google, 17 December 2026](https://knowledge.workspace.google.com/admin/users/add-an-account-for-a-new-user) |

**GUESS:** where the domain's **Verified** word is, whether a new password is asked for at first sign-in, and which screens come at line 11.
