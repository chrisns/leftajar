---
nav: 1. Home Assistant
title: Home *Assistant*
lede: Leftajar’s server runs inside it, and so does the parents’ page. It needs no other computer.
---
## What you need first

- **Home Assistant, of any kind,** a plain container included. It was tested with 2026.12.4.
- **An https address that the laptops trust.** They refuse anything else. A real name with a real certificate needs nothing more. With a certificate that you made, every laptop must be given its authority through Google’s Admin console.
- **A disk of its own for the pictures.** Home Assistant backs up its own folders, so a picture there would outlive its seven days. Leftajar refuses those folders, and network disks. In Docker, `-v leftajar:/leftajar` is enough. On Kubernetes, use a `hostPath` volume at `/leftajar` and a `nodeSelector` for its machine.
- **A login for each person,** under **Settings > People**. Each parent needs one, with a long password and two-step sign-in, because it opens every picture. Give a child their own if they use Home Assistant. Never let a child be an administrator, and never share a login.

## Put Leftajar in

1. Fetch the code and build it. You need Node 22.18 or later.
   ```sh
   git clone https://github.com/chrisns/leftajar
   cd leftajar/leftajar
   npm ci
   npm run build -w @leftajar/home-assistant
   ```
2. Copy `home-assistant/dist/leftajar` into `custom_components`, in Home Assistant’s configuration folder. Restart Home Assistant.
3. Open **Settings > Devices & services > Add integration** and choose **Leftajar**.
4. Fill in the form, and send it:

| It asks for | Give it |
|---|---|
| **Address the laptops will use** | This Home Assistant’s own https address, with nothing after the name or the port |
| **Folder for the pictures** | The one on their own disk, such as `/leftajar` |
| **Parents** | The logins that are parents’. Nobody else gets the page, another administrator included |
| **Children** | One made-up first name to begin with |

@@shots haAdd

**If Leftajar was here before,** choose **Carry on with what was here before**. It keeps the children, their pictures and their laptops.

## Check it from your phone

Open Home Assistant as yourself, on the home Wi-Fi. **Leftajar** should be in the list down the side. Choose it, and you should see the made-up child, with **No laptop joined**.

**If it is not in the list,** your login is not one of the parents’. **Settings > Devices & services > Leftajar > Configure** has them. That page also says if Leftajar could not start.

## Settings for later

They are all under **Settings > Devices & services > Leftajar**.

| Press | It has |
|---|---|
| **Add child** | A first name, and the [calendars with their school holidays](child-limits.html#say-when-school-is-out). Also whether to copy [the comments in Google documents](use-messages.html), which is off |
| **Change child**, in a child’s own menu | The same, for a child who is there |
| **Configure** | The parents, how many days pictures are kept, and who the child’s pages say they can talk to: Childline, nobody, or words of your own |
| **Reconfigure** | A new address, or a new folder. Laptops go by the address in [their policy](setup-policies.html), so change that too |

@@shots haConfigure, haChild

Tell the children before you raise the number of days, or turn on the comments.

A child who is taken out is no longer heard from. Added again under the same name, they are the same child, with the same laptop.

## Decide if it opens from outside

At home only is the safer choice. Pictures taken elsewhere then wait on the laptop until it is home, for up to seven days.

If Home Assistant opens from anywhere, so does its sign-in page, and a parent’s login is all that stands in front of the pictures. Anybody running a tunnel that unlocks the traffic on its way, as Cloudflare’s does, could read them too.

**With Home Assistant’s own cloud, Nabu Casa,** you can open the parents’ page from anywhere and the laptops still cannot send from anywhere, because their addresses do not answer there. If you give Leftajar itself your `ui.nabu.casa` address, they do. **Unproven:** no laptop has used it.

**To check that it is closed,** find your home’s internet address on the router’s own page. Then, on a computer using a phone’s hotspot:

```sh
curl -m 10 --resolve "leftajar.example.com:443:HOME_ADDRESS" https://leftajar.example.com
```

You should see an error. If it answers with a page, it is open. Put your own port in place of `443` if you have one.

Protect the name as well. Turn on two-step sign-in where the domain was bought, and where its DNS is looked after. Whoever controls the name can pose as your Home Assistant and be sent the pictures.

## Jobs with no button

A few rare jobs are done in a terminal, on the computer that runs Home Assistant. Paste this once. It takes the container to be called `homeassistant`, and the pictures to be at `/leftajar`:

```sh
leftajar() { docker exec homeassistant sh /config/custom_components/leftajar/admin.sh /leftajar "$@"; }
```

On Kubernetes, put `kubectl exec <pod> --` in place of `docker exec homeassistant`. Leftajar must be running.

| Type | It does |
|---|---|
| `leftajar children` | Lists each child, with the id that `forget` needs |
| `leftajar laptops` | Lists every laptop, with its id, removed ones too |
| `leftajar remove-laptop <id>` | Cuts a laptop off when the page is down |
| `leftajar record` | Shows who looked at what, and when |
| `leftajar forget <childId> 2026-12-08T17:05 2026-12-08T17:15` | Deletes the pictures between those times. **It cannot be undone** |
| `leftajar locked` | Lists what is locked away, never the pictures |
| `leftajar delete-locked <id> "<who>" "<reference>" 2026-12-08` | Deletes it. **Only when the police have said so** |

`forget` cannot reach pictures that are still on the laptop. Run it again when they have arrived.
