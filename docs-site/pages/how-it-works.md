---
nav: How it works
title: How it *works*
lede: An extension on the laptop, a server inside Home Assistant, and nothing in between.
---
## A minute

1. While the laptop is unlocked and in use, the extension looks once a minute at every Chrome window on show.
2. For each one it asks whether the page may be pictured. If it may not, or if it cannot tell, it notes only that there was a window.
3. It takes the pictures, checks again, and puts them in a queue on the laptop.
4. It sends the queue to the server in Home Assistant, and removes each minute only when the server says that it has it. If home cannot be reached they wait, for up to 7 days.

The server checks each page again, and seals the pictures, addresses and titles before it stores them. The key is on the same computer, so that protects a stolen disk or copy, and not a computer that somebody has broken into.

## Limits

The laptop decides by itself from the limits it last heard, so they work with no internet. If the server or Leftajar itself fails, homework and help sites stay open, and fun still shuts on time.

## Who can reach what

- **A laptop** holds a secret for one child. It can send that child’s pictures and see that child’s day, and nothing else.
- **A parent** sees every child.
- **Anybody else in the house** with a Home Assistant login sees a little: [In Home Assistant](use-home-assistant.html) says what.
- **cns.me Limited,** which publishes my copy of the extension, sees nothing: [privacy policy](privacy.html).

## The code

Everything is on [GitHub](https://github.com/chrisns/leftajar), with a README beside each part. [`leftajar/README.md`](https://github.com/chrisns/leftajar/blob/main/leftajar/README.md) is the place to begin.
