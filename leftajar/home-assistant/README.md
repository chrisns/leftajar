# Leftajar inside Home Assistant

The same two servers as `server/`, run and looked after by Home Assistant. Each child and each laptop becomes a device. It needs no other server.

It is a custom integration, not an add-on, so it works in every kind of Home Assistant, a plain container included. Tested with 2026.12.4.

## What you get

| In Home Assistant | What it does |
|---|---|
| Sensors | Fun time left and used, when fun opens and shuts, questions waiting, when each laptop was last heard from |
| **Something to look at** | Turns on for a question, a call or a child speaking up. It does not say which |
| **Video call** | An event with the service and the time, and nothing else |
| Buttons and **Fun stopped for today** | 15 or 30 more minutes, and stopping fun. At once |
| Numbers and times | Fun minutes, when fun opens and shuts, when homework shuts. **From tomorrow** |
| Call switches | Which calls are allowed |
| Actions | `leftajar.give_time`, `leftajar.stop_fun`, `leftajar.fun_until`, for automations |
| **Leftajar**, in the list down the side | The parents' page: every picture by day, limits and sites, questions, laptops. In the app too. Only for the parents you chose |
| **Newest picture** | An image of each laptop's screen, a minute or so old. Off until it is turned on, and then **every login can see it** |
| Media | Every picture, by child, day and hour. For parents only |

Only the parents' page has: the first limits, sites, answers to questions, **Keep this**, **Lock this away**, call hours and joining a laptop. It has no login of its own: it is Home Assistant's, so the record says which parent did what.

## Before you start

1. **https.** Laptops refuse anything else. A real name with a real certificate needs nothing more. For a number such as `https://192.0.2.10:8123` you must make a certificate, and every laptop must be given its authority through Google's Admin console.
2. **A disk of its own for the pictures.** Home Assistant backs up its own folders, so pictures there would outlive their seven days. It refuses those, network disks and the inside of its own container. In Docker add `-v leftajar:/leftajar`. On Kubernetes add a `hostPath` volume at `/leftajar` and a `nodeSelector` for its machine: a network volume is refused, because SQLite's locks do not hold there.
3. **A login for each parent, and another for each child.** Never share one.

## Put it in

1. `npm ci`, then `npm run build -w @leftajar/home-assistant`.
2. Copy `home-assistant/dist/leftajar` into `custom_components` in Home Assistant's configuration folder. Restart Home Assistant.
3. **Settings, Devices & services, Add integration, Leftajar.** It asks for its address, the folder for the pictures, **which logins are parents'**, and the children's names. If Leftajar was here before, **Carry on** keeps the children, their pictures and their laptops.
4. Copy what is inside `release/staged` to `releases` in the pictures folder.
5. Laptops find it at the address in `baseAddress`, in `release/settings.json`. Google's policy must name the same one: [the policies](https://chrisns.github.io/leftajar/setup-policies.html).

At its first start Home Assistant downloads Node, as `nodejs-wheel-binaries` from PyPI. Node's own makers do not publish that package.

**School holidays** come from calendars in Home Assistant, chosen for each child under **Add child** or **Change child**. Leftajar has no list of its own. Every all-day event is a day with no school, and anything with a time is left out, so choose calendars that hold nothing else. It looks every 15 minutes, and at once when a calendar's next event changes. A day added for today counts today. If a calendar cannot be read, the days it last gave still count, and Home Assistant's repairs say so. The names of those events are sent to the child's laptop with the limits.

**To change something later:** **Configure** has the parents, the days that pictures are kept and who a child can talk to. **Add child** and **Change child** are beside it. **Reconfigure** moves the address or the folder. None of it needs a restart of Home Assistant.

A child who is taken out loses the devices in Home Assistant, and their laptop is no longer heard. Added again under the same name they are the same child, with their laptop still joined and what days are left of their pictures.

**The way in for laptops.** A laptop has no login. It has a secret from when it joined, and `doors.py` leads it to its own calls and nowhere else. The calls that a parent makes do not answer there at all. They go down Home Assistant's own connection, which knows who is signed in.

## Try it first

To see all of it, the child's laptop too, start the demo: `npm run demo -w @leftajar/home-assistant`. What to press is in [the guide](https://chrisns.github.io/leftajar/demo.html). `npm run demo-check -w @leftajar/home-assistant` gives it by itself and says which steps did not work, in about ten minutes. Run that after a change to the pages, because nothing else presses them in that order.

For only Home Assistant, with made-up pictures in it, to look round for as long as you like:

```sh
npm run try -w @leftajar/home-assistant -- 192.0.2.10
npm run try -w @leftajar/home-assistant -- --remove
```

Give it your computer's own address. It makes a Home Assistant in Docker with made-up children. The logins are written to `dist/try/logins.txt`.

To put the newest picture on a dashboard for parents only, add a picture card with `media-source://leftajar/newest/<laptop>`. The media browser shows it under the child. A parent sees the picture and anybody else sees an empty card. Not on a tablet on the wall that is signed in as a parent: everybody would see it there. Each look is written down, as on the parents' page.

## Who can see what

Home Assistant cannot hide an entity from a login. **Every login, a child's too, can see** the times left, the limits, when a laptop was last heard from, calls, and **Something to look at**. Its history keeps them, for 10 days unless you changed that.

Leftajar checks these for itself:

- **The parents' page and all other pictures** are for a login that you said is a parent's. Another administrator is refused as well. Leftajar is not in anybody else's list down the side, and if they open its address they are told that it is for parents.
- **Controls** work for a parent's login and for automations. The child is told who pressed: the parent's name, or "Home Assistant".
- **Addresses, titles, searches and messages are in no entity.** No picture is in history, the logbook or a backup.
- **What a child said upset them** is not told in so many words unless you choose it, under **Configure**. Every login would see it.
- **Voice assistants** are given none of it, unless you turn one on yourself.
- **The newest picture of each laptop** is an entity that is off. If you turn it on, on the laptop's page in the settings, every login can see it. Turned on in an older version, it stays on.
- **Through Nabu Casa** only Home Assistant's own sign-in answers, and then the parents' page. The addresses that laptops use, which ask for no login, do not answer there. If you give Leftajar itself your `ui.nabu.casa` address, they do, and laptops can then send from anywhere.
- **The newest picture cannot be saved** by `image.snapshot`, not even by an automation. The copy would never be deleted.
- **Locked away** or past its days means gone from media at once, even from a link made before.

What it cannot stop:

- **An administrator** can make any login a parent's, read the picture key in `.storage`, or install something that reads everything. Never make a child one.
- **An automation speaks for a parent.** If a child can set it off, with a helper or a light switch, the child can use what it does. Running it by hand does not count: only a parent's login can give time that way. Nor does an automation that such a run sets off, by an event or a helper. **If it goes through a real device, such as a lamp, that is lost sight of,** and the next automation counts as having started by itself.
- **Any login can turn an automation off**, a child's too. Do not leave a limit to an automation: set it in Leftajar.
- **Newest picture** shows one child's screen to a brother or sister with a login. To stop that, turn the entity off in its own settings, and use the picture card above instead.
- **A link to a picture** from the media browser works for up to a day for whoever holds it.
- **A backup** holds the picture key, but no picture.

## If you take it out

The pictures stay on their disk, and **nothing deletes old ones any more.** Empty the folder yourself. The key stays too, so adding it again carries on.

## Test it

```sh
npm run live -w @leftajar/home-assistant
```

It takes a few minutes and needs Docker. It makes a real Home Assistant, tries all of the above and takes it away. `HOME_ASSISTANT_IMAGE` picks another version.

```sh
npm run evenings -w @leftajar/home-assistant
```

Six minutes, and Docker again. Two made-up evenings from start to finish, by a clock that the test holds: homework, fun running down and out, more time asked for and given, bedtime, a fresh next day, a call, and a code with home out of reach. `-- --extension directory` plays them with a build from before, so you can see how an older laptop gets on with a newer server. `-- --keep directory` leaves pictures.
