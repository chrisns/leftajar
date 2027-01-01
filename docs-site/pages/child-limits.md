---
nav: Set time limits
title: Set *time* limits
lede: How much fun, and when. Homework stays open unless you set a bedtime for it, and help always does.
---
Nothing is counted or shut until you save some limits. Agree them with the child first.

## Save the first ones

On [the parents’ page](use-parent-page.html), under **Limits**:

1. For school days, weekends and holidays, choose how much fun, and when it opens and shuts. The numbers you see are only a place to start.
2. Leave **Homework at night** on **Never shuts**, unless you want the laptop to stop for bed.
3. Choose what a site on no list is: **Free minutes first**, **Is fun** or **Ask first**. It starts as 45 free minutes a day, all such sites together, and then they use fun time.
4. Press **Save**. Limits start tomorrow unless you choose **Today**.

@@shots limits

## The same for every child

With more than one child, **Limits** starts with **Everyone**. Set limits there once, and each child gets them. The first limits you ever set are for everyone, unless you choose one child under **Who for?**.

- **Each child has their own minutes.** One child playing uses up nobody else’s.
- **To give one child something different,** such as a later bedtime, press **Change** under that child’s name. It stays when you next change something else for everyone.
- **To make them the same again,** press **Change everyone’s limits**. It says who is different and in what, and one button gives everyone the same.
- **Calls** work the same way: **Set calls for everyone**. That one replaces what each child had.
- **School holidays** are chosen for each child, below. Choose the same calendar for both if they share a school.
- **Sites** have one list, and each line says whose it is.

@@shots everyone

## Say when school is out

School holidays come from a calendar in Home Assistant. Until you choose one, Monday to Friday are school days.

1. In Home Assistant, open **Settings > Devices & services > Leftajar**. In the child’s own menu choose **Change child**.
2. Under **Calendars with their school holidays**, choose one or more. Each child can have their own.

**Every all-day event in those calendars is a day with no school,** so choose calendars that hold nothing else. Anything with a time is left out.

- **For a snow day,** add an all-day event for today. It counts today.
- **The child’s laptop is sent the names of the events.** Name them as you would to the child.
- **The days that are coming** are in the child’s limits, on the parents’ page. Look there after you choose.
- **If the calendar cannot be read,** the days it last gave still count, and Home Assistant’s repairs say so.

@@shots holidays

**Unproven:** it was tried with Home Assistant’s own local calendar. Nobody has tried a Google calendar, or one you subscribe to.

## List the sites

Press **See and change the list**.

- **Put every game you know on it as Fun.** A game on the list closes when time is up. One that is not is only covered. YouTube and Luna are there from the start.
- **For an online lesson, add two sites as Homework:** the lesson’s own, and the one its call runs on. They are often different, and with only one on the list the lesson uses fun time.
- **Open each one on the laptop** and look at the sign. If it says the wrong thing, the site lives at another address. List that one too.

@@shots sites

## Day to day

| Press | It does |
|---|---|
| The button for 15 minutes | Gives 15 more minutes of fun |
| **Stop fun** | Stops fun now, or in 5 or 10 minutes, for as long as you choose |
| **Open a site** | Opens one site that is shut |
| **Give back**, under **Time that counted** | Returns fun time that something else used up. **Only part of it** returns less |

If the card says **Not on the laptop yet**, the laptop has not heard. Away from home it goes by the last limits it had.

## What the child sees

A small sign at the bottom right of every page says **Fun time**, **Free time**, **Homework** or **Not fun time**, and the minutes left. It is hidden on a full screen, but warnings still show there.

@@shots strip, funclosed

When fun ends, the page says why, and when it opens again. The child can ask for more time or for a site. On a site that is on no list, they can press **I still need this page**, which opens that one site and costs nothing. You see that it was pressed. Half-typed work is covered and kept.

@@shots stillneed, ask

## Make joining a must

Anybody can take an account off a laptop from the sign-in screen. Added again, it is a fresh copy with no limits. To close that, change **Policy for extensions** on that child’s unit to this:

```json
{ "serverUrl": { "Value": "https://leftajar.example.com" }, "mustJoin": { "Value": true } }
```

A laptop that has not joined then shuts fun and says “This laptop is not set up yet”. Google’s homework pages, search, sign-in and help sites stay open. Homework sites on your own list stay shut until it joins. **Unproven.**

## What limits cannot do

- **They work in Chrome and its web apps only:** not in Files or Settings, Android apps (a guard for those is being built and has not been tried on a real laptop), guest browsing or another account. Settle [the old account](child-card.html#the-old-account) on the same day.
- **A page you have not listed adds its free minutes to fun.** 60 of fun and 45 free is up to 105 minutes of games you have not listed.
- **“I still need this page” works after fun has ended,** and after **Stop fun**, so that homework is never lost to a gap in a list. If it is used to play, list that site as **Fun**.
- **Google’s search page is always free,** and so are the small games in it.
- **Google Docs, Slides and Drive are always homework,** even with a film inside.
- **Sign-in pages are not counted.**
- **A film left in Files is not counted or closed,** unless you have set up [Films](setup-policies.html#films).

The pictures are there for the rest, and so is asking.
