# Leftajar Guard

An Android app for a Chromebook. It makes the limits hold for Android apps too. It works with the extension and never by itself: the extension has the rules, the hours and the one count of minutes, and this app sees which apps are open and covers the ones that have no time.

It is not finished until it has passed on a real Chromebook, joined to the extension. Parts of it have: see `docs/guard-laptop-test.md`. The whole has passed on pretend Android tablets.

## What a family gets

- One pot of fun for Chrome and Android. A second in both at once is counted once.
- Bedtime, "Stop fun", giving minutes, asking, and one-time codes work for apps as they do for sites.
- For each app a parent can say Homework, Fun, Ask first or Shut, and may give it minutes of its own. An app on no list is like a site on no list.
- Android's Settings, the Play Store and the app installers are "Ask first" until a parent says otherwise, because from there a child could stop the guard.
- A film in Android's small floating window is counted, and put away when its time ends. A sound that plays on with its app closed is counted as that app and stopped.
- Pictures of VLC only, once a minute, beside the pictures of pages. They start when a grown-up gives the guard Android's accessibility permission, and after the child has been told on the screen. The child sees them in My pictures. Of every other app it says the name and how long it was open.
- Calls are kept out. VLC cannot make one, the picture is of VLC's own window, and if a window of any other Android app is over VLC there is no picture. Android's picture should have nothing of Chrome's in it: on the one Chromebook tried, a floating Chrome video over VLC was left out, and with Chrome in front there was no picture. Adding an app to the list means asking first whether anybody can talk or write to anybody in it.

## With a monitor plugged in

A monitor is a screen of its own to Android, and a window of ours is only ever on one. So the cover, our page and each notice go on every screen, also on one that is plugged in or taken away while an app is shut. Homework on the other screen is covered too until the shut app's window is closed, as it is beside one on the same screen. VLC is pictured on whichever screen it is, and nothing on another screen stops that.

Passed on a pretend tablet with two screens. Not tried on a real Chromebook: whether ChromeOS gives Android the monitor as a second screen, and in the same order as Chrome's own list.

## To let a child have one more app

1. In Google Admin, **Devices > Chrome > Apps & extensions**, add the Android app for the child's unit and allow it. Nothing else can be installed.
2. Open the app once on the laptop. Until a parent says more, it is like a site on no list: the free minutes first, then fun time. Bedtime and "Stop fun" already hold.
3. On the parents' page, under **Android apps**, say what it is. For VLC that is **Fun**.

An app with its own way out to the internet goes round the lists of sites. VLC opens any film from a web address, and the lists do not see it. Its time is limited, and it is in the pictures if they are on.

## To take the guard off again

Set `guardAddress` to `off` in the extension's managed settings before Android is turned off, and sign out and in. Without that, the extension takes the silence for a guard that was stopped, and fun in Chrome stays shut.

## What happens when something stops

| What | Then |
|---|---|
| Chrome or the extension | Fun is covered when its time ends, and after 90 seconds at the latest. Homework goes on until the laptop's own closing time |
| The guard app | Nothing can cover an Android app. After three minutes of use fun in Chrome shuts, the child is told how to start the guard, and the parents' page says so. Android starts it again by itself after most crashes |
| A permission of the guard's | The same as the guard app |
| After a restart, before Chrome speaks | Homework opens, everything else is covered |

Android hides every cover over its own Settings, and over any app that asks for that. Our page comes in front of those instead, each time they come back. With the accessibility permission the guard also goes back out of them, a step for each step in, because on a Chromebook our page is only one window of several. Shut the Settings app in Google Admin too (**Disabled system features > OS settings**), after the permissions are given.

## Build and test

```sh
./build.sh                              # checks the plain Java parts, then builds out/guard.apk. Needs the Android SDK and Java 17, no Gradle
check/target/build.sh                   # three pretend apps for the next ones
ANDROID_SERIAL=emulator-5554 node check/device.ts   # the app on a pretend device, about a minute and a half
ANDROID_SERIAL=emulator-5554 node check/whole.ts    # with the real extension in Chromium and the real server, three minutes
ANDROID_SERIAL=emulator-5554 node check/whole.ts --vlc   # the same for pictures and an app's own minutes, six minutes
```

Without `KEY` and `KEY_PASS_FILE` it is signed with a throwaway key. Android takes an update only from the key it was first installed with.

| File | What it does |
|---|---|
| `Guard.java` | The service: looks three times a second, covers, quietens, says and asks |
| `Watcher.java` | Which apps are open, from Android's log of app use |
| `Allowed.java` | What the extension said of each app, and what it means now |
| `Line.java`, `Secret.java` | The line to the extension |
| `Sink.java` | Takes the place of a film's small window, so that it closes |
| `Eyes.java` | The picture of VLC, and where each window is. It reads no words, and presses only Back |
| `Main.java`, `PutAway.java`, `OnEach.java`, `Look.java` | What people see |

## The line

The guard listens on port 8767. A Chromebook has Android at `100.115.92.2`. The managed setting `guardAddress` changes where the extension looks. It is a WebSocket, and only an extension may open it. Which one is not asked.

The code on the guard's screen is the one secret: 16 letters and numbers. A grown-up types it on the extension's set-up page, once.

1. The guard says `{"guard":"<32 hex>"}`. The extension says `{"extension":"<32 hex>"}`.
2. The key for this line is the hex of HMAC-SHA256, with the code as its key, of `leftajar-guard-1 <guard's> <extension's>`.
3. Every message after that is 64 hex characters and then JSON. They are HMAC-SHA256, with the text of the line's key as its key, of `guard <n> <json>` or `extension <n> <json>`. `n` counts from 0 each way, so no message works twice.
4. The guard says `hello` first. It says nothing of the apps until the extension has shown that it knows the code too.

| From | Message |
|---|---|
| guard | `{kind:"state", version, sees, covers, pictures, open:[app], using:[app], sounding:app or null, apps?:[{app,name}]}` at each change, and every 20 seconds |
| guard | `{kind:"ask", for:"time" or "site", app}` |
| guard | `{kind:"picture", id, app, jpeg or null, at:[left,top,width,height], screen}`, in answer to one below. `at` is in thousandths of the screen the app is on, and `screen` says which that is, counted from Android's first |
| extension | `{kind:"picture", id, app}` |
| extension | `{kind:"allow", apps:{app:{ms, stay?, cover?}}, covers:[{title,body,opens?,ask}], say:[{id,text}], help}`, the whole of it each time |

`using` is the open apps that are in use, and not only in sight behind another. The extension counts those while no window of Chrome's has the keyboard, and one that can be heard always. `ms` is how long the app may stay open with no more word. `stay` is the same for homework, with the extension gone. An app that is not in the list is shut.

The messages are signed and not hidden. They hold the names of apps and the pictures of VLC, and go no further than the laptop.
