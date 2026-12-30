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
| Numbers and times | Fun minutes, when fun opens and shuts, when homework shuts. **From tomorrow**, as on the parents' page |
| Call switches | Which calls are allowed |
| Actions | `leftajar.give_time`, `leftajar.stop_fun`, `leftajar.fun_until`, for automations |
| **Newest picture** | An image of each laptop's screen, a minute or so old. **Every login can see it** |
| Media | Every picture, by child, day and hour. For parents only |

The parents' page is still there, at `/leftajar`, with its own passphrase. Only that page has: the first limits, sites, answers to questions, **Keep this**, **Lock this away**, call hours and joining a laptop.

## Before you start

1. **https.** Laptops refuse anything else. A real name with a real certificate needs nothing more. For a number such as `https://192.0.2.10:8123` you must make a certificate, and every laptop must be given its authority through Google's Admin console.
2. **A disk of its own for the pictures.** Home Assistant backs up its own folders, so pictures there would outlive their seven days. It refuses those, network disks and the inside of its own container. In Docker add `-v leftajar:/leftajar`. On Kubernetes add a `hostPath` volume at `/leftajar` and a `nodeSelector` for its machine: a network volume is refused, because SQLite's locks do not hold there.
3. **A login for each parent, and another for each child.** Never share one.

## Put it in

1. `npm ci`, then `npm run build -w @leftajar/home-assistant`.
2. Copy `home-assistant/dist/leftajar` into `custom_components` in Home Assistant's configuration folder. Restart Home Assistant.
3. **Settings, Devices & services, Add integration, Leftajar.** Choose **Start afresh**, or **Bring over a server**.
4. Copy what is inside `release/staged` to `releases` in the pictures folder.
5. Laptops find it at the address in `baseAddress`, in `release/settings.json`. Google's policy must name the same one: `INSTALL.md`.

At its first start Home Assistant downloads Node, as `nodejs-wheel-binaries` from PyPI. Node's own makers do not publish that package.

**To bring a server over,** stop the old one first. Copy its data folder to `data` and its releases to `releases`, and have the household file and the picture key ready. If the address stays the same, the laptops notice nothing.

## Keep one on this computer

A folder with `household.json`, `picture.key`, `data` and `releases`, all from a server that has been stopped, becomes a Home Assistant in Docker that stays:

```sh
npm run home -w @leftajar/home-assistant -- <folder> 192.0.2.10 https://home.example.org
```

The first address is this computer's. The second is the one laptops use, and whatever answers there must lead here, to port 8124. The logins are written to `<folder>/home/logins.txt`. Docker must be running, and the computer awake.

To give it newer code and keep its data, run the same with `<folder> --update`. It is away for about half a minute, and leaves a copy of the data in `<folder>/home/before`. That copy holds pictures and nothing deletes it: remove it once the new one works.

Its certificate lasts ten years. `<folder> --certificate 192.0.2.10` makes a new one. Laptops then cannot reach it until whatever sits in front trusts the new `<folder>/home/authority.pem`. `--update` never changes it, and says so when it has under six months left. One made before 0.2.2 lasts 89 days.

## Try it first

```sh
npm run try -w @leftajar/home-assistant -- 192.0.2.10
npm run try -w @leftajar/home-assistant -- --remove
```

Give it your computer's own address. It makes a Home Assistant in Docker with made-up children. The logins are written to `dist/try/logins.txt`.

To put the newest picture on a dashboard for parents only, add a picture card with `media-source://leftajar/newest/<laptop>`. The media browser shows it under the child. A parent sees the picture and anybody else sees an empty card. Not on a tablet on the wall that is signed in as a parent: everybody would see it there. Each look is written down, as on the parents' page.

## Who can see what

Home Assistant cannot hide an entity from a login. **Every login, a child's too, can see** the newest picture from each laptop, the times left, the limits, when a laptop was last heard from, calls, and **Something to look at**. Its history keeps them, for 10 days unless you changed that.

Leftajar checks these for itself:

- **All other pictures** are for a login that you said is a parent's. Another administrator is refused as well.
- **Controls** work for a parent's login and for automations. The child is told who pressed: the parent's name, or "Home Assistant".
- **Addresses, titles, searches and messages are in no entity.** No picture is in history, the logbook or a backup.
- **What a child said upset them** is not told in so many words unless you choose it, under **Configure**. Every login would see it.
- **Voice assistants** are given none of it, unless you turn one on yourself.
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

It takes two minutes and needs Docker. It makes a real Home Assistant, tries all of the above and takes it away. `HOME_ASSISTANT_IMAGE` picks another version.

```sh
npm run evenings -w @leftajar/home-assistant
```

Six minutes, and Docker again. Two made-up evenings from start to finish, by a clock that the test holds: homework, fun running down and out, more time asked for and given, bedtime, a fresh next day, a call, and a code with home out of reach. `-- --extension directory` plays them with a build from before, so you can see how an older laptop gets on with a newer server. `-- --keep directory` leaves pictures.
