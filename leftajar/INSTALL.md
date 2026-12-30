# Putting Leftajar on a Chromebook

For the parent who runs the Google Admin console. Do the steps in order, and stop at any "you should see" that you do not see.

**The first time, begin with `../docs/FIRST-CHROMEBOOK.md`.** It takes 20 minutes with the pretend child and answers the biggest doubt: will Google let our account onto the laptop at all? It sends you here for steps 1 to 4. Where the two differ, follow that page, except on one thing: the settings around the extension now go on the unit `Leftajar`, not `Trial` (step 4).

| Job | How often | Allow |
|---|---|---|
| The desk: "Before you start" and steps 1 to 4 | Once | An evening |
| The first laptop, with a pretend child: steps 5 to 9 | Once | The next day, two hours in the daytime, mostly waiting |
| **A child's laptop: the card further down** | Each child, on each laptop | **Aim for ten minutes, allow twenty.** Nobody has timed it |

| Something has happened | Go to |
|---|---|
| Pictures have stopped, or a laptop is silent | "A laptop has gone quiet" |
| A new version is bad | "A bad version" |
| Leftajar or an account has vanished | "If Google shuts an account, or Leftajar vanishes from a laptop" |
| A laptop is lost or stolen | "If a laptop is stolen" |
| Somebody may know a passphrase, or has your phone | "If a passphrase may be known, or a parent's phone is lost" |
| Something has no button on any page, such as deleting a picture early | "Jobs with no page yet" |
| You want it all to stop | "Backing out" |

- **Nothing here wipes a laptop or deletes an account.** During the trial any accounts the children already have stay exactly as they are.
- **Start with a pretend child.** Family Link does not follow a managed account, and Leftajar's own limits do nothing until a parent saves some. Versions before 0.2 have none at all. Until then a real child would have fewer limits than today.
- **Unproven** marks what nobody has yet seen on a real Chromebook. The full list is at the end.
- **After step 4 is the best place to stop.** Google says a new account or a changed policy can take up to 24 hours, so let the night do the waiting.

Menu names were checked against Google's own help pages on 22 December 2026. Step 4 was followed in the real console on 29 December 2026, with everything on `Leftajar` and no unit inside it. If there is no **Devices > Chrome**, look for **Chrome browser** in the main menu: some accounts have it there. The names in `code` are Google's fixed policy names: if a menu has moved, search the settings page and trust `chrome://policy` on the laptop.

| | |
|---|---|
| Extension ID | `pepipnkffpjpldfipghmhfbdanhlomlk`, until you make a key of your own in "Before you start", 2 |
| Trial update address | `https://leftajar.example.com/update/trial/update.xml` |
| First child's | `https://leftajar.example.com/update/child-1/update.xml` |
| Any other child's | The same, with their own folder in place of `child-1`, such as `child-2` |
| Family address | `https://leftajar.example.com`, the same name. That is your Home Assistant |
| The parents' page | `https://leftajar.example.com/leftajar` |

**`leftajar.example.com` stands for your own address** all through this page. The real one is in `release/settings.local.json`. Type that instead, everywhere.

## What it costs

About 50p a year in electricity, if Home Assistant is on anyway. Reading words from pictures and a tunnel, if they are added, make it about £1.40. The accounts, and the certificate for use at home, are free. Only these would cost real money:

- **A paid Google licence for a child:** about £85 a year each with VAT on the cheapest plan, or £170 on the next one up. Steps 1 and 3 guard against one by accident. Step 3 also tests whether you need one.
- **Enrolling the laptops:** Google's list price is £40 a year each. **This guide does not do it.** It would also mean wiping them, but the price is for the licences: wiping costs nothing.
- **A tunnel on a name two levels below your domain:** about £113 a year for a certificate. A name one level below is free. This guide sets up no tunnel.
- **A server kept on only for this,** if you have no Home Assistant yet: about £31 a year for each 10 watts it draws.

Prices are from December 2026. The electricity is an estimate: nobody has measured it.

## Before you start

1. **You need Home Assistant, on an https address.** Leftajar's server runs inside it, and needs no other. Any kind will do, a plain container included. It was tested with 2026.12.4. One address is used for everything: `https://leftajar.example.com` stands for your Home Assistant's own, with its port if it has one.
   - Laptops refuse plain http, and must trust the certificate. A real name with a real certificate needs nothing more.
   - **The pictures need a disk of their own,** outside the folders that Home Assistant backs up. `home-assistant/README.md` says how.
   - **Give each parent a Home Assistant login, and each child one of their own if they need one.** Never let a child be an administrator there.
   - `baseAddress` in `release/settings.json` must be that address. After the first release the release tool refuses a different one, unless you change it in `release/history.json` as well. Never delete that file. If the address ever changes, change it in Google's policy too, and in Home Assistant under **Settings > Devices & services > Leftajar**, **Reconfigure**.
2. **Make the signing key, locked, and back it up.** Whoever has it can put code on the laptops. A key with no passphrase could be copied by any program on the computer, and `npm run release` refuses it. A person does this, and before any laptop has joined:
   - Close every other program working on this project. In `leftajar/`, run `npm ci`.
   - In `release/settings.json`, set `extensionId` to `""` and `signingKey` to a new file, such as `~/.config/leftajar/signing-2.pem`.
   - Have a password manager make a passphrase of 20 characters or more. In `release/`, run `npm run create-key` and give it twice. Nothing shows as you type.
   - Put the extension ID it prints in `release/settings.json`, in the table above and in step 4.
   - **If you have already done step 4, Google's console still has the old ID, and will install nothing.** Do "The extension" in step 4 again with the new one, on every unit that has a Leftajar row, with all its settings. Then remove the old row.
   - Put the key file and its passphrase in the password manager, and a copy of both offline. If either is lost, Leftajar must start again as a different extension: every laptop joins again, and pictures not yet sent are lost. Put the other files in `~/.config/leftajar` there too, but not the first key: without `picture.key`, no kept picture can be opened. If you started afresh in Home Assistant there is no such file: the key is in its own storage, and in its backups.
3. **List the names that must never be published.** Make `~/.config/leftajar/never-ship.txt`, one on each line: the children, the parents and any nicknames. A release refuses to run without the file. It knows our address already. If Home Assistant answers at a second address as well, add that too, without `https://`.
4. **Make the first release.** In `leftajar/`:
   ```sh
   cd release
   npm run release
   ```
   Allow about ten minutes, and leave the computer alone and unlocked. It runs every test, many of them in a real browser, and goes on only after `Everything passed`. `NOT READY` means that something failed. Then it asks two things, so stay near. It lists what changed since the last release, and signs only if you type `yes`: the first time there is nothing to compare. Then it asks for the passphrase. You should see `Version 0.1.0 is ready for: trial`. `REFUSED` says why, and has changed nothing. `NOT FINISHED` means the release exists but could not be written for the server: put right what it says, then run `npm run restage`.
5. **Put Leftajar in Home Assistant.** At home, open `https://leftajar.example.com/leftajar`. If it asks for a name and a passphrase, both servers are already running: **do not put them up again, and never make a new picture key**: go on to the release. If not:
   - In `leftajar/`, run `npm run build -w @leftajar/home-assistant`. Copy `home-assistant/dist/leftajar` into `custom_components`, in Home Assistant's configuration folder, and restart Home Assistant.
   - **Settings > Devices & services > Add integration > Leftajar**, then **Start afresh**. Give the address above, the folder on the pictures' own disk, one made-up child, and `trial` as the folder of releases.
   - Then each parent: a name, a passphrase and their Home Assistant login.
   - `home-assistant/README.md` has more, such as bringing over a server that ran somewhere else.

   **Now copy the release over:** what is inside `release/staged` goes in `releases`, in the pictures' folder. For a container called `homeassistant`, with its pictures at `/leftajar`:
   ```sh
   docker cp release/staged/. homeassistant:/leftajar/releases/
   ```
   Nothing needs a restart. A damaged or half-copied release is refused, laptops keep the version they have, and Home Assistant's log says so. Copy it again.
   - **Give each parent their own name and passphrase,** so the record says who looked. Have a password manager make up the passphrase, at least four random words. It is the lock on the parents' page. The Home Assistant login you name for that parent opens the pictures too, so guard it just as well.
6. **Check from your phone, on the home Wi-Fi.** Open the trial update address. You should see a few lines holding the extension ID and `version='0.1.0'`, or a file that holds them. A sign-in page or an error means Chrome will fail too. Then open `https://leftajar.example.com/leftajar` and sign in with the name and passphrase you gave. Try both on mobile data as well. If they open there, so does the rest of your Home Assistant: read 7.
7. **Decide whether it opens from outside.** Whatever lets you reach Home Assistant from away also lets anybody reach Leftajar's sign-in page, and the pictures are then behind your passphrase and your Home Assistant login. Leave it closed unless you have both decided to open it. Whoever runs a tunnel that unlocks the traffic on the way, as Cloudflare's does, could read the pictures. While it is closed, pictures taken away from home wait on the laptop, and so do updates. **Unproven:** nobody has tried Home Assistant's own cloud address. To check that it is closed, find the home's internet address on the router's own page. Then, on a computer using a phone's hotspot, with the home Wi-Fi off:
   ```sh
   curl -m 10 --resolve "leftajar.example.com:443:HOME_ADDRESS" https://leftajar.example.com/leftajar
   ```
   You should see an error. **If it answers with a page, stop:** the router is letting strangers in. If your address has a port, put that in place of both 443 and the end of the name. Try it on the home Wi-Fi as well, with the server's own home number for `HOME_ADDRESS`: that should answer with a page, which shows you typed it right. If the server has a public IPv6 address of its own, try that too, in square brackets, from a network that has IPv6. The family address should not open on the guest Wi-Fi either.
8. **Protect the domain name.** Turn on two-step sign-in and automatic renewal for the account it was bought from, and two-step sign-in for whoever looks after its DNS. Whoever controls the name can pose as your Home Assistant and be sent the pictures.
9. **Write down each laptop's make, model and serial number.** The number is usually on a label underneath. Keep them in the password manager with the receipts: you cannot read them after a theft. Registering them at immobilise.com is free.

## 1. Turn automatic licensing off

This comes first, because otherwise a new account can start costing money the moment it is made.

1. At admin.google.com, open **Billing > Subscriptions**. If it lists Cloud Identity Free, go to 3.
2. Add it: **Billing > Buy or upgrade > Cloud Identity > Cloud Identity Free > Get Started**. **Leave the box "Switch off Auto-Assign" ticked.** With one Workspace subscription, that box is how Google turns automatic licensing off. It should cost £0.00: stop if it asks for more. Google does not let you cancel this free subscription later, though it costs nothing to keep. If you have more than one paid subscription, do 3 to 5 first, then this.
3. Open **Billing > License settings**. Choose the top of the organisation on the left.
4. If the Workspace subscription says **On**, point to it, choose **Edit**, choose **Off** and save. Everyone who has a licence keeps it.
5. If a unit below says **On** for itself, it stays on. Look at each.

You should see **Off** beside the subscription.

## 2. Make the units

**Directory > Organizational units**. Make `Leftajar`, and inside it `Trial` and one unit for each child: `Child 1`, and so on.

Then give `Leftajar` an **Off** of its own, so that turning licensing on for the rest of the family later never reaches it:

1. **Billing > License settings**. Choose `Leftajar` on the left.
2. Point to the Workspace subscription and choose **Edit**. Choose **Off**, then **Override**.
3. Choose `Trial`, `Child 1` and `Child 2` in turn. Each should say **Off**, inherited from `Leftajar`.

You should see four new units with nobody in them, and `Leftajar` marked as overriding the setting above it. If there is no **Override**, stop: do not turn automatic licensing on again anywhere while these accounts exist. In step 4 the extension is set on `Trial`, and the settings around it on `Leftajar`, which passes them down to all three. **Never set anything at the top:** it would reach your own accounts. Read the unit's name before every save.

## 3. Make the pretend child

1. **Directory > Users > Add new user**. Invent a name. **Before you add it,** open **Manage user's password, organizational unit, and profile photo** and choose the `Trial` unit there. It is easy to miss, because Google marks it optional. Without it the account lands at the top, where none of this applies.
2. In the same place choose the password yourself, and do not give it to a child. If there is a box asking for a new password at the next sign-in, clear it. Write down the whole address, with the part after the @.
3. Open the new user and look at **Licenses**.
4. In a private window on your own computer, sign in once at accounts.google.com as the pretend child. A welcome page is normal. If Google asks for a birthday, a face or an ID, close it and stop. If it cannot find the account, wait: a new one can take a day.

You should see Cloud Identity Free and no paid licence. If there is a paid one, click it, turn off its switch under **Status**, and save. Then suspend this account, go through "1. Turn automatic licensing off" again, and make another pretend child: Google may limit what an account can share after it loses a paid licence, and later tests would fail for the wrong reason. Look at **Billing** again the next day.

### Try Google Docs

A free account has no storage of its own. If your organisation has a paid Google Workspace plan, a free account may borrow from it, but some people found that it could not. Ending or changing that plan could stop the children's documents. **Unproven** here. You do not need the laptop for this.

1. In a private window on your own computer, sign in to drive.google.com as the pretend child.
2. Upload a photo.
3. Make a Google document, type in it, sign out, sign in and open it again. The words should still be there.
4. Share it with your own account. As yourself, add a comment. The pretend child should see it.

You should be able to do all of it. Go by whether the words are still there, not by any storage figure, which can be wrong. If Drive does not open at all, look first at **Apps > Google Workspace > Drive and Docs**: it must be **On** for `Leftajar`, and a change can take a day.

**Do 2 and 3 again a week later, and again after 15 days, with a new document each time. Until all three tries have worked, move no real child's documents.** Everything else here can go on without it.

If it fails, do not buy a licence yet. Make a document in your own account, share it with the pretend child as an editor, and see if they can type in it. It uses your storage, not theirs. If that works, homework can be done that way for nothing. If not, choose between keeping homework in the school account and paying for a licence.

Keep Google Classroom in the school's own account. Plan for this one not being able to join a school's class.

## 4. Set the policies

First look at two things. Beside your domain, probably under **Account > Domains > Manage domains**, it must say **Verified**: without that, Google may send no policies. And in **Devices > Chrome > Settings**, on `Trial`, **Chrome management for signed-in users** must say **Apply all user policies when users sign into Chrome, and provide a managed Chrome experience**. That is the default.

### The extension

**Devices > Chrome > Apps & extensions > Users & browsers**. Choose `Trial` on the left.

1. Choose **+**, then **Add Chrome app or extension by ID**.
2. Enter the extension ID. Change **From the Chrome Web Store** to **From a custom URL**. Enter the trial update address. Save.
3. Choose the new row. In the panel on the right:
   - **Installation policy**: **Force install + pin to browser toolbar**. The pin is the sign the child sees. It is one choice, not two. Not plain "Force install", which has no pin, and not the one ending "allow users to disable".
   - **Deployment settings > Installation URL**: the trial update address again. If it is already there, leave it.
   - **Deployment settings > Update URL**: **Installation URL (see above)**. The console starts on the other choice, so look, even if you have changed nothing. **With the other choice it installs once and never updates.**
   - **Minimum version required**: leave it at **No restriction**. **Version pinning**, if it is shown: **Not pinned**.
   - **Policy for extensions**: paste this.
     ```json
     { "serverUrl": { "Value": "https://leftajar.example.com" } }
     ```
     Keep the `"Value"` part. Without it Chrome refuses the settings, and if it had good ones before, it quietly goes on using those. Save, open another row, then come back and check that the text is still there. If the box is missing, carry on: you will type the address at joining.
   - **Permissions and URL access**: block the permissions in the second table below. A forced extension gets any new permission with no question on the screen. This makes Chrome refuse a Leftajar that asks for one of these, whoever signed it. It must be on Leftajar's own row: the same setting for all extensions does not reach it. The real console did offer this for an extension from a custom address, on 29 December 2026.
4. **Save**. The button may say **Override** instead: that is right on a unit below the top. It is the same for every setting below.

What the laptop must end up with, for comparing in step 6:

| Policy | Value |
|---|---|
| `ExtensionSettings` | `{"pepipnkffpjpldfipghmhfbdanhlomlk": {"installation_mode": "force_installed", "update_url": "https://leftajar.example.com/update/trial/update.xml", "override_update_url": true, "toolbar_pin": "force_pinned"}}` |
| Leftajar's own `serverUrl` | `https://leftajar.example.com` |
| `ExtensionInstallBlocklist` | `["*"]`, once the next part is done. Or a `"*"` entry inside `ExtensionSettings` with `installation_mode` `blocked` |

| Inside Leftajar's entry in `ExtensionSettings` | Value, if the console let you set it |
|---|---|
| `blocked_permissions` | `["browsingData", "clipboardRead", "contentSettings", "cookies", "debugger", "desktopCapture", "downloads", "history", "identity", "management", "nativeMessaging", "pageCapture", "privacy", "proxy", "sessions", "tabCapture", "userScripts", "webRequest"]` |

Do not add `declarativeNetRequest`, `scripting` or `tabs` to that list. Leftajar needs them, and Chrome would then refuse to install or update it.

There may be other fields as well. The ID and address may be in `ExtensionInstallForcelist` instead, as `ID;address`, with `override_update_url` and `toolbar_pin` in `ExtensionSettings`. That works the same.

### Every other extension

A game, a VPN or a web viewer can come as an extension, and an extension's own pages are never pictured. So let in only what you choose.

1. **Devices > Chrome > Apps & extensions > User app settings**. **Now choose `Leftajar` on the left, not `Trial`,** so that every child gets this too. Open **Allow/block mode**.
2. For the Chrome Web Store choose **Block all apps, admin manages allowlist**. Leave the Play Store part as it is. Save.
3. If the school needs an extension, add that one by ID under **Users & browsers** and allow it. Add nothing else.
4. On the same page as 1, set **Isolated Web App installation** to **Block manual installation of Isolated Web Apps**. They are a newer, sealed kind that we probably could not picture. `chrome://policy` should show `IsolatedWebAppUserInstallationEnabled` as `false`. **Unproven.**

Ordinary web apps (a site installed in its own window) are still allowed. We picture them like any other Chrome window, though the Leftajar sign does not show in them.

**From now on Leftajar runs only because it has a row of its own.** After any change to that row, look at `chrome://extensions` on the laptop before you walk away. If `ExtensionSettings` has a `"*"` entry, it must say `blocked` or have no `installation_mode`. If it says `allowed`, everything is let in. **Unproven**: check in step 6 that Leftajar is still installed, and in step 9 that it still updates.

### The settings around it

**Devices > Chrome > Settings**. It opens on **User & browser settings**. Find each row by typing its name in the search box at the top. **Again choose `Leftajar` on the left, not `Trial`.** Set these once. `Trial`, `Child 1` and `Child 2` each take them from there, so the pretend child tests just what the children will get. Afterwards look at `Trial` and `Child 1`: each setting should say **Inherited**. If a unit has its own value, perhaps from an earlier try on `Trial`, choose **Inherit** there.

Once a real child is using Leftajar, a change here reaches them too. Try it on `Trial` first with **Override**. When it works, set it on `Leftajar` and choose **Inherit** on `Trial`.

| Setting in the console | Choose | Policy | Value | Why |
|---|---|---|---|---|
| Incognito mode | Disallow incognito mode. Leave **Incognito mode URL restrictions** empty | `IncognitoModeAvailability` | `1` | A forced extension does not run there. One allowed address turns incognito back on |
| Screenshot | Leave it at **Allow users to take screenshots and video recordings** | `DisableScreenshots` | not set, or `false` | Turning screenshots off turns our pictures off |
| Idle settings: Lock screen on sleep or lid close | Lock it, not "Allow user to configure" | `ChromeOsLockOnIdleSuspend` | `true` | An open laptop is another child's way in, and a thief's. The pictures would carry this child's name |
| Quick unlock | PIN | `QuickUnlockModeAllowlist` | `["PIN"]` | The child uses a PIN and you keep the password. A managed account has no PIN unless this is set |
| Account recovery | Activate account recovery. Not the choice that lets users override it. Do this before anybody makes a PIN | `RecoveryFactorBehavior` | `true` | A forgotten PIN must not lose files. **Unproven** |
| Lock screen PIN | Do not allow users to set a weak PIN | `PinUnlockWeakPinsAllowed` | `false` | A thief, or a brother or sister, tries 123456 first |
| Task manager | Block users from ending processes with the Chrome task manager | `TaskManagerEndProcessEnabled` | `false` | It could be stopped there. The window still opens, but **End process** is grey |
| Multiple sign-in access | Block multiple sign-in access for users in this organization | `ChromeOsMultiProfileUserBehavior` | `not-allowed` | A second person's windows would not be pictured |
| Sign-in to secondary accounts | Block users from signing in to or out of secondary Google Accounts. **Leave it open only for a child who needs a school Google account at home** | `SecondaryGoogleAccountSigninAllowed` | `false` | Another account in the same Chrome has none of our Google settings. This deletes nothing at Google. It needs a sign-out to take hold |
| Notifications | Do not allow any site to show desktop notifications | `DefaultNotificationsSetting` | `2` | No website can pop up over homework. If a school site must, add only that one under **Allow these sites to show notifications** |
| Developer tools, the part called Extensions page developer mode | Do not allow the use of developer mode (or "developer tools") on extensions page | `ExtensionDeveloperModeSettings` | `1` | No home-made extensions |
| Linux virtual machines (BETA) | Block usage for virtual machines needed to support Linux apps for users | `CrostiniAllowed` | `false` | Linux apps are not pictured |
| Developer tools | Never allow use of built-in developer tools. Leave the allowed and blocked address lists there empty | `DeveloperToolsAvailability` | `2` | With them a child can change any page so that it is not pictured |
| Disabled system features | Crosh | `SystemFeaturesDisableList` | `["crosh"]` | A command window that can change the clock |
| URL blocking, **Blocked URLs** | Each one on its own line, without quotes or commas | `URLBlocklist` | `["file://*", "data://*", "javascript://*", "view-source:*", "chrome://set-time", "chrome://flags", "chrome://kill", "chrome://inspect", "chrome://chrome-urls", "chrome://serviceworker-internals", "chrome://net-export"]` | A game saved as a file is not pictured. The others can stop or confuse Leftajar, and Chrome's network log may show the secret this laptop uses to reach your server |
| User management of installed CA certificates | Disallow users from managing certificates | `CACertificateManagementAllowed` | `2` | Nobody can make the laptop trust a false family server |
| Managed account as secondary account | Block addition of a managed account as secondary account (in-session) | none on the laptop | | Keeps one child's account out of the other's session. **Unproven** |
| SafeSites URL filter | Filter sites for adult content | `SafeSitesFilterBehavior` | `1` | Off unless set. Google is sent the address of each page, to check it |
| SafeSearch for Google Search queries | Always use Safe Search | `ForceGoogleSafeSearch` | `true` | Not locked unless set. Google may only blur |
| Restricted Mode for YouTube | Enforce Strict. Go down to Moderate only if a school or help video is refused | `ForceYouTubeRestrict` | `2`, or `1` for Moderate | Not locked unless set |
| Generative AI policy defaults | Do not allow GenAI features | `GenAiDefaultSettings` | `2` | Takes away Chrome's own AI buttons. It does not block AI websites |
| Safe Browsing protection | Standard protection | `SafeBrowsingProtectionLevel` | `1` | Warns of known scam pages, and the child cannot turn it off |
| Safe Browsing warnings | Do not allow user to bypass Safe Browsing warning | `DisableSafeBrowsingProceedAnyway` | `true` | No way through the red warning page |
| Download restrictions | Block malicious downloads | `DownloadRestrictions` | `4` | Files known to be harmful do not arrive. Ordinary homework files still should |

If the console shows them, set two more. **Initial sign-in**: **Don't require users to enroll device**. **Enrollment permissions**: **Do not allow users in this organization to enroll new or re-enroll existing devices**. We never enrol. If they are not there, carry on.

The names in the last three rows are from Google's policy list, not from the console. If one is not where you look, search for the policy.

**The blocked addresses**

- **Homework matters more than a saved game.** Step 6 checks that worksheets and school pages still open. If one does not, take out the line that stops it, and leave it out for the real child too.
- **Never add `chrome://policy` or `chrome://extensions`,** and leave **Block sensitive internal Chrome URLs** off, though Google suggests it: its list includes `chrome://policy`. Step 6 needs both pages.

**Help sites must always open.** Put every help site in `URLAllowlist` (**URL blocking**, the exceptions), which overrules both the blocked list and the adult-site filter. Leftajar cannot open what Google shuts. The list is `helpSites` in `contract/src/help-sites.ts`: only the names, one on each line. After **every** change to these policies, on each laptop choose **Reload policies** on `chrome://policy`, then open childline.org.uk. It should open. If it does not, undo the change.

**No real child without the adult-site filter, SafeSearch and the YouTube row.** Outside schools Google locks none of them. You may choose how strict YouTube is, not whether it is set. These rows do not take AI answers out of Google Search, and Google gives this kind of account no under-18 setting.

**Keep browsing history on the laptop, if the console lets you.** Chrome can copy it to the Google account, and a child's visit to a help page goes with it. Look at **Chrome Sync (ChromeOS)**, or search the settings for `SyncTypesListDisabled`, and leave out browsing history and open tabs. Bookmarks and passwords still sync. **Unproven**: Google's help does not say the console offers this choice for ChromeOS.

- It worked if `chrome://policy` shows `SyncTypesListDisabled` as `["typedUrls", "tabs"]`.
- Do not add extensions to that list: it could trouble Leftajar.
- The same setting can hold a list of data to **delete when the browser is closed**. That is a different thing. Tick nothing in it.
- The Custom Configurations page does not work for ChromeOS. If you cannot find the choice, go on without it.
- Leave **Browser history** and **Clear browser history** as they are, so that a child can delete a visit.

It may not stop Google keeping searches made while signed in.

If a Google sign-in box ever comes up empty or keeps spinning, sign out of the laptop and in again.

In the console's own **Security** settings, leave password recovery by users off for these units. It has nearly the same name as **Account recovery**, above, which is on. It could let a child in without you.

Leave **Google online login frequency** and **Google online unlock frequency** empty. A number of days there makes the laptop ask for the internet at sign-in, or at the lock screen, once they are up. On a trip with no internet, that would shut a child out of their homework.

**The child can change the time zone, and sometimes the clock, without asking you.** Family Link asks for a parent's code, but this account does not. Leftajar goes by your home's time zone and the server's clock. If the laptop's clock is wrong, join it to the Wi-Fi and it puts itself right.

**Android apps are off for a managed account unless you turn them on.** `chrome://policy` should show `ArcEnabled` as `false` even though you never set it. Leave them off for the trial, and do not turn them on to try: turning them off again deletes what was saved in them. If a child is to have them later, time in one shows as "Outside Chrome", with no picture.

**A printer**

This gives every child the same printer, ready to use. **Unproven:** it was saved in the real console, but nobody has printed from a laptop yet.

1. Open **Devices > Chrome > Printers**. Choose `Leftajar` on the left.
2. At the bottom right, point to **Add** and choose **Add a printer**. Give it a name.
3. **Setup method**: **Driverless configuration**, if the printer supports it. If not, choose its make and model. **Connection method**: **Network address (URI)**. Give the printer's name on your network rather than its number, which can change. The usual form is `ipps`, port `631`, path `ipp/print`: the printer's maker says if yours differs.
4. Choose the printer's row, then **Permissions**, and turn on **Allow for users in this organization**. Save. **Without this no child sees it.**

On the laptop: sign out and in, press Ctrl+P, then **Destination > See more**. It is not listed in the laptop's own settings.

To give ready-made choices, such as "black, both sides", add the same printer again under another name and set **Print job options** on it. That needs ChromeOS 143 or newer. Allow only the values you want there: a child's last choice overrules a default. Google offers no choice of paper tray.

**Your choice, and not needed for the trial:**

- **Google Chat.** We suggest turning it off, and telling the child first. **Apps > Google Workspace > Google Chat > Service status**, on `Leftajar`: choose the answer that turns it off, then **Override**. Google says this also ends chat inside documents, and that comments stay. Allow a day. If Chat is not listed, carry on. The laptop may still show its icon. **Unproven.**
- **Location.** A site has to ask, and the child can choose Block. `DefaultGeolocationSetting` `2` stops the asking, but on a Chromebook it also turns location off for Android apps and the laptop itself.
- **Camera and microphone.** `VideoCaptureAllowed` and `AudioCaptureAllowed` can be `false`, with the school's video call site in `VideoCaptureAllowedUrls` and `AudioCaptureAllowedUrls`. Ask the school for its list first: a site left out means a lesson with no camera or no sound.

## 5. Add the pretend child to a laptop

Do this in the daytime. First ask the laptop's usual child to save their work and sign out. Once their Family Link time is up, you may not be able to save it for them. Tell them why a new name will be on the sign-in screen: "We are trying something out. It is not your account, and you can ask about it."

**First look at the sign-in screen.** Save any work and sign out fully. Locking is not enough. Change nothing yet, use the touchpad only, and do not press Enter.

1. **The bottom of the screen.** If it says the Chromebook is **managed by** a school or company, stop. Leftajar is not for that laptop. Do not wipe it: it can enrol itself again. Ask them to release it with a factory reset.
2. **The names.** Choose each person and press the small arrow by their name. Write down who says **(owner)**, and any school or work account. **Do not press Remove account** (Google's help calls it **Remove this user**). Press the arrow again to close the box. It may say that an organisation manages **this user**. That is about their account, not the laptop, and is normal for the pretend child.
3. **Browse as Guest.** Write down whether it is there. Do not press it.

The owner is the first account that signed in when the laptop was new or last wiped. It cannot be changed without a wipe, so do not try.

| Owner | Do |
|---|---|
| A child you see in your Family Link app | Leave it, and keep it supervised. There should be no guest button, and adding a person should ask for a parent's code. If there is a guest button, or no code is asked for, stop. You cannot limit who signs in here |
| You, or the other parent | Sign in as that parent and open Settings > Privacy and security > **Manage other people**. Turn **Guest browsing** off and **Limit who can sign in** on. The list starts with everybody already on the laptop. Read every name, and use **Add user** to put the pretend child's whole address on it. **The cross beside a name deletes that person's files from this laptop.** Never cross off a child's old account just to tidy up |
| A school or work account, a child's account that is not in Family Link, or nobody says **(owner)** | Stop. Use another laptop for the trial, and settle this one first |

**A school account that is not the owner is a way round Leftajar.** Copy its files off, then remove it from this laptop. The account itself is not deleted.

You should see no **Browse as Guest** at the sign-in screen after this. Leftajar does not run for a guest, or in any account outside the `Leftajar` unit.

**Then add the pretend child:**

1. **Check the space.** Settings > System preferences > Storage management. Have at least 5 GB free. A nearly full Chromebook can delete the account of somebody who is signed out, with its files. Copy anything precious in Downloads to Drive first, using the account it already belongs to, not the new one.

   **Do this for everyone on the laptop, not only this child,** and tell the children which two buttons wipe things. **Remove account**, by a name on the sign-in screen, takes two presses and no password, and that person's files on this laptop go with it. **Powerwash**, in Settings, wipes the laptop for everybody. Family Link hides that button from a child, and an account like this one probably shows it. **Unproven**: both are from Chromium's source. After a powerwash a parent must be the first to sign in, because the first person in owns the laptop.

2. **Check for updates.** Settings > About ChromeOS > **Check for updates**, and restart if asked. **Leftajar needs ChromeOS version 140 or newer** and will not install on an older one.
3. **Sign out.** If a child's Family Link account owns the laptop, sign in to that account first, on the home Wi-Fi, for five minutes, and then sign out. The laptop needs that to check your parent code. Do not choose Powerwash, Reset or Enrol, whatever goes wrong.
4. At the sign-in screen choose **Add Person**. If a parent owns the laptop, no code is asked for: go on to 5. If a child's account owns it, have the code showing on your phone already: the Family Link app, that child, then **Parent access code**. A box asks for the code. Type the six digits at once, out of the child's sight. **A password will not work here.** If it is refused, close the box, choose **Add Person** again and type the code showing now. If that is refused too, check the laptop's clock and do 3 again. If a child's account owns the laptop and no code is asked for, stop.
5. At **Choose your setup**, choose **For work** (it may say **For work or school**), then **Next**. Not "For a child", though this is a pretend child: that one is for Family Link accounts. If it goes straight to Google's sign-in page, carry on. **Unproven** on a real laptop.
6. Sign in as the pretend child, with the whole address. Skip whatever you can. If you are asked for a birthday, a face, an ID or a payment, or offered to enrol or reset, give nothing and turn the laptop off. If Google refuses the account, photograph the words and try once more, choosing **For personal use**. If it is refused again, go back and stop: the plan needs thinking about again.

If it goes straight back to the sign-in screen, Chrome may not have been able to fetch the settings. Check the Wi-Fi and sign in again. If it happens twice, stop for the day. Do not reset anything.

You should see a message that the account is managed, then an ordinary desktop. The other people should still be on the sign-in screen. **Unproven.**

**From here on, sign the pretend child out whenever you walk away, and always overnight.** This account has no limits until you save some. Whoever opens the lid could use it, and once the laptop has joined they would be pictured under the wrong name, without having been told.

## 6. Check the policies arrived

Open each address in Chrome on the laptop.

| Address | You should see |
|---|---|
| `chrome://policy` | `ExtensionSettings` with the values above, `override_update_url` `true`, and **OK**. If you blocked permissions, `blocked_permissions` inside Leftajar's own entry. The other policies with their values. A Leftajar section where `serverUrl` is **exactly** `https://leftajar.example.com`, with **OK** |
| `chrome://net-export` | Chrome says the page is blocked |
| `chrome://extensions` | Leftajar 0.1.0, with a switch you cannot turn off and no Remove button. Under **Details**, "Read and change all your data on all websites", and no choice of which sites |
| A tab | "Set up Leftajar" opens by itself. Leave it for step 7 |
| The toolbar | The Leftajar sign with a **!**. Pointing at it says "Leftajar is not set up yet" |

Chrome's puzzle-piece menu may say "Extensions are not allowed on" a site while Leftajar is working there. That is Chrome's wording for an extension that a user cannot control. Go by the sign and the pictures.

If something is missing, choose **Reload policies** on `chrome://policy`, then look for the setting itself: "Policies reloaded" is not proof. Still missing? Google may not have finished, so wait five minutes and choose it again. After 15 minutes, check that the child is in the right unit and that you pressed **Save**, then sign the child out and in with Wi-Fi on. Google says a change can take up to 24 hours. The settings for incognito and secondary accounts always need a sign-out.

| You see | Likely cause |
|---|---|
| None of our policies at all | The user is not in `Trial`, the domain is not verified, or Google answered before the account was ready. Sign out and in with Wi-Fi on. If there is still nothing the next day, stop: Google does not send our settings here |
| The other settings, but no `ExtensionSettings` | The extension's row was saved on another unit |
| The extension, but not the other settings | They were not set on `Leftajar`, or `Trial` has values of its own. Look for **Inherited** |
| `chrome://net-export` opens | Step 4, **URL blocking**. Close the tab and try again, as an open page is not shut. Do not go on: join only once it is blocked |
| `DeveloperToolsAvailability` is `1` | Somebody chose to allow developer tools everywhere, inside Leftajar too. Change it to `2` |
| The policy, but no extension | The laptop cannot get the package. No release yet? Then this is right. Otherwise open the update address in a tab: it must show the ID and a version, with no warning. It must be the same ID as the one in `ExtensionSettings` at `chrome://policy`: if not, the key was changed and the console was not, so do the last part of "Before you start", 2, about the console. Check that the console has the address ending `update.xml`. Put it right, then **sign out and in**: Chrome does not retry a "not found" answer by itself |
| The policy, and the address opens, but still no extension | ChromeOS may be older than version 140. Update it, restart and sign in again |
| Leftajar is there, but off | Photograph the reason under its name before you change anything. Do not go on |
| Leftajar is there, but `serverUrl` is missing or "Not set" | Step 4, **Policy for extensions**: the `"Value"` part, the spelling, or saved on another unit |
| `serverUrl` shows an old address | The new one has not arrived yet, or was refused. Reload policies, then look for a missing `"Value"` |
| `serverUrl` is right, but the setup page has a "Server address" box | The page opened a moment too early. Reload it once |
| `override_update_url` missing or `false` | Step 4, **Deployment settings**. Do not go on: it would never update |
| Leftajar at `chrome://extensions`, but no sign on the toolbar | `toolbar_pin` is missing. Step 4, **Installation policy**: it must be the choice with "pin to browser toolbar". Do not go on: the child would have no sign |

**Restart the laptop twice,** and look at `chrome://extensions` after each. Leftajar should be there and on, both times. A fault seen elsewhere turned such extensions off on every other start.

Then try the ways round, as a child would, and that homework still opens. On 29 December 2026 a real Chromebook refused the first two rows, a private window, `chrome://net-export` and `chrome://dino`. The other rows are **unproven**.

| Try | You should see |
|---|---|
| Add any extension from the Chrome Web Store | Refused, and Leftajar still at `chrome://extensions` |
| Ctrl+Shift+I on a web page, then Ctrl+Alt+T, then `chrome://set-time` | Refused each time |
| Save a web page as a file and open it from Files | Refused |
| Open a worksheet saved as a PDF, and a saved picture, from Files | **Both open.** If not, take `file://*` out of Blocked URLs |
| Open three or four sites the school uses | No empty boxes. If there are, take `data://*` out |
| Wi-Fi off, open a Google document you made available offline | It opens, and you can type. If not, add **Google Docs Offline** from the Chrome Web Store beside Leftajar, as **Allow install**, and try again |
| `chrome://dino` | No game. If it opens, set `AllowDinosaurEasterEgg` to `false`, or leave it as a kindness. It is never pictured |
| Settings > Privacy and security > Lock screen and sign-in: type the password, then make a PIN. Restart | A box for the PIN. On some Chromebooks a restart still wants the password. Note which |
| Shut the lid and open it | It asks for the PIN or password |

**Before the next Chrome update, photograph every row of `chrome://policy`.** You will want it afterwards. It shows the account's name, so keep it off shared folders.

## 7. Join the laptop

The laptop **and your phone** must be on the home Wi-Fi. Join only a Chromebook. Never do this in Chrome on a Mac or a Windows computer: its secret would sit in an ordinary folder there.

**One parent makes the codes. Join one laptop at a time.** A child has one code that works. A newer one, made on either parent's phone, ends it.

**Use your phone for the family page, never a child's laptop.** It stays signed in for 30 days, and shows every child's pictures.

1. On your phone, at home, open `https://leftajar.example.com/leftajar` and save it as a bookmark. Always open it from there. Sign in, and choose **Join a laptop** under the pretend child. A code appears. It works once and only for a few minutes.
2. On the laptop, choose the Leftajar sign. Read the page out loud, as you would with the real child. Then say: "Press the sign any time to see what we see."
   With a real child, say this too, unless you have changed the help line (see "The help line on the child's pages"): "If you ever want to talk to someone who is not us, click the sign, then the Childline button. Or ring 0800 1111 from any phone. We will not ask you about gaps." The last part is a promise. Both parents must mean to keep it, so agree it first.
3. Name the laptop, without a child's name in it. Type the code. Choose **We have read this. Join and start pictures**.

You should see "This laptop has joined. It belongs to" and **the right name**, and the **!** goes from the sign.

**If the name is wrong, sign out at once.** Every picture goes to that other child, who can see them too. On your phone, under **Laptops**, choose **Cut off this laptop** for that entry. Sign in again, wait for the **!** to come back, and join with a code made under the right name. Pictures already sent stay under the wrong name until their days are up.

**Then do the picture test:** steps 2 and 3 of "After Chrome updates". It shows that the pictures are new, can be read, and are filed under the right child.

**Do this for each child on each laptop they may use.** Joining one child does not join any other, and being joined on one laptop does not join them on the next. Until it is joined, Leftajar takes no pictures there and nothing on your phone tells you. If a child's account was taken off a laptop and has come back, join it again and cut off the old entry, or that one says "No word" every day.

If a laptop is yours and a child should not use it, leave them off its **Limit who can sign in** list. If it belongs to a child's account, do not count on that: join every child who uses it.

**When there are two managed accounts,** sign in as one and try to add the other: it should be refused. Google keeps that setting itself, so `chrome://policy` will not show it.

**Tell each child, out loud:** "Anyone who picks up this laptop while you are signed in can see your pictures, and what they do goes in with yours. Lock it when you leave it."

## 8. See it work

| Try | You should see |
|---|---|
| Two windows side by side for five minutes. **Touch the laptop at least once a minute** | Both, on your phone, a minute or so later. Left alone for two minutes, with nothing playing, it says "Not in use" |
| A Google document that you own, shared with the pretend child, with a comment showing | The page, with words and a comment that you can read. **Unproven** |
| Choose the sign on the laptop | The same pictures |
| Any sign-in page, or childline.org.uk. Open the front page only, and do not start a chat. Then open an ordinary page and see it arrive | The sign says "No pictures of this page". Your phone shows only "Not pictured", with no address, and then the ordinary page. If that one never comes, this has not been tested |
| On your phone, open a dull picture and press **Keep this**, then **Keep** | It says how many were kept, and when they go. The child sees it too, under their own pictures |
| Wi-Fi off for ten minutes, then on. Keep using the laptop | "No word" at first. Then the missing minutes arrive |
| Shut the lid for ten minutes, then open it | "No word" while it is shut. "Not in use" a minute or two after it is opened |
| Restart, and sign in again | Pictures go on, with nothing to set up |
| Right-click the sign, then **Options** | The setup page. If anything has gone wrong, **Notes for a grown-up** is at the bottom, newest first. **Unproven** |

If the page, name or address of a help site is ever on your phone, sign out. No child may use Leftajar until that is mended.

If the sign has a **!**, or your phone says "Pictures are having trouble", see "A laptop has gone quiet".

Do not try Google Classroom or Meet with this account. A film from a paid service may be a black box: that is its copy protection, and not a fault.

One picture a minute misses most of the pages of a child who clicks fast. That is normal, and nothing is broken.

After midnight your phone moves to the new day and says "No pictures yet today". Nothing is lost: the evening's are under **Yesterday**.

**When a laptop has been away from the internet,** the times on its pictures come from its own clock, and that can be wrong. A flat battery does it too. Do not judge a late night by those times alone. Ask. A lid shut while away shows as "No word" and not "Not in use", because the laptop cannot tell sleep from a changed clock there.

## 9. Prove it updates

Do this before any real child depends on it.

1. In `release/`, run `npm run release`. It makes 0.1.1.
2. Copy it to Home Assistant again, as in "Before you start", 5.
3. Leave the laptop on, open and at home. The server tells it within a minute, and it asks Chrome to look. **Then keep your hands off it for two or three minutes, with the lid open.** The new version goes in once nobody has touched the laptop for a minute, or when the screen is locked. **A busy child can hold an update back for up to an hour.** Then it goes in anyway, in the middle of use. Nothing shows on the screen and nothing needs clicking.

You should see 0.1.1 on your phone and at `chrome://extensions`, and the laptop still joined. If Chrome looked for updates recently it can refuse to look again for about five hours. If nothing has happened after ten minutes with nobody touching it, sign the pretend child out and in again, which should make Chrome look at once, and wait five more. **Unproven** with Leftajar. If that fails, sign out and try another day. Do not leave it on all night: a sleeping laptop updates nothing, and by itself one sleeps after 10 minutes on battery or 30 plugged in.

## Before a real child has an account

Google can shut an account by itself, and Leftajar cannot stop it. These make that a nuisance and not a loss.

1. **Two people can run the console.** Make every parent or carer a super administrator, each with their own account: Directory > Users > the parent's name > **Admin roles and privileges** > **Super Admin**. Give each 2-step verification and backup codes kept on paper. Use a recovery email that is not on this domain, and give Google a contact address that is not on it either. Set the domain to renew by itself.
2. **Close the ways Google can ask for a birthday.** If a child gives a true one, Google can suspend the account and delete it 30 days later. Set these on `Leftajar`, so that every unit inside inherits them. Never set them at the top: that would reach your own accounts.
   - **Directory > Users > More options > Allow users to edit profile**. Choose `Leftajar`, clear **Birthday**, and save.
   - **AI and agents > Settings > Gemini app > Service status**. Choose `Leftajar`, then **Off**. Under **User access**, leave "Allow all users to access the Gemini app, regardless of license" clear. Google says 18 and over for this kind of account.
   - **Apps > Additional Google services**. Choose a service, then `Leftajar`, then **Off**. Start with Google Pay, YouTube and Google Play. The ones with no switch of their own go off together, with **Change** at the top. **Leave on** Search and Assistant, Chrome Web Store and Google Chrome Sync: without them, sign-in may misbehave.
   - Look at `Trial`, `Child 1` and `Child 2`. Each should say Off, inherited.

   This does not block the sites. YouTube still plays, as if signed out. If the YouTube service were on, its own level could overrule the one you set in step 4. Allow 48 hours. **Unproven** on a real account.
3. **Tell the child:** "If Google asks for your birthday, do not fill it in. Leave the page there and get one of us. You have not done anything wrong."
4. **Keep a copy of homework somewhere else.** Make one School folder for each child, shared with a parent. Each half term the parent downloads it and keeps it outside this Google organisation. Sharing alone is not a copy: if the child's account is deleted, expect a shared file to go too.
5. **Moving a child to another unit?** Set up the new unit first, with the Leftajar row and its address. Then move the account, and check `chrome://policy` on the laptop the same day. In a unit without the row, Chrome removes Leftajar and any pictures not yet sent.
6. **Keep the child's old account and its Family Link settings ready for good.** They are the way back, the same evening.
7. **Tell the people who will be in the pictures.** Tell the parents of friends who share documents with your child: that the laptop takes a picture of the screen each minute, that only your family sees them, when they are deleted, and that what they type in a shared document may be in one. If someone says no, move that chat elsewhere. Ask the school: "We take a picture of our child's screen each minute at home. Only we see them, and they are deleted after a few days. Is that all right on school pages, and in live lessons?"
8. **Know what happens to video calls.** They are never pictured: not Meet, Teams, Zoom or any other service we know, and not a live camera or voice in another page. Zoom was pictured up to version 0.1.1. Instead, your page says which service was opened and when. It shows that when you open it: nothing is sent to your phone. **It can miss a call**: an Android app, a service we do not know, a call shown inside another page, or a laptop on an older version. A real call on a Chromebook is **unproven**.
9. **Choose which calls work, and when.** On your page, under **Limits and sites**, press **Change calls**. Nothing is limited until you do. It works in Chrome only. Ask the school before you stop Meet or Teams: lessons may use them, and so may a counsellor.
10. **Show each child the button.** "Something on a call upset me" is at the top of their pictures. It asks nothing, and tells every grown-up who uses your page the time and no more. Agree now what you will do when it is pressed: go to them, listen, and do not ask to be shown anything. You see it only when you open your page, so look often.

## Set time limits

**From version 0.2.** Nothing is counted or shut until you save some limits. Agree them with the child first. The first limits are set on the parents' page. After that you can change the numbers in Home Assistant too.

1. On your phone, under **Limits and sites**, press the button to set that child's limits. The numbers you see are only a place to start.
2. For school days, weekends and holidays, choose how much fun, and when it opens. Then choose when fun shuts, before a school day and on any other night.
3. Leave **Homework at night** on **Never shuts**, unless you want the laptop to stop for bed. Help sites open whatever you choose.
4. Choose what a site on no list is: **Free minutes first**, **Is fun**, or **Ask first**. It starts as free minutes first: 45 a day, all such sites together, and after that they use fun time. You can change the minutes, or let them stay free, under **Sites on no list**. If a laptop of the child's is too old to know this choice, nothing is saved and the page names the laptop. Let it update first, or cut it off if it is gone.
5. Add days with no school. Until you do, Monday to Friday are school days.
6. Press **Save**. Limits start tomorrow unless you choose **Today**.
7. Press **See and change the list**, and add the games your child plays. **A game on the list closes when time is up. One that is not is only covered,** and may still be playable underneath.
8. **For an online lesson, add two sites as Homework: the lesson's own, and the one its call runs on.** They are often different. With only one on the list, a lesson with both side by side uses up fun time.

**During the day,** each child's card has these:

| Press | It does |
|---|---|
| The button for 15 minutes | Gives 15 more minutes of fun |
| **Stop fun** | Stops fun now, or in 5 or 10 minutes, for as long as you choose. The time left is kept, but not the rest of a one-time code |
| **Open a site** | Opens one site that is shut |

**To give fun time back,** look under a day's pictures, at **Time that counted**, and press **Give back** beside the stretch. You need give no reason. For less than all of it, press **Only part of it** under the pictures. What it cost comes back at once. A day from before you chose what becomes of sites on no list has the older button, **What was it?**, instead. If fun shuts before all of it could be used, the button says how much is for today and how much for the next day with fun.

**From Home Assistant** a parent's login can do these, on a dashboard or in an automation:

| There | It does |
|---|---|
| **Give 15 more minutes**, **Give 30 more minutes** | At once, for today only |
| **Fun stopped for today** | Stops fun at once until 04:00. Turn it off to start fun again |
| **Fun on a school day**, **Fun shuts before a school day** and the rest | The limits themselves. **From tomorrow** |
| **Google Meet calls allowed** and the other three | At once |

An automation can do more: `leftajar.give_time`, `leftajar.stop_fun` with a warning first, and `leftajar.fun_until`. The child is told that it was "Home Assistant". If a child can start the automation, the child can use what it does. Answering a question, opening a site and the list of sites are only on the parents' page.

If the card says "Not on the laptop yet", the laptop has not heard. When it is away from home it goes by the last limits it had.

**What the child sees.** A small sign at the bottom right of every page, just above the Chromebook's own bar. It says **Fun time**, **Free time**, **Homework** or **Not fun time**, and how many minutes are left. The bar itself cannot show a number: Google allows only a dot there. The sign is hidden while something fills the whole screen, and is not on a new tab, Chrome's own pages or help sites. Warnings still show over a full-screen game.

When fun ends, the page says that today's fun time is used up, that this is why it is closed, and when it opens again. They can ask for more time or for a site. If you have set up codes, there is a box for one: see "Before a trip". On a site that is on no list they can press **I still need this page**. That opens that one site again, or one YouTube video, and costs nothing. You see that it was pressed. You answer on your page. Nothing is sent to your phone unless you make an automation for it: see "How often to look". Half-typed work is covered and kept, not lost.

**What it cannot do:**

- **It works in Chrome only:** not in Android apps, guest browsing or another account.
- **"I still need this page" keeps a site on no list open,** at no cost, even after fun has ended or you have pressed **Stop fun**. That is on purpose, so that homework is never lost to a missing line on a list. You see that it was pressed. To shut that site, put it on the list as Fun.
- **Google's search page is always open and free,** and so are the small games on it.
- **Homework with a video inside it counts as homework.**
- **Sign-in pages are not counted or pictured.**
- **Limits on calls cover only the services Leftajar knows, opened as a page of their own.** A call shown inside some other page may be neither shut nor told of.
- **A limit belongs in Leftajar, not in an automation.** Any Home Assistant login, a child's too, can turn an automation off.

The pictures are there for the rest, and so is asking.

**The server cannot go back.** Once a newer server has started, an older one refuses its data. Update the server first, on a different day from the laptops: "A new version of the server".

## What to tell the children, and what to know yourselves

Before real pictures start, **say this to each child, out loud:** "If a page shouts at you, says you have won, or asks for a password, shut the lid and come and find us. You are not in trouble." And: "We will not show your pictures to any other child. Lock your laptop, or they can look." And: "Leftajar never asks for a passphrase on your laptop. Only a grown-up joining it types a code."

**For the parents:**

- **Never use a child's account for your own things.** Your mail would be in their pictures, and they can see them.
- **The pictures do not show everything.** A page can keep itself out of them, and a fake sign-in page always will. If something online asked for a password, money or a photo, the pictures may not show it. Ask your child to come and tell you. "Not pictured" does not mean that they did something wrong. Also missed: a video floating in a small box, the half of a split window that was not clicked last, sound, blank tabs, and Android apps. With several desks in use a page can be missed, and with more than eight windows on show they take turns. Chrome can float a video by itself: it does not mean a child is hiding something.
- **The bold words over a picture are what the page calls itself.** Any page can call itself "Maths homework". Open the picture to see its real address.
- **A picture shows what was on the screen, not who chose it.** Pages can open or change by themselves. Ask kindly first.
- **If the page says "No word" for an evening when you know the laptop was used,** see "A laptop has gone quiet". Ask before you assume: a flat battery looks the same.

## Afterwards

**Does the new version watch anything more?** Look for a new line in the list the child is read, `notice` in `parent/src/words.ts`. If there is one, stop. Read the new lines aloud to each child before you update the server, because a server can start on pictures it already holds before any laptop changes.

| To | Run, in `release/` |
|---|---|
| Send a new version to the trial | `npm run release`, about ten minutes, then `yes` and the passphrase |
| The same with nobody at the keyboard | See "A release with nobody at the keyboard" below |
| Give it to a child when the trial is happy | `npm run promote -- child-1` |
| Take a bad one back | `npm run undo -- 0.1.0`, then the passphrase. Not for a stolen key: see below |
| See who has what | `npm run status` |

Then copy what is inside `staged` to Home Assistant, as in "Before you start", 5. **A busy child can hold an update back for up to an hour,** so a laptop still on the old number that evening is probably not a fault. An undo sends the older code out under a new, higher number, because Chrome never goes back.

**Before you type `yes` to a release,** read the list of what changed. A change in `worker.js` that nobody can explain is the alarm: stop. An agent can read it for you with the `diff` command shown, but not the agent that wrote the change.

**To release in seconds,** run `npm run prove` beforehand, while you do something else. It notes which code passed. A release of that very code within 12 hours does not test it again: one changed file, and it does. The tests cannot themselves take under a minute, because the longest waits for eight real ones.

**A release with nobody at the keyboard.** The passphrase can come from 1Password, by its command line program `op`. In `release/settings.local.json`, which git ignores, add `"passphraseFrom": "op://Vault/Item/password"`, or `"op-environment://<its ID>/NAME"` for a secret in a 1Password Environment, which needs `op` 2.43 or later. It goes from `op` to the release tool's memory, and is never shown, written down or put in a command. Then it takes two commands:

1. `npm run release` tests and builds, writes every changed line to `release/changes.diff`, and stops with nothing signed. It gives a code.
2. When somebody has read that file, a person or an agent but not the agent that wrote the change, `npm run release -- patch --agree <code>` builds again and signs. The code fits only those exact files, so any other change stops it.

**What that gives away:** any program that runs as you, while 1Password is unlocked and `op` is allowed, can get the passphrase, and with the key file it can put code on the laptops. 1Password may ask for your fingerprint when it is time to sign: after two minutes with no answer nothing is signed, and the second command can be run again. Without this setting only a person can sign. To go back, take the line out.

**To sign on GitHub, with no key or fingerprint needed here,** see `release/KMS.md`.

**While Leftajar is still being made, and no child has it,** `"passphraseCache": "~/Library/Caches/leftajar/passphrase"` in the same file keeps the passphrase there after 1Password has given it once, so no build waits for you. Any program that runs as you can then read it and sign. **Before the first child's laptop,** delete that file and the line, and change both the passphrase and the key. A new key is a new extension ID, so every test laptop starts again.

**After each release,** commit it, then run `git bundle create <file> --all` onto a disk kept offline.

**After a release that mends a security fault,** wait until every laptop has it, and has Chrome 158.0.8127.100 or newer: before that, this setting can crash some 2026 versions of Chrome as they start. Then set the least version allowed for Leftajar (`minimum_version_required`, in its own entry) to that one, and Chrome switches off anything older. Set it too early and it switches Leftajar off. **Unproven** in the console.

Keep `release/history.json` and `release/kept/` with the project and in its backups. They are how a release knows which numbers are used and how an undo finds the old code. The last number is also noted beside the signing key, in a file with the key's name and the ending `.last-version`, so that it is never used twice. Back that up with the key.

**Keep 5 GB free on each laptop.** Look once a month: Settings > System preferences > Storage management. Below about 768 MB a Chromebook can delete the account of anybody who is signed out, except its owner's, **and it checks each time it is switched on**. That can be the child's Leftajar account. Their Google account is safe, but files kept only on the laptop go, with any pictures not yet sent, and the laptop must be joined again.

If the sign shows a **!**, or a child's name has gone from the sign-in screen, a full laptop may be why. **Make room before you restart it.** If the name has already gone, add the child again and join again. **Unproven**: this is from Google's published code, and nobody has yet filled a laptop to see it.

If the parent page says the computer at home is nearly full, make room there that day. Nothing is lost at first, because laptops keep their pictures, but they cannot do that for ever.

If `release` or `promote` says `CHECK BEFORE YOU COPY IT`, the new version needs a newer Chrome than the last one did. Copy it only when every laptop it is for has that Chrome. Your phone shows each laptop's, under **Laptops**.

If a command says `NOT FINISHED`, the version is recorded but something after that failed, and a channel it names still has the old one. Put right what it says and run `npm run restage`. Do not give `release` again: that makes another version.

**Do not move a real child's documents** to a new account until Google Docs has worked three times for the pretend child: on the first day, a week later and after 15 days. See "Try Google Docs" in step 3.

**For a real child**, wait for all of these:

- Steps 1 to 9 have worked with the pretend child.
- Leftajar has limits, and you are happy with them.
- "Keep this" and "Lock this away" both work. **Keep this:** you have seen it work in step 8. **Lock this away** is tested on a Mac each time `npm run prove` runs. Do not try it on a laptop to see: it cannot be undone, and only the police step takes a picture out again.
- "Before a real child has an account", above, is done.
- **Each super administrator, alone,** has taken Leftajar off the pretend child ("Backing out", 1) and put it back with steps 4 and 7. Otherwise only one of you can stop the pictures.

Then follow the card.

## A new version of the server

The server is part of the integration, so this is how it is updated. Do it before the laptops, on another day. Laptops keep their pictures while Home Assistant restarts.

1. Make a backup in Home Assistant. It holds the picture key and the household, but no picture.
2. Copy the database and the pictures, with the server stopped, for a container called `homeassistant`:
   ```sh
   docker stop homeassistant
   docker cp homeassistant:/leftajar/data ~/leftajar-before
   docker start homeassistant
   ```
   The copy holds pictures and nothing deletes it. Keep it where only parents can open it, never in a folder of code, and remove it once the new server works.
3. In `leftajar/`:
   ```sh
   npm ci
   npm run build -w @leftajar/home-assistant
   docker exec homeassistant rm -rf /config/custom_components/leftajar
   docker cp home-assistant/dist/leftajar homeassistant:/config/custom_components/leftajar
   docker restart homeassistant
   ```
4. Open the parents' page and see a new picture arrive. If it does not come back, **Settings > Devices & services > Leftajar** says why.

**There is no going back to an older server.** It refuses to start on the newer database, on purpose: 0.2.2 makes it version 10, and the server of 0.2.1 refuses that. If a new one is bad, mend it and go forward. The only other way is the older server with the copy from step 2, and then everything that came after the copy is lost. You have a week before laptops lose pictures.

## A child's laptop: aim for ten minutes, allow twenty

For each child, on each laptop they use, and again after a reset. Do it in the daytime, and not on a school night. Talk to the child about it on an earlier day.

### The day before

Once for each child, in this order. The `child-1` address holds nothing until the first two are done, and nothing would install. For another child, read their own unit and folder, such as `Child 2` and `child-2`:

1. In `release/`, run `npm run promote -- child-1`. Then copy what is inside `staged` to Home Assistant: "Before you start", 5.
2. On your phone, on the home Wi-Fi, open the first child's address from the table at the top. You should see the extension ID and the version. If not, stop.
3. Add the child to the household. In Home Assistant open **Settings > Devices & services > Leftajar**, and choose **Reconfigure** from the menu with three dots. In the box called **The household (JSON)**, add a line to `children`:
   ```json
   { "childId": "child-1", "name": "Juniper", "updates": "child-1" }
   ```
   The `childId` is one of your own that is not the child's name, and `updates` is their folder of releases. Put a comma between two children. Do not rename a made-up child, and never change a `childId`: the pretend child's pictures and laptop would show under the real name. Saving it restarts the server by itself. The child should then show on your phone.
4. On `Child 1`, add the extension as in step 4, all of "The extension", with **their** update address in place of the trial one. That is the only thing to set there: the rest comes from `Leftajar`.
5. Make the account in `Child 1`, and look at its **Licenses**, as in step 3.

Then, for each laptop, do the start of step 5: the look at the sign-in screen, the space, and the update check, which can take longer than all the rest. If the laptop belongs to a parent, add the child's new account under **Limit who can sign in**.

### With the child, the laptop and your phone

Have the new account's password. Your phone must be on the home Wi-Fi and signed in to the family page. If a child's account owns the laptop, sign in to it for five minutes first, then sign out, and have the Family Link app open too.

| | Do | You should see |
|---|---|---|
| 1 | Sign out. Check that the Wi-Fi is on, and choose **Add Person**. If a box asks for a parent's code, type the one showing in Family Link, at once. At **Choose your setup** choose **For work** (or **For work or school**), not "For a child". Sign in as the child, typing the password yourself. **Unproven** | A message that the account is managed, then the desktop |
| 2 | Wait up to two minutes. Open nothing | "Set up Leftajar" opens by itself, with **no** "Server address" box |
| 3 | Press Ctrl+Shift+N | No private window |
| 4 | **Only on this child's first laptop:** open `chrome://policy` and find `ExtensionSettings`. Then close that tab | Their own update address, and `override_update_url` `true`. If not, stop: it would never update |
| 5 | Read the setup page out loud together. Say the lines below. Let them ask | |
| 6 | Phone: **Join a laptop** (or **Join another laptop**), under **this child's** name. Laptop: type a name for it, without a child's name in it, and the code | "This laptop has joined. It belongs to", and **the right name** |
| 7 | Open a page you both like. **Use it for two minutes**, then press **Done** on your phone | That page, under that child's name. The setup page itself is never pictured |
| 8 | Let the child press the Leftajar sign | The same picture |
| 9 | Settings > Privacy and security > Lock screen and sign-in: you type the password, and the child makes a PIN | A box for the PIN |

**Say, at 5:**

- "Press the sign any time to see what we see."
- "If you ever want to talk to someone who is not us, click the sign, then the Childline button. Or ring 0800 1111 from any phone. We will not ask you about gaps." Only if both parents mean to keep it. Leave out the button if you have changed the help line.
- "Lock the laptop when you leave it. Anyone who picks it up can see your pictures, and what they do goes in with yours."
- "If a page shouts at you, says you have won, or asks for a password, shut the lid and come and find us. You are not in trouble."
- "If Google asks for your birthday, do not fill it in. Leave the page there and get one of us."

**If twenty minutes have gone, or something is wrong and this does not mend it, sign out and stop.** The child uses their old account as before.

| Wrong | Do |
|---|---|
| 1: a screen offers to enrol, reset or powerwash the laptop | Go back. Nothing here needs it |
| 2: nothing opens | Open `chrome://policy`, choose **Reload policies**, and wait two more minutes. Then try another day |
| 2: a "Server address" box | Reload the page once. If it is still there, the family address is missing from the extension's settings on that unit. Do not type one in |
| 3: a private window opens | Sign out and in once. If it still opens, look on that child's unit for a setting that does not say **Inherited** |
| 6: the wrong name | Sign out at once. On your phone, under **Laptops**, choose **Cut off this laptop** for that entry. Sign in, wait for the **!** on the sign, and join again under the right name. Any picture already sent stays under the wrong name until its days are up |

The next day, look once at your phone for that day's pictures. Steps 8 and 9 are for the pretend child: do them again only for a different model of laptop.

### The password and the PIN

**Keep the new account's Google password yourself, and let the child use a PIN.** You type the password the first time, again before they choose the PIN, and whenever the laptop asks for it. If the child has learnt it, change it. The PIN is what protects them if the laptop is stolen: not a birthday, not written on the laptop or its case, and not known to a brother or sister. It has at least six digits, and easy ones such as 123456 are refused. After a few wrong tries the laptop makes them wait. Google says that a PIN signs in after a restart only on some Chromebooks, those with its H1 security chip. On others it only unlocks the screen, and you type the password after each restart. **Unproven:** try it on yours before you count on it.

**If the account disappears from the laptop,** ask before blaming. Anyone at the sign-in screen can remove a person with two presses and no password, and a nearly full laptop can do it too. A parent adds it back and joins Leftajar again, with step 5 and step 7. Files kept only on the laptop, and pictures not yet sent, are gone. Tell the child this beforehand.

### The old account

**If the child already has an account, keep it, but decide what it is for on the day they move.** It holds their work, games and photos. If it owns the laptop, it is also what keeps guest browsing off. Keep it supervised in Family Link too: if supervision ends, guest browsing can come back. Look for **Browse as Guest** after any change to it.

Leftajar does not run there, so a child who can use both has two lots of time. Choose one, on **every** laptop, and tell the child which and why. Do not delete the account, change its password, or take it out of the family group.

- **Close it, and a parent owns the laptop.** Copy out what they want to keep first, because its Android games, files and photos are shut in with it. As that parent, open **Manage other people** and take the old account off the list with the cross. That clears its files from this laptop. Close the page, open it again, and check that the name is not back.
- **Close it, and it owns the laptop.** Leave it there. In Family Link set its daily limit to zero, or the least it allows, on all seven days. Sign in to it with Wi-Fi on and wait until the screen locks. Then restart with Wi-Fi off and check that it is still shut. If the child has a tablet or phone, look at that too: the limit may reach it. **Unproven**: apps set to "Unlimited time" may still open.
- **Leave it a small limit,** and give that much less on the new account: 20 minutes there and 40 here, for example. Family Link counts each laptop by itself, so 20 minutes on two laptops is 40.

Do not rely on **Lock**: it can end overnight.

**A separate homework account is no longer needed,** because homework never uses fun time here. Keep it for the first two weeks, in case. Before you let it go, put every homework site it was used for on the list as **Homework**, and open each one on the laptop: the sign should say **Homework**. Then copy out what is wanted, then take it off each laptop, unless it owns the laptop. Do not delete it.

### The old documents

Only after the three tries in "Try Google Docs". Copy them first, with outside sharing on. When the copies are checked, and before everyday use, open **Apps > Google Workspace > Drive and Docs > Sharing settings > Sharing options**, choose `Child 1`, turn sharing outside **Off** and clear the box for receiving files from outside. It can take a day. If a teacher's link or form then fails, allow receiving again.

### House rules

**Put a sticker on the lid:** "This laptop takes pictures of the screen." Friends do not sign in here. If you do see a friend's private chat, close it, and ask before assuming who typed. A picture that should never have been taken can be deleted for good: `forget`, under "Jobs with no page yet".

## How often to look

By itself, Leftajar never rings your phone or sends you anything. If it stops, only somebody looking will find out, and each picture is deleted 7 days after it was taken, unless one of you pressed **Keep this**. **There is no backup.** If the computer at home breaks, every picture on it is lost, the kept ones too.

Put a repeating five minutes in both calendars, at least twice a week, with a name on each. Once a week, do it at the child's laptop, with them:

1. Open any ordinary page and wait two minutes. Click the Leftajar sign. You should see that page, taken just now.
2. Find the same picture on your phone. The laptop can show pictures that have not been sent yet, so only the phone proves that they arrive.

If there is no sign or no new picture, something may be wrong there, whatever your phone said before. Go through the list below. An app or web page opened in a window of its own never shows the sign, and a very narrow window may hide it, so look in an ordinary Chrome window.

**Home Assistant can ring your phone,** if you make the automation. These help, and none says what was on the screen:

| When this | It means |
|---|---|
| **Something to look at** turns on | A question, a call, or a child saying that something upset them. It does not say which |
| **Pictures failing** turns on | The laptop is there, and its pictures are not |
| **Last heard from** is days old, in term time | The laptop is shut, away, broken or without Leftajar |

Send it to the parents' phones only. It does not take the place of looking at the laptop.

## If you find something in a picture

**Print this. Nobody should have to look for it on the night.**

**Someone is being cruel, a stranger, or threats:** open the picture and press **Keep this**. It holds that time for two weeks, from all the child's laptops. Your child and the other parent see that you did. Tell the school if a pupil is involved. 999 if anyone is in danger now, otherwise 101. **If the worry is about somebody at home, do not press Keep.** Ring the police, or the NSPCC on 0808 800 5000, from another phone.

**A naked or sexual picture of anyone under 18,** your own child's included:

1. Stop looking, and press **Lock this away**. It cannot be undone.
2. Do not copy it, photograph it, print it or send it to anyone.
3. Ring the police that day: 999 if a child is in danger now, otherwise 101. Ask if it should be kept, collected or deleted.
4. Write down the time, the name, the reference and what they said.
5. Turn the laptop off and leave it off until they say. Do not reset it.
6. Tell your child they are not in trouble.

If the police say delete it, whoever runs Home Assistant uses `delete-locked`: "Jobs with no page yet". It asks for the name, reference and date you wrote down. Home keeps no new picture of that address until one of you presses **Picture it again**. On a video or search site that is every page of it, so the parent page says so each day.

## A laptop has gone quiet

A shut laptop and a broken one look the same from your phone. Use this when you know that it was used.

1. If your phone says "Cannot reach home", the fault is at home or with your phone, not the laptop. Put that right first. In Home Assistant, **Settings > Devices & services > Leftajar** says if it could not start.
2. On the home Wi-Fi, open an ordinary page on the laptop and wait two minutes. If your phone says "Still to arrive" under **Laptops**, wait until that has gone: the oldest pictures are sent first.
3. A new picture on your phone means it works **now**. If "No word" is still in the strip at a time when it was used at home, it had stopped. Write down when.
4. Still nothing? Look for the sign on the laptop.
   - **No sign:** is this the right account? If so, Leftajar has gone. Check its row in the Admin console, then go through "Check the policies arrived" again.
   - **A "!":** click it. If it asks for a code, do "Join the laptop" again, with a new code for the same child. If it opens the child's pictures instead, Leftajar is running but its pictures fail. The laptop may be full, so do the next line. Then right-click the sign, choose **Options**, and open **Notes for a grown-up**, at the bottom.
     If it began on the day of a new version, see "A bad version".
   - **"Pictures are on":** check that the laptop's clock is right, and that Settings > System preferences > Storage management shows room. If it is nearly full, make room first: a full Chromebook can delete the account of somebody who is signed out. Then sign out and in. **Unproven** on a real Chromebook.
5. **Was it forced off, or did the battery run flat, soon after a new version?** The new files can be lost. Chrome should notice when the child signs in and fetch Leftajar again by itself, still joined. It needs the internet and our update address for that, and until then there are no pictures and no limits. Leave it signed in and online for half an hour. If that does not mend it, send out a newer version. **Unproven** on a real Chromebook.
6. Do **not** remove the extension or the child from the laptop. That deletes pictures still waiting.

| The note says | Likely cause |
|---|---|
| Taking screenshots has been disabled | The **Screenshot** setting in step 4, or the same setting made for a group this user is in |
| Either the '<all_urls>' or 'activeTab' permission is required | Leftajar was not force-installed, or this version is faulty. Check `installation_mode` at `chrome://policy` |

It is far more often our fault or an accident than anything the child did. Start there, with them.

## After Chrome updates

About every four weeks each laptop gets a new Chrome when it restarts. We cannot hold it back, and it could stop Leftajar. With more than one laptop, one can give an early warning. When a laptop offers an update:

1. Restart **one** laptop first, and sign in as the person who uses Leftajar.
2. Open a Google document with a comment on it: one for each child, shared only with that child. In it, each parent sets **Tools > Notification settings** to **None** for comments, or Google may email the word first. Type a silly word as a reply to the comment, and tell nobody. Wait three minutes, moving the pointer now and then. Then open a school site in a window beside it and wait three more.
3. Somebody who has not seen the word reads it from their phone, under the right child. If it is an old word, black, or too small to read, the pictures are not working. They should also see a new picture **of both** windows. On the laptop, the sign should not say "No pictures of this page" on either. Under **Laptops**, the line **Chrome** should show a new number.
4. If so, restart any others.

A flat battery or a child's restart can beat you to it. Do the check then instead.

**If pictures do not come:** leave any other laptop alone if you can. Do not run `npm run undo`, because an older Leftajar meets the same new Chrome. Restarting again will probably not help either. Leftajar needs mending, and the laptop is still safe to use for homework.

**If pictures stopped on some other day,** look at the line **Chrome**. A number first seen that day points to Chrome. If it did not change, look elsewhere first. Google can also change Chrome from afar without a new number.

**After each Chrome update,** also open `chrome://policy` on the pretend child's laptop and choose **Reload policies**. Check it against step 4, or your photographs, row by row. Every setting you set should be there, with its value and **OK**.

- **A row is missing, or says Unknown policy:** Google may have dropped that setting, and it may give no warning first. Do not restart any other laptop until somebody has looked.
- **A row says Deprecated:** it still works. Tell whoever looks after Leftajar this week.

Then check that a private window cannot be opened, and that **End process** is grey in the task manager. A setting can be there and no longer work.

## Before a trip

**The day before.** Leave the laptop open and signed in on the home Wi-Fi until your page no longer says "Still to arrive" for it, and Version says "the newest". Send out no new version in the last few days before you go: a bad one could not be put right until you are home.

**Set up codes, if the laptop has limits.** From version 0.2. A code from 1Password gives fun time with no internet at all, such as on a plane. Do this at home, a day or more before you go:

1. On your page, under **Limits and sites**, press **Set up codes** for that laptop. Choose how much fun one code gives. It is 1 hour unless you change it.
2. Copy the key. In 1Password, edit or make an item, add a **one-time password**, and paste it in. Share the item with the other parent. The key is shown only this once.
3. Type the code that 1Password shows into the page, to check it.
4. Leave the laptop on until your page no longer says "Not on the laptop yet". If it says that the laptop must update first, leave it on at home: it updates by itself. Then use up one code on the laptop, to see it work.

On the plane, the child opens a page that is shut, or presses the Leftajar button. There is a box for a code there. Read them the six numbers. Fun opens at once, for the time you chose, even after bedtime or a **Stop fun** pressed earlier, and the laptop says how much it gave. Each code works once. A second one adds the same again. A code never opens a site you have closed. Once home, your page lists the codes that were used.

- **If a code is refused,** wait for the next one. Keep your phone's time on automatic: if you set it by hand, 1Password shows the wrong codes. The laptop may be up to 10 minutes slow or 2 minutes fast. The refusal says what time the laptop thinks it is at home. If that is wrong, codes will not work until it has been home again.
- **After two wrong codes** the laptop makes the child wait: 1 minute at first, and up to 15.
- **The time zone does not matter to the codes.** Limits go by the time at home, wherever you are. In New York, a bedtime of 19:00 comes at 14:00.
- **Stop fun ends a code that is running,** if you press it after the code was used and the laptop can hear from home. The rest of that code is lost, even if you stopped fun for only a while. A stop you pressed before the code goes on again when the code ends. If the two come within a few minutes of each other, the laptop's clock may put them in the wrong order. Then press **Stop fun** again, or read out the next code.
- **If the key gets out,** press **Make a new secret** at home. The old one stops when the laptop hears.
- If the laptop was shut off with "This laptop is not set up yet", or Leftajar is not answering, no code helps.

**What can be watched or played with no internet.** Try each one at home with the Wi-Fi off. All of this is **unproven** on a real Chromebook.

| What | With the settings in step 4 |
|---|---|
| A film kept in Leftajar | Works, with a code. It uses fun time and shuts at bedtime, like a game. Films saved as `.mp4`, `.mkv` and `.webm` play in Chrome's own player. VLC's engine plays what that cannot, such as an `.avi`, or one with Dolby sound. It is another project's program, so it runs in a page with none of Leftajar's access and no way to the internet |
| A film left in Files | **It needs no code, is not counted, and Leftajar cannot close it, even at bedtime.** Chrome's Gallery plays it, and so does the preview in Files |
| A web game that keeps itself on the laptop | Works, with a code. Few do. A streamed game, such as on Luna, never can |
| YouTube downloads | Google offers them in Chrome with YouTube Premium. Nobody has tried it on a managed account |
| Netflix, Disney+ and Prime Video downloads | No. They need the Android apps, which are off. Leftajar cannot limit or picture those |
| VLC | No. It is an Android app, and those are off. Use **Films on this laptop**. If you allowed VLC, Leftajar could not limit it, picture it or close it at bedtime |
| Google Docs, Slides and Sheets | If offline use is turned on for the account and the file. Google's own offline extension may be blocked by step 4 |

**To keep a film in Leftajar,** open **Films on this laptop** at the foot of My time. Open the film, for subtitles together with its `.srt` file, and press **Keep this film in Leftajar**. You can start from Files too: choose **Open**, then **Leftajar**. The laptop asks once whether that is all right, in a box that can be partly off the left of the screen. Press **Open**. When the film is kept, **delete the one in Files**, and empty the Trash there. Nothing else on the laptop can open the kept one. Try each film once at home.

The pictures leave Leftajar's own pages out, so your page does not show which film was watched. It does count the fun time.

**While you are away.** Unless your Home Assistant opens from outside, no pictures reach home, even on good Wi-Fi, and your own page does not open. The laptop saves the pictures, and the child can see the newest 30 minutes of them there. A child who has never signed in on that laptop needs the internet the first time.

**A week or longer?** The first days' pictures will go, and your page will not mention them. That is the promise made to the children: 7 days from when they were taken, then deleted. Tell the child so. One exception: if the laptop was off for more than three days while away, it cannot tell that from a changed clock. Pictures already waiting can then stay on it for up to 7 more days of the clock, or until it is home. If you want to talk about something, look at the laptop together while you are away.

**Back home.** Plug the laptop in, sign in as the child, and leave the lid open on the home Wi-Fi until "Still to arrive" has gone. Allow about 20 minutes after a week of ordinary use. Older days fill in first and today comes last. That same evening, look at the oldest day first: it is the next to go.

## A bad version

Homework goes on working, and pictures wait on the laptop for up to 7 days. **Morning is fine.**

**So that it is rare**

- Before you give a version to a child, somebody must really have used it on the trial laptop for half an hour, and it should have been there a day. `npm run status` says since when. On your phone the trial laptop should show the new number and new pictures. A version that mends a fault may skip the day.
- Send it on a Saturday morning, to one child first. Never from Sunday evening to Thursday.
- Never change the server and the extension on the same day.
- Only this computer can take a version back. Tell the other parent so.

**If it happens**

1. Look at your phone. Did the trouble start with a new version, and is it one laptop or both? If the server is the trouble, stop here and leave it until morning. **Never put the old server back:** one from before "Keep this" refuses to start, and any older one may.
2. In `release/`, run `npm run undo -- 0.1.0`, with the number of **the version just before** the bad one, then give the passphrase. Name no child, and everyone on the bad one goes back. An undo brings back every fault mended since, so never go back past a mend that protects a child. Send a mended version instead.
3. If it says `REFUSED` or `NOT FINISHED`, run `npm run status`. If the new number is there, run `npm run restage` and go on.
4. Copy what is inside `staged` to Home Assistant, over what is there. Take nothing away first: that can make it slower.
5. When the child has finished, save anything typed outside Google Docs, then **sign out and in on the laptop**. You can also leave it alone. If "Last heard from" is still moving, it should mend itself within about an hour, or sooner if you lock the screen for ten seconds. If not, Chrome looks by itself about every five hours.
6. It is mended when your phone shows the new number **and** a new picture. Not before. The words "not the newest" can also mean that the new version is there and cannot start.

**Once Leftajar has limits,** going back to a version without them takes every limit away. Tell the other parent and the child first. The child uses their old account, with Family Link, until it is mended.

Take Leftajar off in Google Admin ("Backing out", 1) only if all of that fails. Pictures still waiting on the laptop go with it, and it must join again.

## The day the limits start

Do this on the day you save the first limits for a real child, with the child there.

1. **Decide whether joining is a must.** Anybody can take an account off a laptop from the sign-in screen, with no password. Added again, it is a fresh copy that has joined nobody, and it has no limits. To close that, open the Leftajar row in that child's unit only, and change **Policy for extensions** to this:
   ```json
   { "serverUrl": { "Value": "https://leftajar.example.com" }, "mustJoin": { "Value": true } }
   ```
   From then on, a laptop that has not joined shuts fun and says "This laptop is not set up yet". Google's own homework pages, search, sign-in and help sites stay open. **Homework sites on your own list stay shut until you join it**, on the home Wi-Fi. A laptop that has joined does not change. **Unproven** on a Chromebook.
2. **List the games.** On the parent page, open the list of sites. Put every game you know on it as **Fun**. Or, for a site that is on no list yet, press **Put on a list** beside it under **Time that counted**. **Fun from now, today** does it for one day. Neither changes minutes already counted. Luna and YouTube are there from the start. A game on no list has the free minutes first, and can be opened again with "I still need this page" after fun has shut.
3. **Look at each one on the laptop.** The sign should say **Fun time**. If it says **Free time**, the game lives at another address: list that one too.
4. **Settle the old account, and the homework account if there is one.** A child who can use both has two lots of time. See "The old account".

What the first limits leave open, so that nobody is surprised:

| What | Then |
|---|---|
| A page you have not listed | The free minutes come on top of fun. 60 of fun and 45 free is up to 105 minutes of games on sites you have not listed |
| "I still need this page" | It opens that one site after fun has ended, also after **Stop fun**, for as long as it is used. It cannot open a site you listed as **Fun**. The parent page says that it was pressed |
| YouTube as **Fun, at times school** | "For school" opens one video at a time. As plain **Fun** it has no button, and you open a teacher's video when asked |
| Google Docs, Slides and Drive | Always homework, even with a film inside. The pictures show it |
| Small games inside Google Search | Free, and not counted. The pictures show them |

If homework on a site you have not listed has used fun time, the child's card says how many minutes went that way. Press **Give back** beside it, under **Time that counted**, and the minutes come back. Put the site on the list as **Homework** and it never happens again there. If "I still need this page" is used to play after you have talked about it, list that site as **Fun**.

## Jobs with no page yet

A few things have no button. They are done by a small program beside the server, inside Home Assistant's container. In a terminal on the computer that runs it, paste this once. It takes the container to be called `homeassistant`, and the pictures to be at `/leftajar`:

```sh
leftajar() { docker exec homeassistant sh /config/custom_components/leftajar/admin.sh /leftajar "$@"; }
```

On Kubernetes put `kubectl exec <pod> --` in place of `docker exec homeassistant`. Leftajar must be running. Then:

```sh
leftajar laptops                 # every laptop and its id, removed ones too
leftajar remove-laptop <id>      # when the parents' page is down. Otherwise use Cut off this laptop
leftajar record                  # who looked at what, and when
leftajar forget <childId> 2026-12-08T17:05 2026-12-08T17:15    # deletes those pictures for good
leftajar locked                  # what is locked away, never the pictures
leftajar delete-locked <id> "<who>" "<reference>" 2026-12-08   # only once the police have said so
```

The `childId` is in the household: **Settings > Devices & services > Leftajar > Reconfigure**. `server/README.md` says what each one does and does not do.

## The help line on the child's pages

Unless you say otherwise, the child's pages name Childline, with its number: beside their pictures, and on what they see when a page or a call is shut. You choose what they say instead. It is one setting for the whole home, and it needs 0.2.3 or later on the server.

Open **Settings > Devices & services > Leftajar > Reconfigure**. In **The household (JSON)**, add a line beside `"keptDays"`:

```json
"helpLine": "none",
```

| `helpLine` | The child's pages show |
|---|---|
| Left out, or `"childline"` | Childline, its number and a link |
| `"none"` | Nobody |
| Any other words, such as `"Ring Auntie Sam"` | Those words, up to 300 letters |

Saving it restarts the server, and the laptops change within a minute or two. A laptop on 0.2.2 or older goes on naming Childline until it has its update.

**It changes only what those pages say.** Childline and the other help sites still open when fun is shut, and are still never pictured. **Something on a call upset me** still tells you. With `"none"`, no page of the child's says that help sites always open, so tell them yourself.

**A server from before 0.2.3 will not start with `helpLine` in the household.** Take it out first if you ever bring one back.

## Messages in Google documents

**Off for every child until you turn it on, and not yet tried in a real Google document.** When it is on, the laptop copies the comments that show beside a Google document as each picture is taken. Your page lists them, and you can search the days you keep. The child sees the same list and every search.

1. Tell the child first. The list on their own page already says that you may turn it on.
2. Check that their laptop is on 0.2.2 or later, and that the child has limits. The laptop tells the child about messages in the same way as it tells them about fun time, so without limits nothing is copied.
3. Open **Settings > Devices & services > Leftajar > Reconfigure**. In **The household (JSON)**, add `"copyMessages": true` to that child's line, with a comma before it:
   ```json
   { "childId": "child-1", "name": "Juniper", "updates": "child-1", "copyMessages": true }
   ```
4. Saving it restarts the server. "What this laptop does" on the child's own page then says that grown-ups can read and search the comments. The laptop also says so once, over a page the child has in front of them. **Nothing is copied until it has.**

To turn it off, change `true` to `false`. The copied comments are then deleted within the hour. The pictures stay for their usual days. A picture you keep for longer does not keep its comments.

**A server from before 0.2.2 will not start with `copyMessages` in the household.** If you ever bring one back, such as from a backup, take the word out of every child's line first. It will not open the newer database either: see "A new version of the server".

## Backing out

Stop at whichever is enough.

1. **Stop the pictures.** To stop them at once, **sign the pretend child out**. Then in the Admin console, `Trial`, choose the Leftajar row, set **Installation policy** to **Block, uninstall from Chrome**, and save. If you find only **Remove** or **Block**, use that: by Chrome's source it should come off too. Wait five minutes, sign in once more with Wi-Fi on, choose **Reload policies** on `chrome://policy`, and look at `chrome://extensions`. If Leftajar is still there, sign out and try again later: Google allows itself 24 hours. Pictures still waiting on that laptop go with it. **Unproven.** For a real child, do the same on that child's own unit. Turning the server off does not stop them, nor does taking Leftajar out of Home Assistant: laptops go on taking pictures, and send up to seven days of them when it is back.
2. **Take the pretend child off the laptop.** At the sign-in screen, open the menu beside **the pretend child's name**, check the name again, and choose **Remove account** twice. Use the touchpad only. This clears that person's files on this laptop only. Do not do it to anybody else.
3. **Lock the pretend account.** Directory > Users > Suspend. It can be undone. A suspended account still costs money if it has a paid licence, so look at its **Licenses** first: there should be only Cloud Identity Free. When you are sure you have finished with the pretend child, delete that account, and only that one.
4. **Turn automatic licensing back on** only if you relied on it, and only after looking at `Leftajar` in **Billing > License settings**. It must say **Off** and that it overrides the setting above. Otherwise every account in it can be given a paid licence, and Google does not let you take an automatic one away from one person. Look at **Billing** the next day.

The child then signs in as before, with Family Link as before. If you closed the old account or cut its time, put that back in Family Link first. No wipe is needed for any of this.

## If Google shuts an account, or Leftajar vanishes from a laptop

Nothing here is the child's fault. Say so first.

1. **Tonight:** sign the child in to their **old account**, and put Family Link's limits back to normal. Do not wipe the laptop, and **do not remove the managed person from it**: files in Downloads are still inside, and perhaps pictures not yet sent.
2. **Find out which it is.** In the Admin console open **Directory > Users**, choose the child, and read the reason at the top of the page.

   | You see | Do |
   |---|---|
   | Suspended, "underage" | **You have 30 days, and then it is deleted.** Do step 3 today. Do not enter a false birthday. If you pay for Google Workspace, ask Google through that: Cloud Identity Free has no support |
   | Suspended, "didn't follow Google Terms of Service" | Google says it cannot be restored. Try step 3 today, then use the last homework copy |
   | Suspended, anything else | Change the password, then choose **Reactivate** if it is offered |
   | The user is fine | Look at **Devices > Chrome > Apps & extensions** for that child's unit. If the Leftajar row has gone, put it back as in step 4 of this guide. Look too that the child is still in the right unit. Then choose **Reload policies** on the laptop, and join it again if it asks |
   | You cannot get into the console | Ask the other administrator |

3. **If the account is suspended, save the homework today.** In the Admin console open **Apps > Google Workspace > Drive and Docs > Transfer ownership**, and move the child's files to a parent's account in this organisation. It works only until the account is deleted, and can take a day and a half. It leaves out files in the bin. Then sign in as that parent and download a copy. If it is refused, use the last homework copy.
4. **Tell both parents** that this laptop has no Leftajar until it is mended.
5. **Not mended in a week?** Stay on Family Link. That is a good answer, not a failure.

## Cut a laptop off

Each joined laptop holds a secret. Whoever has it, and is on your Wi-Fi, can see that child's kept pictures from every laptop and send false ones. It never runs out by itself. It opens nothing of another child's, or yours.

**Cut the laptop off if** it is lost, wiped, sold or replaced, if step 4's certificate and URL blocking rows were set after it joined, or if you think somebody is pretending to be it. On the parent page, under **Laptops**, choose **Cut off this laptop**. If more than one child used it, do it under each name. If the page is down, use `remove-laptop`: "Jobs with no page yet". The secret stops at once. The pictures already sent stay until their days are up, any false ones too.

**To use the same laptop again,** do not wipe it. Wait for the **!** on the sign, then do step 7 with a new code for the same child. Pictures waiting on it are kept, but can take a day to arrive. A wiped laptop joins as a new one, so cut off its old entry.

**A picture is a good clue, not proof.** If a child says it was not them, believe that it is possible. Cut the laptop off first, and talk second.

## If a passphrase may be known, or a parent's phone is lost

Do all of it, in order. A new passphrase alone does not stop a laptop that a stranger has joined, and that laptop can see the child's pictures.

1. Give that parent a new passphrase. In Home Assistant open **Settings > Devices & services > Leftajar**, choose **Reconfigure** from the menu with three dots, and type their name and the new passphrase. They are now signed out of the parents' page everywhere. **Then change their Home Assistant password too,** and sign out its other devices, because that login opens the pictures as well.
2. Wait ten minutes, so that any joining code already made has run out.
3. On the parent page, cut off any laptop you cannot point to. If in doubt, cut them all off and join your own again, each to the same child. Pictures waiting on your own laptops are kept.
4. Read `leftajar record`: "Jobs with no page yet". It says who signed in, which days a parent opened, and which laptops joined or were cut off, and when.

"Too many tries" when you have made none may be somebody else guessing. Wait ten minutes and try again.

## If a laptop is stolen

Leftajar is not theft protection. It cannot find, lock or wipe a laptop, and a thief can wipe and sell it. What you can do is shut the thief out of the child's accounts. Do these in order. The first three can be done from a phone anywhere.

1. **If the child still has a Family Link account on it:** in the Family Link app choose the child, **Screen time**, then **Lock** under that laptop. Then change that account's password. A laptop that is offline probably will not lock until it is back online.
2. **Shut the thief out of the managed account.** In the Admin console open **Directory > Users** and the child. Reset the password, then choose **Security > Sign-in cookies > Reset**. Do both. If it was open and you have only a minute, **Suspend** the user instead. That shuts the child out everywhere too, so afterwards reset the password and restore them. Then change the password of every other account used on that laptop, yours as well if you own it, and tell the school about the school account.
3. **If it might have been open or unlocked:** in **Devices > Chrome > Settings > Users & browsers**, on the child's unit, set **Google online unlock frequency** to `0`. If the child's Google password can open this laptop, the next lock should then want the new password and not the PIN. The laptop must be awake and online to hear of it. It affects the child's other laptop too, so choose **Inherit** again afterwards, and expect that laptop to ask for Google once more.
4. **Cut it off in Leftajar.** On the parent page, under **Laptops**, choose **Cut off this laptop**. If more than one child used it, do it under each name. If the page is down, use `remove-laptop`: "Jobs with no page yet". This can wait until you are home, as long as your Home Assistant cannot be reached from outside. It protects what is on the server. Pictures not yet sent stay on the laptop.
5. **See where it was last.** In the child's Google Account open **Security & sign-in > Your devices > Manage all devices**. It shows when the laptop last spoke to Google, and roughly where. Give that to the police. **Do not go there yourself.**
6. **Report it** with the serial number. Ring 999 only if it is happening now or somebody is in danger, otherwise 101 or online. Tell the insurer. Mark it stolen on Immobilise if you registered it.
7. **If it was open:** change the home Wi-Fi password, and any passwords saved in the child's Chrome.
8. **Tell the child it is not their fault.** Somebody may have seen their pictures and messages. Warn friends about odd ones.

**If it comes back,** the police first if they want it. Then reset it (Powerwash). **This is the one time to do that**, because somebody else has had the machine. It clears everybody off that laptop, and any file kept only there is gone, from the old accounts too. The accounts themselves are safe. Whoever signs in first afterwards owns the laptop, so that should be a parent, who turns guest browsing off. Then add the child and join it as new. Do not just open it at home: up to a week of the thief's browsing could arrive as the child's. A laptop left at school or on a bus, and found locked or shut down, needs none of this: carry on, or join it again if you cut it off, and the child's own missing minutes arrive.

**If you ever signed in to the parent page on it,** do "If a passphrase may be known" as well.

**Unproven:** how fast steps 1 to 3 reach a laptop that is already open, and whether they reach it at all.

## If the signing key may be stolen

**Not yet rehearsed on a laptop.** Do not use `undo`. It cannot cure this, and may refuse.

- **A stranger has only the key,** and cannot reach the server or Google Admin: do steps 4 to 6 within a few days.
- **This computer may be infected:** do all of it now, from a different computer.

1. **Take Leftajar off.** In Google Admin, on every unit that has it, change the Leftajar row from Force install to **Block, uninstall from Chrome**. On each laptop open `chrome://policy`, choose **Reload policies**, then look at `chrome://extensions`: it must be gone or off. Do not wait for it to happen by itself, which could take a day. If you cannot reach a laptop, tell the child not to use it. Once Leftajar has limits, the child uses their old account, with Family Link, until step 6.
2. **Shut the update address.** In Home Assistant open **Settings > Devices & services > Leftajar** and choose **Disable** from the menu with three dots. The parents' page goes too. Turn it on again at step 5.
3. **Change what a thief could use.**
   - For each child: a new Google password. Then Directory > Users > the child > Security > Sign-in cookies > **Reset**, and sign them out of the laptop by hand. In their Google account, remove connected apps and mail forwarding you do not know. New passwords for other sites they used in Chrome.
   - If the computer was infected: the parents' Google passwords, a look through the list of admins, and new passwords for Home Assistant, the computer it runs on, whoever looks after your domain name, and GitHub.
   - Tell the children what happened. It is not their fault.
4. **Make a new key, on a clean computer.** Start from the offline copy of the project, and read every change made since it: the infected computer's copy may be poisoned too. In `release/`, make a folder `retired` and move `history.json`, `kept` and `staged` into it. Never delete them. Then do "Before you start", 2, again, with a key file name never used before. `npm run release` starts a new history.
5. **Clear the old laptops.** On the parent page choose **Cut off this laptop** for each. Take everything out of the releases folder before copying in the new `staged`. New passphrases for the parents. If the picture key may be known too, no command changes it. Either let the stored pictures run out their days with nobody able to reach the server, or clear them all and start with a new picture key: take Leftajar out of Home Assistant, empty its folder of pictures, and add it again with **Start afresh**.
6. **Put the new one on.** In Google Admin, a new row with the new ID, as in step 4 of this guide. **Leave the old ID blocked for ever.** Join each laptop again.

**What it costs:** pictures still waiting on the laptops, and every laptop's place. The children's accounts and files are not touched.

## Proven, and not

**Seen working in a ChromeOS test machine** (Chrome 160, a made-up managed user, Leftajar signed with a throwaway key, 22 December 2026). The fixes made after that run have not been in the machine.

- It installs by policy, pinned, with its settings, and with no wipe and no enrolment. The user cannot turn it off or remove it.
- Joining with a code, then a picture of both windows every minute: 99 minutes in a row, across three updates and a dead server.
- It updates by itself within two and a half minutes of a new version being published, in the middle of use, and stays joined. An undo arrives the same way. **Since then** the program keeps itself awake while the laptop is in use, so a busy child can hold an update back for up to an hour. That has not been in the machine.
- Locking, signing out and in, and six minutes without the server: nothing was lost.
- Four minutes asleep became "Not in use". The machine's whole screen then froze and it restarted itself. We do not know why, so sleep still needs a real Chromebook.
- With `override_update_url` on, updates came from our address. With it off, an earlier test extension, not this one, got no update. That fits what Google writes, and is why step 4 insists on it.

**Seen working on a Mac** (`npm run prove`: the real servers and the signed Leftajar package in desktop Chromium, made-up pages, 28 December 2026):

- Joining with a code, pictures arriving each minute, two windows side by side, and the parent and child seeing the same day in the same words.
- The server killed for three minutes, then nothing missing. A help site left "Not pictured" and no other trace.
- Version 0.1.1 carrying on from 0.1.0, still joined. The files were swapped by hand there: only a laptop with the policy can show Chrome doing it.

**Seen working on a real Chromebook** (a Family Link child's laptop, ChromeOS 158, a free managed account, 29 December 2026, one sitting of about a quarter of an hour):

- The managed account was added with a parent's code and **For work**, with no wipe and no offer to enrol.
- The Admin console sent the values in step 4. Leftajar 0.1.0 installed by itself, pinned, with its address. Its switch would not move and there was no Remove button.
- Joining with a code, then readable pictures, two windows side by side among them. Childline was left "Not pictured", with no name. **Keep this** worked, and the child's page said so.
- **Lock this away**, on a harmless picture: neither parent nor child could open it again, and asking the server for it directly was refused. The child's page said only that some pictures are put away. The same page, open again for two minutes, was left "Not pictured". Deleting it with `delete-locked` was not tried.
- Refused: another extension from the Chrome Web Store, a private window, developer tools, crosh, `chrome://set-time`, `chrome://net-export`, a `data:` page and the dinosaur game. **End task** was grey for Leftajar.

**Seen working on the same Chromebook** (version 0.2.0, a pretend child, the night of 29 to 30 December 2026):

- It updated itself from 0.1.0, about six minutes after the new version was offered. Nothing asked about the new permission.
- Fun time was counted, with the sign and its minutes. A page on no list closed when its free time ran out.
- A film filling the screen got its warning over the top, and closed when fun ran out.
- Asking for more time, and getting it. **I still need this page** gave the page back as homework.
- Bedtime covered every page, a Google document too, said why, and kept what was there. Homework stayed open when only fun had shut.
- An address of a Google Meet call, with nobody in it, was not pictured, and the parents' page gave the service and the time. "Something on a call upset me" reached one parent within seconds.
- Leftajar's server moved into Home Assistant, at the same address. The laptop was heard within a minute, with nothing done on it, and pictures and minutes went on.

**Seen working on the same Chromebook** (version 0.2.2, its server in Home Assistant, a pretend child, the same night):

- It updated itself from 0.2.0, two minutes after the new version was offered.
- A one-time code, with the Wi-Fi off: a wrong one was refused, and a right one gave an hour. The code came from a throwaway key, not from 1Password.
- **Fun stopped for today**, pressed in Home Assistant, closed a game within 9 seconds, even while a code ran. **Give 15 more minutes** showed on the laptop within about 12 seconds.
- A closed site was also shut when seen through an archive. A translated Childline page was left alone.
- Fun time given back from the parents' page arrived.

**Seen working on the same Chromebook** (version 0.2.3, the same morning):

- It updated itself from 0.2.2, once a document with typed words in it was closed.
- A code used after **Stop fun** gave its hour and no more. A code used after **Stop fun in 5 min** kept fun open.
- A wrong code, and the same code twice, were refused.
- The print window showed no strip of ours, and only the cover of a page that is shut.
- With `"helpLine": "none"`, the child's pages named nobody.

**Seen working in Home Assistant** (2026.12.4 in Docker, by a test that GitHub runs too): joining, pictures, updates, every control and action, an automation giving time, and a child's login and another administrator being refused the pictures and the controls.

**Unproven on a real Chromebook:**

- The rest of the Admin console: steps 1 to 3 in full, and "Before a real child has an account".
- Everything in "If Google shuts an account": what the laptop and the console show, and whether files can be moved out of an account that Google itself suspended.
- Google Docs on a free account: whether it has any storage, and still has it a week and 15 days later.
- Settings on `Leftajar` reaching a child's unit, together with the extension's own row there. And the ten minutes: nobody has timed it.
- Leftajar itself running for days: sleep, lid, low memory, a full disk, and the pictures of two screens or Android apps.
- Taking back a version that cannot start: that signing out and in cures it, and that locking the screen is quicker.
- A real power cut at the server. Only the program was killed in the test above, which is gentler.
- The power cut soon after an update. It mends itself on the test machine with Chrome's file checks on (`docs/TESTED-ON-CHROMEOS.md`).
- An update after a night asleep, and Chrome's own check for one, about every five hours, with no word from our server.
- Signing out and in to get an update that Chrome has put off.
- The licensing steps and the **Override**.
- Pictures of real, signed-in Google pages, and of games streamed as video. Chrome's code gives no reason why not. 
- What a controller or a real streamed game does when fun ends.
- Paper out of a printer. Only the print window was looked at.
- A closed site seen through a translator.
- Messages in Google documents: not in a real signed-in document either.
- The other controls in Home Assistant, such as the call switches, with a real Chromebook listening.
- Codes made by the real 1Password app, and everything in the table of what works with no internet. The steps to try, with films kept in Leftajar among them, are in `docs/PLANE-TEST-PLAN.md`.
- Calls, on a real Chromebook: that Meet, Teams and Zoom are left out and told of, and that a call that is not allowed closes.
- What the pictures cost in battery and smoothness. Our sums say 1% to 3% more battery with one window.
- That a second Google account is refused inside the managed one, and that a school account opens there if you leave that setting open.
- Turning Chat, Gemini and the extra Google services off, and what that does to an ordinary day.
- The settings for saved files (`file://*`), `javascript://*` and `view-source:*`, with Leftajar beside them, and whether `data://*` leaves holes in school pages. Nobody knows whether `chrome://net-export`, which is refused, would really have shown the secret.
- The clock page that Settings opens in its own small window. Only the one in a tab was seen to be blocked.
- The PIN: at the sign-in screen after a restart, how often the laptop still asks for the password, and that weak ones are refused.
- The lock when the lid shuts or the laptop sleeps, and one child's managed account being refused inside the other's. Google says a shut lid does not lock a laptop that is using an outside screen.
- The certificate setting, the adult-site filter, the AI setting, and the settings for bad pages and downloads, on this kind of account. That the filter leaves help sites alone, and that homework files still download.
- Keeping browsing history out of the Google account: whether the console offers it for ChromeOS, and whether it works.
- Whether a child can remove their account and get back in without you.
- That a daily limit of zero in Family Link shuts the old account on a laptop and nothing else, and that it stays shut.
- What the steps in "If a laptop is stolen" do to a laptop that is open or locked at the time.
- Whether **Powerwash** shows in this account's Settings, and whether **Remove account** asks for a password. Look at the first. Do not press either on a laptop that matters.
- That **Block, uninstall from Chrome** takes the extension off cleanly, and that removing the person leaves everyone else's files alone. Both are how Google describes it.
- A powerwash by a child. Nothing here stops one, and afterwards the laptop would not have Leftajar until someone signs in with the managed account.
