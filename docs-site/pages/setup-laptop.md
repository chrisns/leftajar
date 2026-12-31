---
nav: 5. The laptop
title: The *laptop*
lede: The pretend child goes on beside everybody else. Nothing is wiped, and nobody’s files are touched.
---
Do this in the daytime, with the laptop charged and on the home Wi-Fi. Ask its usual child to save their work and sign out. Tell them why a new name will be on the screen.

## Never press these

| Never | Because |
|---|---|
| **Powerwash**, **Reset** or **Enrol** | The first two erase the laptop. Enrolling hands it to an organisation |
| **Remove account**, by a name on the sign-in screen | Two presses delete that person’s files from this laptop, with no password |
| The cross beside a name in **Manage other people** | The same |

If you are stuck, press **Back** or **Cancel**, or hold the power button until the screen goes black. Nothing is lost.

## See whose laptop it is

At the sign-in screen, using the touchpad only:

1. Read the bottom of the screen. If it says a school or company manages the laptop, stop. Leftajar is not for that one, and wiping it does not help.
2. Choose each person and press the small arrow by their name. One of them says **(owner)**. That is whoever signed in first when the laptop was new.
3. See whether **Browse as Guest** is there.

| The owner is | Do this |
|---|---|
| A child in your Family Link app | Leave it so, and keep them supervised. There should be no guest button, and adding a person should ask for a parent’s code. If either is wrong, stop |
| You, or the other parent | Sign in, open **Settings > Privacy and security > Manage other people**, turn **Guest browsing** off, and turn **Limit who can sign in** on. Add the pretend child’s whole address |
| Anybody else, or nobody | Use another laptop |

Leftajar does not run for a guest, or in any account outside your `Leftajar` unit. A school account on the laptop is a way round it, so copy its files off and remove it.

## Get it ready

1. **Space.** In **Settings > System preferences > Storage management**, have at least 5 GB free. A nearly full Chromebook can delete the account of somebody who is signed out. Copy anything precious in Downloads to Drive first.
2. **Updates.** In **Settings > About ChromeOS**, choose **Check for updates**. Leftajar needs ChromeOS version 140 or newer.
3. **If a child’s account owns the laptop,** sign in to it for five minutes on the home Wi-Fi, then sign out. The laptop needs that to check your parent’s code.

## Add the pretend child

1. At the sign-in screen, choose **Add Person**. If a child’s account owns the laptop, it asks for a code. In Family Link choose that child, then **Parent access code**, and type the six digits at once. A password does not work here.
2. At **Choose your setup**, scroll down and choose **For work**. Not **For a child**, which is for Family Link accounts.
3. Sign in with the pretend child’s whole address. Skip whatever you can. If it asks for a birthday, a face, an ID or a payment, or offers to enrol, give nothing and turn the laptop off.

You should see a message that the account is managed, then an ordinary desktop. Everybody else is still on the sign-in screen.

- **It says your sign-in settings do not meet the 2-Step Verification policy:** make backup codes under **Security** on that user’s page in the console, sign in with one, and turn 2-step on.
- **It drops straight back to the names:** check the Wi-Fi and try once more. If it happens twice, stop for the day.

@@shots parentCode, chooseSetup

**From here on, sign the pretend child out whenever you walk away.** Whoever opens the lid could use this account, and it has no limits yet.

## Check that the policies arrived

| Open | You should see |
|---|---|
| `chrome://policy` | The values from [Policies](setup-policies.html), each with **OK**. `serverUrl` is exactly your address |
| `chrome://extensions` | Leftajar, with a switch you cannot move and no **Remove** button |
| The toolbar | The Leftajar sign with a **!**, because it has not joined yet |
| A tab | “Set up Leftajar” opens by itself |

@@shots extension

If something is missing, choose **Reload policies** and look again. Then sign out and in. Google can take a day.

| What you see | Likely cause |
|---|---|
| None of the policies | The account is not in the `Leftajar` unit, or the domain is not verified |
| The policies, but no Leftajar | Its row is on another unit, the ID is wrong, or ChromeOS is older than version 140 |
| Leftajar, but no sign on the toolbar | The row has the choice without a pin |
| Leftajar, but `serverUrl` is missing or old | The `"Value"` part is missing, or the change has not arrived yet |
| The set-up page asks for a “Server address” | It opened a moment too early. Reload it once. Do not type an address in |

Chrome’s puzzle-piece menu may say “Extensions are not allowed on” a site while Leftajar is working there. That is only Chrome’s wording.

## Try the ways round

Do this as a child would.

| Try | You should see |
|---|---|
| Ctrl+Shift+N | No private window |
| Add any extension from the Chrome Web Store | Refused |
| Ctrl+Shift+I on a page, then Ctrl+Alt+T, then `chrome://set-time` | Refused each time |
| Save a web page and open it from Files | Refused |
| Open a worksheet saved as a PDF, and a saved picture | **Both open.** If not, take `file://*` out of the blocked list |
| Three or four sites that the school uses | No empty boxes. If there are, take `data://*` out |
| Restart twice | Leftajar is still there and on |

@@shots blocked

## Make a PIN

In **Settings > Privacy and security > Lock screen and sign-in**, type the account’s password, then make a PIN. The child uses the PIN, and you keep the password. After a restart, some Chromebooks still ask for the password. **Unproven:** which kind yours is.
