---
nav: Try the demo
title: Try the *demo*
lede: A made-up child’s laptop and a made-up parent’s page, side by side on one computer. It needs no Chromebook, no Google account and no Home Assistant of your own.
---
It is the real extension and a real Home Assistant. The children, the sites and the film are made up. Allow 20 minutes: a few to start it, and a quarter of an hour to give it.

@@shots demolaptop, demoparent

## Start it

You need a Mac or a Linux computer with a screen, [Node](https://nodejs.org) 22.18 or later, and Docker running. In a copy of [the code](https://github.com/chrisns/leftajar):

```sh
cd leftajar
npm ci
npx playwright install chromium
npm run demo -w @leftajar/home-assistant
```

The first start downloads Home Assistant, so do that before anybody is watching. Later ones take about a minute, or a few on a busy computer, and Terminal says how far it has got. Two windows open:

- **On the left, Juniper’s laptop.** It is Chromium with Leftajar in it, and has not joined yet.
- **On the right, the parent’s page,** inside Home Assistant. Alex is signed in.

Both say **Not secure** at the top, because the addresses are made up.

**Keep the terminal in reach.** It takes three keys, each followed by Enter: **c** shows a one-time code, **o** takes home out of reach and brings it back, **q** ends it all and throws it away.

Juniper has only **5 minutes of fun** and 3 free minutes, so that they run out while people watch.

## Tell the child, and join

| | Do | You should see |
|---|---|---|
| 1 | Laptop: read the list out loud. Parent: **Laptops**, and under Juniper **Join a laptop**. Laptop: type the code at the foot of the page, and press **We have read this** | “It belongs to Juniper”. Three pages open by themselves beside it |

## What counts as fun

Keep the laptop’s window in front for these.

| | Do | You should see |
|---|---|---|
| 2 | Open the tab **Castles project**, and type something under it | A sign at the bottom right: **Homework**. It uses no fun time. The first sign can take half a minute |
| 3 | Open **All about hamsters** | **Free time**. It is on no list, so it has 3 free minutes first |
| 4 | Open **Made-up race**, and play with the arrow keys | **Fun time**, counting down from 5. After 2 minutes, a warning that 3 are left |

## The same pictures for both

Leave the race in front on the laptop while you do step 5. Its time goes on running.

| | Do | You should see |
|---|---|---|
| 5 | Parent: **Pictures**, then **Juniper**. Then **Rowan**, who has had a laptop for an hour | A picture for each minute since it joined. Rowan’s hour has two windows side by side, and gaps with a reason |
| 6 | Laptop: press the Leftajar sign, the eye at the top of Chromium | Juniper’s own page, with the same pictures. Shut that tab afterwards |

## When fun runs out

| | Do | You should see |
|---|---|---|
| 7 | Laptop: go back to the race, and wait | “Today’s fun time is used up”. **Castles project** is open, with your typing still there |
| 8 | Laptop, in the race’s tab: **Ask for 15 more minutes**. Parent: **Now**, then **Give 15 min** | The question at the top of the parent’s page. After the yes, the race opens by itself |
| 9 | Laptop: press the Leftajar sign, then **Watch a film**, then **Open a film**. Choose the file that the terminal names | It plays in Leftajar, and the sign says **Fun time**. A film shuts when fun does |
| 10 | Laptop: go back to the race. Parent: **Now**, **Stop fun**, **Now**, **Stop fun now** | The race shuts, and says that a grown-up stopped it. Homework stays |

## On a plane

| | Do | You should see |
|---|---|---|
| 11 | Terminal: **o**, then **c**. Laptop, in the race’s tab: type the code, and press **Use a code**. Terminal: **o** again | The race opens for 30 minutes, with home out of reach. In real life the code comes from an app such as 1Password |

## What it leaves out, and what else there is

| | Do | You should see |
|---|---|---|
| 12 | Laptop: open a new tab and go to `childline.org.uk`. Stay for a minute, with that window in front. Parent: **Pictures**, **Juniper** | “Not pictured”. A bank and a password page say the same, so nobody can tell which it was |
| 13 | Parent: **Limits**, **Change everyone’s limits** | One set of limits for every child. Each has their own minutes |
| 14 | Parent: open Home Assistant’s own list, top left, and choose **Laptops**, then **Juniper**. Further down, press **Press** beside **Give 15 more minutes** | The newest picture, the time left and the buttons, as Home Assistant’s own |

## End it

Type **q**. Everything it made is thrown away. If the terminal was shut first, `npm run demo -w @leftajar/home-assistant -- --remove` does the same.

## What it does not show

- **A Chromebook.** Google’s policies, which put Leftajar on a laptop and keep a child from taking it off, are not in it. [Tested, and not](status.html) says what has been seen on a real one.
- **Real sites.** Every address ends at a made-up page on this computer.

`npm run demo-check -w @leftajar/home-assistant` gives the whole demo by itself, with no windows, and says which steps did not work. It takes about nine minutes, because the minutes in it are real.
