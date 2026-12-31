---
nav: New versions
title: New *versions*
lede: Of the extension on the laptops, and of the server in Home Assistant. Never both on the same day.
---
**Before either, look for a new line in** [the words the child is read](child-tell.html#the-words-on-the-laptop). If there is one, read it to each child first.

## The server first

Laptops keep their pictures while Home Assistant restarts.

1. Make a backup in Home Assistant. It holds the picture key and the settings, but no picture.
2. Copy the pictures’ folder too, with Home Assistant stopped, to somewhere only the parents can open. Remove the copy once the new server works, because nothing deletes the pictures in it.
3. In the code, fetch the new version. In `leftajar/`, run:
   ```sh
   npm ci
   npm run build -w @leftajar/home-assistant
   ```
4. Put `home-assistant/dist/leftajar` in place of `custom_components/leftajar`, and restart Home Assistant.
5. Open your page and see a new picture arrive.

**There is no going back to an older server.** It refuses the newer database, on purpose. If a new one is bad, mend it and go forward.

## Then the extension

1. Make a package with a higher number, as in [The extension](setup-extension.html), and send it to the store as a new version of your item.
2. In the Admin console, on each real child’s unit, open Leftajar’s row and pin the version they have. The pretend child, in `Leftajar`, takes the new one as soon as Google approves it. **Unproven.**
3. Really use it as the pretend child for half an hour. On your phone, that laptop should show the new number and new pictures.
4. A day later, take the pin off. A Saturday morning is best, and never a school night.

**A busy child can hold an update back for up to an hour.** Then it goes in anyway. It also waits, for up to a day, while a page with half-typed words in it is open. Nothing shows on the screen and nothing needs pressing.

Something wrong with it? See [A bad version](fix-bad-version.html).
