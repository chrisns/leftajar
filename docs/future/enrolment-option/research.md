# Paid ChromeOS enrolment: what it adds, what it costs, when to buy it

Research, 22 December 2026. Nothing was bought, enrolled, wiped or tested. All links were opened on that date unless marked.

**PROVEN** = seen working by us. **DOCUMENTED** = a vendor page, contract, policy file or source code says so. **GUESS** = my reading or judgement. There are no PROVEN claims about enrolment here, because nobody on this project has enrolled a real laptop.

This adds to `docs/research/platform-enrolment.md`, `docs/research/platform-apis.md` (section 9) and `docs/topics/bypass.md`. Only the points needed for the decision are repeated.

## Answer

1. **Do not buy it now.** Nothing in 0.1 to 0.3 needs it. It does not improve the pictures.
2. **It buys one thing that nothing free can: a factory reset stops being a way out.** It also gives guest and sign-in limits that survive a reset, and a fixed bedtime that works even when our software is broken.
3. **It costs £48 per laptop per year including VAT.** The list price is £40 before VAT. It is a yearly charge. Google does not sell a one-off licence online for a laptop the family already owns.
4. **The laptop must be wiped to join.** Leaving safely should be planned as a second wipe.
5. **Buy at the first unexplained reset.** Try the free 30 days earlier if a laptop has to be wiped anyway, or if a parent wants the fixed bedtime.
6. **It is not unbeatable.** Tools to undo enrolment are published and new ones still appear. So a "this laptop went quiet" alert is needed either way. The frozen code shows "Last heard from" on the parent page; I did not find a pushed alert in a quick search.

## What it adds at home

| Feature | Free set-up | Enrolled | Matters here? |
|---|---|---|---|
| Our extension locked on, sites blocked, Incognito off | Yes | Same | No gain |
| Picture of Chrome windows each minute | Yes | Same | No gain. Enrolment does not get our app past Google's own list (`docs/topics/screens-desktop-source.md`) |
| Pictures of Android apps | No | Still no | No gain |
| Android apps on the child's managed account | Allowed if we turn them on | Same | No gain, see below |
| Reset the laptop to escape | Can only be noticed | Can be refused. A wiped laptop rejoins by itself | **The main reason to buy** |
| Developer mode | Can only be noticed | Off while forced rejoining is on | Yes, when older |
| Guest and strange accounts | A parent who owns the laptop can turn them off, until a reset | Off by policy, and stays off | Some |
| Fixed closed hours | Our extension only | Built in, works without us | Useful backstop, but "ten more minutes" cannot work inside it |
| Second opinion on use | None from Google | Active times, last contact, some website reports (`platform-apis.md`, 9.4) | Some |
| Live view of the whole screen | No | Yes, through Google's remote desktop | Rarely. See the warning below |
| Disable a lost laptop | No | [Yes](https://support.google.com/chrome/a/answer/3523633?hl=en) | Small |

Sources for reset, guest, developer mode and closed hours: [device settings](https://support.google.com/chrome/a/answer/1375678?hl=en). DOCUMENTED.

### What was not already in docs

**Android does not need enrolment.** Chrome's policy lets managed users run Android apps on laptops their organisation does not manage, unless an admin turns that off ([policy file](https://github.com/chromium/chromium/blob/main/components/policy/resources/templates/policy_definitions/Arc/UnaffiliatedDeviceArcAllowed.yaml), ChromeOS 120 on). Android itself is off by default for managed users and must be turned on ([policy file](https://github.com/chromium/chromium/blob/main/components/policy/resources/templates/policy_definitions/Arc/ArcEnabled.yaml)). DOCUMENTED. Whether a free Cloud Identity account gets a working Play Store is untested.

**The live view can start without the child agreeing.** `docs/topics/screens-desktop-fallbacks.md` already covers the request, the eight-hour limit and private sessions. The new part is the timer.
- In a shared session the user sees a request. If they do nothing, it starts after 30 seconds, provided the laptop is on a network set up as "managed" in the Admin console and was used in the last five minutes. Otherwise it waits for a yes. [Google help](https://support.google.com/chrome/a/answer/9547497?hl=en). DOCUMENTED.
- The [source code](https://github.com/chromium/chromium/blob/main/chrome/browser/ash/policy/remote_commands/crd/device_command_start_crd_session_job.cc) has the same 30-second timer. By default it shows the request in a signed-in session, though the command has a field that can override that. I do not know who can set the field. DOCUMENTED.
- It should show Android too, since it shares the screen. GUESS.
- **Warning:** it would also show a help site such as Childline, and gives the parent the mouse and keyboard. Do not build on it. If enrolled, do not list the home Wi-Fi as a managed network, so the child must always say yes.

**Website reports need enrolment, and carry a privacy trap.** Google can report pages opened and closed, but only for a user whose organisation also manages the laptop, and only for addresses on a list ([policy file](https://github.com/chromium/chromium/blob/main/components/policy/resources/templates/policy_definitions/UserAndDeviceReporting/ReportWebsiteActivityAllowlist.yaml), ChromeOS 123 on). DOCUMENTED. The results seem to come out through a Google programming interface, the Chrome Management Telemetry API, not a page a parent would read (seen in search only). Never use a catch-all entry: it would log help sites. Our extension is meant to cover this, so leave it off.

**Letting a Family Link account onto an enrolled laptop** is possible by policy, for a short trial only. It is not a way back: returning properly still means release and wipe. See `docs/topics/migration.md`.

## Cost

| Choice | Price | Term | Fits? |
|---|---|---|---|
| ChromeOS Enterprise Upgrade, bought alone | £40 before VAT, **£48 with VAT**, per laptop | 12 months | **Yes, the only sensible one** |
| Lifetime Enterprise upgrade, bought alone | £119 in one 2024 reseller list, VAT not stated. No current price found | Life of that laptop | Not sold online. A partner might still sell it (GUESS) |
| Trial of the yearly upgrade | £0, up to 50 laptops | 30 days | Yes, with care |
| New "Chromebook Enterprise" with the upgrade built in | Price of a new laptop | Life of that laptop | Only if buying a laptop anyway |
| Kiosk & Signage Upgrade | £20 before VAT | Yearly | **No.** Users cannot [sign in](https://support.google.com/chrome/a/answer/1360534?hl=en) |
| Education Upgrade | Not priced | Life of laptop | **No.** Schools only (`platform-enrolment.md`) |

Where the figures come from:
- **£40 and £20:** [Google's UK page](https://chromeos.google/intl/en_uk/products/device-management/), undated. DOCUMENTED.
- **VAT is extra:** the page does not say, but the [contract](https://chromeenterprise.google/terms/chrome-online-agreement/) (28 May 2026) says taxes are not included. A UK reseller's [January 2026 price list](https://assets.applytosupply.digitalmarketplace.service.gov.uk/g-cloud-15/documents/92726/271963065883180-pricing-document-2026-01-21-1514.pdf) also gives 40.00 before VAT, with a **minimum of one device**. That is a public-sector list, so it supports the price but is not an offer to a family. £48 is my sum at 20%.
- **Buying direct:** in the Admin console, up to 50, yearly only, no monthly plan ([order options](https://support.google.com/chrome/a/answer/9147838?hl=en)). DOCUMENTED.

| Period, one laptop, today's price with VAT | Cost |
|---|---|
| 1 year | £48 |
| 3 years | £144 |
| At most 8 yearly terms, enough to pass the end of ChromeOS updates in mid-2034 | £384 |

Renewals are charged at the price on the day, and the contract asks for 15 days' notice not to renew. If you cancel early you still pay for the rest of the current term ([orders](https://support.google.com/chrome/a/answer/7017523?hl=en)). DOCUMENTED. Turn automatic renewal off or put the date in the calendar.

**Can a family buy it?** Probably. The contract requires a verified domain or domain email address, and Cloud Identity, which the set-up already plans to use. I found no ban on household use, but every page is written for businesses and schools, and the 2024 reseller list marks the yearly licence "B2B only". One [parent-focused guide](https://www.techlockdown.com/articles/chromebook-google-workspace) (10 December 2026) describes doing it at home, though with paid Workspace. Treat it as an example, not proof. The trial is the real test.

## What a wipe means

**Joining.** A laptop must be enrolled before anyone signs in; otherwise it has to be wiped first ([enrolment steps](https://support.google.com/chrome/a/answer/1360534?hl=en)). Chromium's notes say only a laptop [without an owner](https://chromium.googlesource.com/chromium/src/+/main/docs/enterprise/enrollment.md) can be enrolled. DOCUMENTED.
- Lost: all settings, apps and files on the laptop, including Downloads. Kept: files on Google Drive ([factory reset](https://support.google.com/chromebook/answer/183084?hl=en)). DOCUMENTED.
- That should include game saves kept only on the laptop, Linux files, saved Wi-Fi and every person on it. GUESS.
- **A child's Google account is not deleted.** A reset clears the laptop, not the account. GUESS from the same page.
- Our own queue of unsent pictures would go too, since it is stored on the laptop. GUESS. Check the parent page shows the laptop is up to date before wiping.

**If the laptop is wiped later.** By default it rejoins without a password. If automatic joining fails, it offers manual joining, not a normal sign-in ([forced rejoining](https://support.google.com/chrome/a/answer/6352858?hl=en)). DOCUMENTED.

**Leaving.** Deprovision it in the Admin console. Google offers "factory reset" or "keep existing data and user profiles" ([retiring devices](https://support.google.com/chrome/a/answer/3523633?hl=en)). Google does not say who owns the laptop after the second choice, so plan on a wipe. Turning off forced rejoining is not enough: Google says deprovisioning is the [only complete release](https://support.google.com/chrome/a/answer/16971717?hl=en). DOCUMENTED.

**If payment stops.** Google's pages do not agree, so do not let it lapse by accident.
- The [renewal page](https://support.google.com/chrome/a/answer/6080658?hl=en) says you can no longer enrol laptops or change settings. It says current policies still apply in one case (yearly licences ending, leaving more laptops than lifetime licences). In another (renewing for fewer laptops than you have) it says policies stop after a grace period.
- The Directory API says an unpaid laptop stops receiving policies (`platform-enrolment.md`).
- Both are DOCUMENTED, and they conflict. Safe order (GUESS): **deprovision, wipe, then cancel.**

**The cheap moment.** The free set-up needs no wipe, even on a laptop whose first account was the child's, as long as that account stays (`docs/research/critic.md`, C1). But if a wipe is happening for any other reason, such as a repair, a hand-me-down or making a parent the owner, enrolling then adds no extra wipe. Decide before setting the laptop up again.

## The trial, and its traps

[Trial page](https://support.google.com/chrome/a/answer/7679452?hl=en). DOCUMENTED.
- It is offered to "Google Workspace or Cloud Identity" customers. The free edition is not named. The same list says "Purchased Google Workspace directly from Google on a domain verified account", which a free Cloud Identity family has not done. So the button may not appear. The home guide above used paid Workspace.
- **Add no payment details.** With billing set up and no cancellation, it becomes a paid order based on how many laptops were enrolled.
- After cancelling, you can buy within 51 days. Miss that and you wait until after day 84.
- So do not start it out of curiosity. Start it when someone has a free weekend and a laptop that can be wiped.

## Evidence against buying

**Determined children can undo it.** This matters more than the sales pages suggest.
- A public tool, last changed on 4 December 2026 according to a search summary, claims to unenrol laptops on version 152 and below, using stolen certificates. Its own notes say those certificates are revoked and the effect does not survive a reset. ChromeOS was on browser version 158 on [18 December](https://chromereleases.googleblog.com/2026/12/stable-channel-update-for-chromeos_01698210247.html) (seen in search only), so an updated laptop should be outside its range.
- Another was reportedly fixed in version 143. A well-known public list claims one method works on every version for laptops with an older security chip, but the list also says it is badly out of date.
- These are the authors' claims. I tried none and found no Google statement on them.
- GUESS: enrolment stops most primary-age children. It does not stop a keen teenager with time. Automatic updates are the real defence.

**A reset is already loud.** It erases the laptop, and the child's next sign-in should arrive as a new installation. For primary-age children, noticing and talking may be enough. GUESS.

**It adds a new way to be locked out.** Laptop, licence, domain and admin account all have to stay healthy. A lost admin password or domain could leave a laptop that rejoins an organisation nobody can manage. GUESS, but it follows from forced rejoining. Keep two parent admins and printed recovery codes.

**It does not touch the likeliest cheats:** a game inside "homework", a parent's password, or another device.

**The platform is changing.** [Google's notice](https://support.google.com/chrome/a/answer/16634428?hl=en) (23 September 2026):
- Existing licences stay valid for laptops running ChromeOS.
- Googlebooks, and Chromebooks moved to Googlebook OS, will need a **new licence**, with no price yet.
- Googlebooks cannot be enrolled today. Management starts arriving in the second half of 2027.
- ChromeOS updates run to mid-2034.

All DOCUMENTED.

So buy one year at a time, and do not pay extra for a built-in lifetime licence. If enrolled, do not accept a move to Googlebook OS until the new licence is priced.

## When it is worth it

| What happens | Do this |
|---|---|
| Nothing has gone wrong | Buy nothing. Look again when 0.2 is proven |
| A laptop needs a wipe anyway | Run the trial on that laptop |
| One unexplained reset | Talk first. Then enrol **that laptop only**, £48 |
| A reset, guest session or strange account happens again | Enrol every child's laptop, £48 each |
| A parent wants a bedtime that holds when our software is down | Trial on one laptop. Set closed hours well after normal bedtime |
| A child nears secondary school | Review it. Do not buy by default |
| Replacing a laptop | Get a normal Chromebook. Check its update date and the 2027 licence news |

`bypass.md` says to buy at the first reset or before secondary school, whichever is first. I agree with the first. The second should be a review, because the need may never arise and the licences are due to change from 2027.

**No code should depend on this.** The same extension and server should work both ways.

## What to test, if a trial is ever run

One laptop, one weekend, files copied off first. This is a job for a parent.

1. Before starting, write down the model, update date, ChromeOS version and first (owner) account.
2. Does the trial start on Cloud Identity Free with no payment details? Record any wording about household use.
3. Set policies first: guest off, exact sign-in list, reset refused, developer mode blocked, forced rejoining on, UK time zone.
4. Wipe and enrol. Time it. Pass: `chrome://policy` shows both device and user policies.
5. Sign in as the child. Pass: our extension installs itself and a picture arrives within two minutes.
6. Try guest, a strange account and the reset keys. Pass: all refused.
7. Allow resets briefly, reset, and reconnect. Pass: it rejoins with no password, and the parent page shows a new installation (planned in `bypass.md`, not checked in code).
8. Set closed hours ten minutes ahead with unsent pictures waiting. Pass: the session closes, and the pictures arrive after the next sign-in.
9. Install one Android game. Compare the note our picture gives with what is really on screen.
10. Deprovision with "keep data". Record who the owner is and whether a parent can use the owner settings. This is undocumented.
11. Finish by day 25: buy, or deprovision, wipe and cancel. Put day 25 in the calendar on day 1.

## Dead ends

- **One-off licence for a laptop already owned.** Google says lifetime Enterprise upgrades bought alone [are not available](https://support.google.com/chrome/a/answer/9147838?hl=en) to customers who buy online, direct or through an online reseller. DOCUMENTED. One UK reseller [listed one at £119](https://assets.applytosupply.digitalmarketplace.service.gov.uk/g-cloud-14/documents/708434/301627965056548-pricing-document-2024-05-02-0826.pdf) in May 2024. At that price it pays back in about three years, and the 2027 licence change makes that a poor bet. GUESS.
- **Used "Enterprise" Chromebook for its lifetime licence.** The licence belongs to the hardware and cannot move to another laptop ([DOCUMENTED](https://support.google.com/chrome/a/answer/3523633?hl=en)). I found nothing saying a second owner can use it. If the seller did not release the laptop, it [will not enrol](https://support.google.com/chrome/a/answer/16971717?hl=en). Avoid.
- **UK price of a new Enterprise model.** No reliable like-for-like price found.
- **Google Class Tools.** Shows pupils' screens, but needs a paid [Education licence](https://support.google.com/chrome/a/answer/16058433?hl=en) (DOCUMENTED, seen in search only).
- **Chrome Enterprise Core (free).** Manages the Chrome browser. I found nothing suggesting it replaces ChromeOS enrolment. GUESS.

## Still unknown

- Each laptop's model, update date and current owner. Google says policies [may not work properly](https://support.google.com/chrome/a/answer/6220366?hl=en) after a laptop's last update, so check this before paying.
- Whether the trial opens on Cloud Identity Free.
- What really happens to an enrolled home laptop when payment stops.
- Whether the live view shows Android apps.
- The Googlebook licence price, and which Chromebooks can move.
