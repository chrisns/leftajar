---
nav: Dashboards and automations
title: Dashboards and *automations*
lede: Time left, more minutes and the newest picture, beside your lights and heating. And who in the house can see which.
---
Each child and each laptop is a device in Home Assistant, so what Leftajar knows can go on a dashboard or start an automation.

@@shots haDash

## What a parent can press

| There | It does |
|---|---|
| **Give 15 more minutes**, **Give 30 more minutes** | At once, for today only |
| **Fun stopped for today** | Stops fun until 04:00. Turn it off to start fun again |
| **Fun on a school day**, **Fun shuts before a school day** and the rest | The limits. They change **from tomorrow** |
| **Google Meet calls allowed** and the other three | Which calls are allowed, at once |

They work only for a parent’s login, and for automations. Sites, questions and joining are on [the parents’ page](use-parent-page.html).

## Have your phone ring

Leftajar sends nothing to your phone by itself. An automation can. None of these says what was on the screen:

| When this | It means |
|---|---|
| **Something to look at** turns on | A question, a call, or a child saying that something upset them. It does not say which |
| **Pictures failing** turns on | The laptop is there, and its pictures are not |
| **Last heard from** is days old, in term time | The laptop is shut, away, broken or without Leftajar |

Send it to the parents’ phones only. It does not take the place of [looking](use-looking.html).

## Let an automation give time

There are three actions: `leftajar.give_time`, `leftajar.stop_fun`, which can warn the child first, and `leftajar.fun_until`. The child is told that it was “Home Assistant”.

- **An automation speaks for a parent.** If a child can set it off, with a light switch say, the child can use what it does.
- **Do not leave a limit to an automation.** Any login can turn one off, a child’s too. Set it on the parents’ page.

## Who can see what

Home Assistant cannot hide a device from a login. So this is what each can see:

| | A parent’s login | Any other login, a child’s too |
|---|---|---|
| The parents’ page, and every older picture | Yes | No, not even another administrator |
| The newest picture from each laptop | Yes | **Yes** |
| Time left, limits, calls, and when a laptop was heard from | Yes | **Yes**, with ten days of history |
| The buttons and switches | Yes | They can see them, and are refused |
| Addresses, titles, searches and messages | On the page | No |

**To hide the newest picture from brothers and sisters,** turn off the entity **Newest picture** in its own settings. For parents only, put a picture card on a dashboard with `media-source://leftajar/newest/<laptop>`, which the media browser shows under the child. Anybody else sees an empty card. Do not put it on a tablet on the wall that is signed in as a parent.

**An administrator can make any login a parent’s,** and can install something that reads everything. Never make a child one.

A backup of Home Assistant holds the key to the pictures, but no picture.
