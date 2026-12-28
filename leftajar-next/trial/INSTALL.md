# Putting Leftajar on a Chromebook

**This is the guide of the unfinished 0.2 trial, kept as a record. It lacks later lock-down steps. To set up a Chromebook, use [the current guide](../../leftajar/INSTALL.md).**

For the parent who runs the Google Admin console. Do the steps in order, and stop at any "you should see" that you do not see.

- **Nothing here wipes a laptop or deletes an account.** The children's accounts stay exactly as they are.
- **Start with a pretend child.** Family Link does not follow a managed account. Leftajar's own limits do nothing until a parent saves some on the parent page.
- **Unproven** marks what nobody has yet seen on a real Chromebook. The full list is at the end.

Menu names were checked on 22 December 2026 where Google's pages could be opened. The ones for adding an extension from a custom address, above all **Deployment settings > Update URL**, come from a search summary and other companies' guides, not from Google's own page. The names in `code` are Google's fixed policy names: if a menu has moved, search the settings page and trust `chrome://policy` on the laptop.

| | |
|---|---|
| Extension ID | `ofkeiennfipdnckpebcdbkpaenmepclm` |
| Trial update address | `https://leftajar.example.com/update/trial/update.xml` |
| First child's | `https://leftajar.example.com/update/child-1/update.xml` |
| Any other child's | The same, with their own folder in place of `child-1`, such as `child-2` |
| Family address | The private address of the family server, `FAMILY_HOST` in `deploy/addresses.env`. Written below as `https://FAMILY_HOST` |

## Before you start

1. **Agree the update address.** `baseAddress` in `release/settings.json` is `https://leftajar.example.com`, and `UPDATE_HOST` in `deploy/addresses.env` must be the same name. The first release fixes it for good.
2. **Back up the signing key now.** Put `~/.config/leftajar/signing.pem` in a password manager as a file. Whoever has it can put code on the laptops. If it is lost, Leftajar must start again as a different extension: every laptop joins again, and pictures not yet sent are lost.
3. **List the names that must never be published.** Make `~/.config/leftajar/never-ship.txt`, one on each line: the children, the parents, any nicknames, and **the family address** without `https://`. A release refuses to run without the file. It knows the update address already, but only this list can tell it about the family one.
4. **Make the first release.** In `leftajar/`:
   ```sh
   cd release
   npm run release
   ```
   You should see `Version 0.1.0 is ready for: trial`. If you see `REFUSED`, it says why and has changed nothing.
5. **Put both servers up.** Follow `deploy/README.md`. Set them up with a made-up child in the household file whose `updates` is `trial`. Copy what is inside `release/staged` to the releases folder that both servers read.
6. **Check from a phone on mobile data.** Open the trial update address. You should see a few lines holding the extension ID and `version='0.1.0'`. A sign-in page or an error means Chrome will fail too.

## 1. Turn automatic licensing off

This comes first, because otherwise a new account can start costing money the moment it is made.

1. At admin.google.com, open **Billing > License settings**.
2. Choose the top of the organisation on the left, point to the Workspace subscription and choose **Edit**.
3. Choose **Off** and save. Everyone who has a licence keeps it.
4. If a unit below says **On** for itself, it stays on. Look at each.

You should see **Off** beside the subscription.

If **Billing > Subscriptions** does not list Cloud Identity Free, add it: **Billing > Buy or upgrade > Cloud Identity > Cloud Identity Free > Get Started**. Leave the box that switches automatic licensing off ticked. It should cost £0.00: stop if it asks for more. Google does not let you cancel this free subscription later, though it costs nothing to keep.

## 2. Make the units

**Directory > Organizational units**. Make `Leftajar`, and inside it `Trial`, `Child 1` and `Child 2`.

Go back to **Billing > License settings**, choose `Leftajar`, and check that it says **Off**.

You should see four new units with nobody in them. Everything below is set on `Trial` only. Never set it at the top: it would reach your own accounts.

## 3. Make the pretend child

1. **Directory > Users > Add new user**. Invent a name. Put it in the `Trial` unit.
2. Choose the password yourself, and do not give it to a child.
3. Open the new user and look at **Licenses**.

You should see Cloud Identity Free and no paid licence. If there is a paid one, remove it and go back to step 1. Look at **Billing** again the next day.

## 4. Set the policies on `Trial`

### The extension

**Devices > Chrome > Apps & extensions > Users & browsers**. Choose `Trial` on the left.

1. Choose **+**, then **Add Chrome app or extension by ID**.
2. Enter the extension ID. Change **From the Chrome Web Store** to **From a custom URL**. Enter the trial update address. Save.
3. Choose the new row. In the panel on the right:
   - **Installation policy**: Force install.
   - **Pin to browser toolbar**: on. This is the sign the child sees.
   - **Deployment settings > Update URL**: always use the installation URL. **Without this it installs once and never updates.**
   - **Policy for extensions**: paste this, with your family address in it.
     ```json
     { "serverUrl": { "Value": "https://FAMILY_HOST" } }
     ```
4. Save.

What the laptop must end up with, for comparing in step 6:

| Policy | Value |
|---|---|
| `ExtensionSettings` | `{"ofkeiennfipdnckpebcdbkpaenmepclm": {"installation_mode": "force_installed", "update_url": "https://leftajar.example.com/update/trial/update.xml", "override_update_url": true, "toolbar_pin": "force_pinned"}}` |
| Leftajar's own `serverUrl` | `https://FAMILY_HOST` |

There may be other entries and fields as well.

### The settings around it

**Devices > Chrome > Settings > Users & browsers**, with `Trial` still chosen.

| Setting in the console | Choose | Policy | Value | Why |
|---|---|---|---|---|
| Incognito mode | Disallow incognito mode | `IncognitoModeAvailability` | `1` | A forced extension does not run there |
| Screenshot | Leave it allowing screenshots | `DisableScreenshots` | not set, or `false` | Turning screenshots off turns our pictures off |
| Task manager | Block users from ending processes with the Chrome task manager | `TaskManagerEndProcessEnabled` | `false` | It could be stopped there |
| Multiple sign-in access | Block it for this user | `ChromeOsMultiProfileUserBehavior` | `not-allowed` | A second person's windows would not be pictured |
| Developer tools, extensions page | Do not allow the use of developer mode on extensions page | `ExtensionDeveloperModeSettings` | `1` | No home-made extensions |
| Linux virtual machines | Block usage for virtual machines needed to support Linux apps for users | `CrostiniAllowed` | `false` | Linux apps are not pictured |

Leave **Sign-in to secondary accounts** as it is. Blocking it would shut out any school account.

**Android apps are off for a managed account unless you turn them on** (`ArcEnabled`). Leave them off for the trial. If a child is to have them later, time in one shows as "Outside Chrome", with no picture.

If you also use Google's own blocking (`URLBlocklist`), put the homework and help sites in `URLAllowlist`. Leftajar cannot open what Google shuts. The lists are `builtInSites` in `contract/src/sites.ts` and `helpSites` in `contract/src/private.ts`.

Before a real child uses an account like this, also decide on `ForceGoogleSafeSearch` (`true`) and `ForceYouTubeRestrict` (`1` moderate, `2` strict). Google leaves both off outside schools.

## 5. Add the pretend child to a laptop

Do this with the laptop's usual child out of the room, and their work saved.

1. **Check the space.** Settings > System preferences > Storage management. Have well over 2 GB free. A nearly full Chromebook can clear out the files of people who are signed out. Copy anything precious in Downloads to Drive first.
2. Sign out. Do not choose Powerwash or Reset, whatever goes wrong.
3. At the sign-in screen choose **Add person**.
4. If the laptop belongs to a child's account, it asks for a parent. Use your Family Link parent access code or password. If it belongs to yours and **Limit who can sign-in** is on, add the pretend child to that list first, under Settings > Privacy and security > Manage other people.
5. Sign in as the pretend child.

You should see a message that the account is managed, then an ordinary desktop. The other people should still be on the sign-in screen. **Unproven.**

## 6. Check the policies arrived

Open each address in Chrome on the laptop.

| Address | You should see |
|---|---|
| `chrome://policy` | `ExtensionSettings` with the values above, `override_update_url` `true`, and **OK**. The other policies with their values. A Leftajar section holding `serverUrl` |
| `chrome://extensions` | Leftajar 0.1.0, with a switch you cannot turn off and no Remove button |
| The toolbar | The Leftajar sign with a **!**. Pointing at it says "Leftajar is not set up yet" |

If something is missing, choose **Reload policies** on `chrome://policy` and wait two minutes. Google says a change can take up to 24 hours. The incognito setting needs a sign-out.

| You see | Likely cause |
|---|---|
| No `ExtensionSettings` at all | The user is not in `Trial`, or the settings were saved on another unit |
| The policy, but no extension | The laptop cannot open the update address. Try it in a tab |
| `override_update_url` missing or `false` | Step 4, **Deployment settings**. Do not go on: it would never update |

## 7. Join the laptop

The laptop must be on the home Wi-Fi, unless you have made the family address reachable from outside.

1. On your phone, open `https://FAMILY_HOST`, sign in, and choose **Join a laptop** under the pretend child. A code appears. It works once and only for a few minutes.
2. On the laptop, choose the Leftajar sign. Read the page out loud, as you would with the real child.
3. Name the laptop, without a child's name in it. Type the code. Choose **We have read this. Join and start pictures**.

You should see "This laptop has joined", and the **!** goes from the sign.

## 8. See it work

| Try | You should see |
|---|---|
| Two windows side by side for five minutes | Both, on your phone, a minute or so later |
| Choose the sign on the laptop | The same pictures |
| Any sign-in page, or childline.org.uk | The sign says "No pictures of this page". Your phone shows only "Not pictured", with no address |
| Wi-Fi off for ten minutes, then on | The missing minutes arrive |
| Shut the lid for ten minutes | "Not in use" |
| Restart, and sign in again | Pictures go on, with nothing to set up |

## 9. Prove it updates

Do this before any real child depends on it.

1. In `release/`, run `npm run release`. It makes 0.1.1.
2. Copy what is inside `release/staged` to the server again.
3. Leave the laptop on and online. The server tells it, Chrome fetches the new version, and it restarts when nobody has touched the laptop for a minute, or within the hour.

You should see 0.1.1 on your phone and at `chrome://extensions`, and the laptop still joined. If Chrome looked for updates recently it can refuse to look again for about five hours. Leave it overnight before calling it broken.

## Afterwards

| To | Run, in `release/` |
|---|---|
| Send a new version to the trial | `npm run release` |
| Give it to a child when the trial is happy | `npm run promote -- child-1` |
| Take a bad one back | `npm run undo -- 0.1.0` |
| See who has what | `npm run status` |

Then copy what is inside `staged` to the server. An undo sends the older code out under a new, higher number, because Chrome never goes back.

Keep `release/history.json` and `release/kept/` with the project and in its backups. They are how a release knows which numbers are used and how an undo finds the old code.

**For a real child**, once there are limits you are happy with: put the new account in `Child 1`, repeat step 4 there with the `child-1` address, and set `updates` to `child-1` in the household file. Keep the old account. It holds their work, games and photos. If it owns the laptop, it is also what keeps guest browsing off.

## Backing out

Stop at whichever is enough.

1. **Stop the pictures.** Admin console, `Trial`, the Leftajar row, **Remove** (or set it to Block). Within a few hours, or at once with **Reload policies**, Chrome takes it off. Pictures still waiting on that laptop go with it.
2. **Take the pretend child off the laptop.** At the sign-in screen, open the menu beside **the pretend child's name**, check the name again, and remove it from this laptop. This clears that person's files on this laptop only. Do not do it to anybody else.
3. **Lock the pretend account.** Directory > Users > Suspend. It can be undone.
4. **Turn automatic licensing back on** if you relied on it.

The child then signs in as before, with whatever controls were there before, Family Link for example. No wipe is needed for any of this.

## Proven, and not

**Seen working in a ChromeOS test machine** (Chrome 160, a made-up managed user, a plain test extension signed by this release tool, 22 December 2026):

- It installs by policy, pinned, with its settings, and with no wipe and no enrolment.
- It updates in seconds when the extension asks Chrome to check, and what it had stored survives.
- An undo arrives as an update.
- In one run with `override_update_url` off, Chrome did not come to our address and no update arrived in the minute we watched. That fits what Google writes, and is why step 4 insists on it.

Leftajar itself was not in that machine for these tests.

**Seen working on a desktop computer** (`npm run prove`: the real servers and the signed Leftajar package in desktop Chromium, made-up pages, 22 December 2026):

- Joining with a code, pictures arriving each minute, two windows side by side, and the parent and child seeing the same day in the same words.
- The server killed for three minutes, then nothing missing. A help site left "Not pictured" and no other trace.
- Version 0.1.1 carrying on from 0.1.0, still joined. The files were swapped by hand there: only a laptop with the policy can show Chrome doing it.

**Unproven on a real Chromebook:**

- Everything to do with real Google accounts: the Admin console sending exactly these values, and the exact names of its buttons for a custom address.
- Adding a managed account to a laptop owned by a Family Link child, and whether the parent code screen lets it through. This is the first thing to find out.
- Leftajar itself running for days: sleep, lid, low memory, a full disk, and the pictures of two screens or Android apps.
- An update arriving by itself after a night asleep, and while a child is busy.
- A school account, if a child has one, opening inside the managed account.
- That removing the row takes the extension off cleanly, and that removing the person leaves everyone else's files alone. Both are how Google describes it.
- A powerwash by a child. Nothing here stops one, and afterwards the laptop would not have Leftajar until someone signs in with the managed account.
