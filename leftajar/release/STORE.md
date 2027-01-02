# On the Chrome Web Store, privately

A private item, shown only to accounts in the family's own Google Workspace. Google holds the key that signs it. **Version 0.3.1 was approved and let out on 2 January 2027.** No laptop has moved to it yet, so until then releases go out as `OWN-KEY.md` says.

## The first upload, by hand

Google lets nothing but a person make a new item.

1. `npm run store-package -- 0.3.0 leftajar-0.3.0.zip`
2. The publisher is the company: on the dashboard's **Account** page, the publisher name is `cns.me Limited`. Whoever signs in needs an account in the Workspace that the laptops' accounts are in, or "Everyone at" is not offered. If the company's is another Workspace, use **Settings > Organization publishing > Generate approval link**, and approve it as an administrator of the laptops' one.
3. In the [developer dashboard](https://chrome.google.com/webstore/devconsole), signed in with an account of that Workspace: **New item**, and the zip.
4. Fill in the pages below. Leave the family's name, address and server out of all of it.
5. **Distribution > Visibility: Private**, and choose "Everyone at" your organisation. **Not** public or unlisted.
6. **Submit for review.** Keep the item ID: it is the new extension ID.

## Store listing

**Description**

> THIS EXTENSION IS PUBLISHED TO (your domain) ONLY.
>
> Leftajar takes a picture of the Chrome windows on a child's Chromebook once a minute and sends it to a server that the family runs at home. It is open about it: the laptop shows in plain words what it does before it starts, it has a sign in the toolbar, and the child can see the pictures too.
>
> Parents can also set limits on fun time and sites. The child sees the same limits, is told why a page closed, and can ask for more time. Films saved on the laptop play inside Leftajar, so that they count as fun time too.
>
> With Leftajar Guard, a separate Android app that a parent can add, the limits hold for Android apps too. Parents then see which apps were open and for how long, and VLC, a film player, may be pictured while it is open. No other Android app is.
>
> It is made to leave out banks, sign-in and password pages, video calls and a list of help sites, and the parent is never told which page was left out. A page it does not recognise may be pictured. The camera and microphone are never used.
>
> It needs the family's own Leftajar server, and sends to nowhere else. The publisher, cns.me Limited, cannot see any pictures. The person who wrote it is also a parent who uses it, and sees only their own children's.

**Category:** Tools. **Language:** English (UK). **Homepage:** `https://chrisns.github.io/leftajar/`

## Privacy

**Single purpose**

> THIS EXTENSION IS PUBLISHED TO (your domain) ONLY. It lets a parent and child look at the child's time online together, and keep to limits that both can see.

| Asked for | Why |
|---|---|
| `alarms` | The one-minute timer |
| `declarativeNetRequest` | Closes sites that a parent has shut, by an exact rule, without reading what is visited |
| `idle` | No picture is taken while the laptop is locked or nobody is using it |
| `scripting` | Looks for a password or card box in a page before it is pictured, so that the page can be left out. Shows the time left on a page. Copies document comments, if a parent has turned that on |
| `storage` | The settings, the limits, and the family's server and the laptop's pass to it |
| `system.display` | Where the screens are, to know which windows can be seen |
| `tabs` | The address and name of the page pictured, and taking the picture |
| `unlimitedStorage` | Pictures wait on the laptop while the server at home cannot be reached. Films kept for a trip |
| `webNavigation` | Finds the frames in a page, so that one holding a bank or help site is left out. Applies limits when a page changes |
| Host permission, all sites | A child may visit any site. Pictures, limits and the check for private pages must work on each. The help sites on its list get no content script |

**Remote code:** no. All of it is in the package, with the film engine.

**Data collected:** tick web history, user activity, website content and personal communications. A picture can show anything on a page, so tick the others too, such as names, health, money and location, wherever the words beside the box fit that. Then the three promises about how data is used, once you have read them.

**Privacy policy:** `https://chrisns.github.io/leftajar/privacy.html`

## Test instructions

The box holds 500 characters in all, so this is the whole of it:

```text
Private extension for one family. With no server you can see the setup page, with the full disclosure and consent button. Nothing is pictured or sent before consent. Ask us for a test server.
New in 0.3.2: works with our Android app Leftajar Guard at ws://100.115.92.2:8767, inside the laptop. It covers apps when time is up and reports which are open. It may picture VLC only. No code comes from it. No new permission.
Source, with server, app and VLC build: https://github.com/chrisns/leftajar
```

The longer answers, for a reviewer who asks:

> This is a private extension for one family. The publisher, cns.me Limited, cannot see its pictures. The person who wrote it is a parent in that family, and sees them only as a parent. It sends only to the family's own server, which runs on a machine in their home. It runs inside their Home Assistant, whose sign-in page can also be opened from the internet, so that a parent can use it when away. It holds a child's pictures, so no login can be given to it. If you need to see the whole thing work, please ask, and a test server with a made-up family can be set up.
>
> Without a server you can see the setup page, which opens by itself, with the full disclosure and the button that gives consent. No picture is taken, and nothing is sent, until that button has been pressed and a server has let the laptop join.
>
> New in 0.3.2: it can work with Leftajar Guard, an Android app of ours on the same Chromebook, given to the family's own accounts only. Without that app nothing changes, and there is no new permission. The extension connects to it inside the laptop (ws://100.115.92.2:8767, the Chromebook's own Android), once a parent has typed the app's code on the setup page. Messages are signed with that code, not encrypted, and do not leave the laptop. The extension tells the app which Android apps to cover. The app says which apps there are, which are open and for how long, and may give a picture of one app, VLC. No code comes from it. It uses Android's accessibility permission, if a grown-up gives it, to take that picture and to press Back in Android settings that are shut. It reads no words in any app.
>
> All of the source, with the server and the app, is public: https://github.com/chrisns/leftajar
>
> vlc/libvlc.wasm is VLC compiled to WebAssembly, to play films saved on the laptop that Chrome cannot. It is a changed VLC, with 33 patches from the public libvlc-wasm project. They make VLC and its libraries build for a browser, and mend how it opens, times, seeks and decodes some films and sound. One patch lets libdvdcss build, which unlocks DVDs: this engine was built without libdvdcss, and has no other library for unlocking discs. The patches, the list of sources and the build steps are in leftajar/extension/vlc-engine. It runs in a sandboxed page with no Chrome powers, and its content security policy lets it connect to nothing outside the package.

## Pictures

An icon of 128 by 128 and one to five screenshots of 1280 by 800. Use only the made-up family.

## After approval

- **Trial, then each child:** in the Admin console, pin the version on each child's unit, and leave the trial unit unpinned. Move the pin when the trial is happy.
- **Undo:** the store puts an earlier version back under a new number, with no review. It goes to everybody, whatever is pinned: try this before it is needed.
- **A new extension ID** means that each laptop is set up again, as in `OWN-KEY.md`, "Moving to another ID". The policy then takes the extension from the Chrome Web Store, with no address of ours.

## Uploads from GitHub

The sign-in from GitHub works: on 30 December 2026 `npm run store-status`, which changes nothing, had an answer from the real store. It said that nothing had been sent, though the dashboard said "Pending Review". Since the approval it says `PUBLISHED_TO_TESTERS`, which seems to be its word for a private item. Both 0.3.1's upload and its letting out were done this way, on 1 and 2 January 2027. Its review took about a day. Undo and pinning are not tried yet.

Once, by the owner of the Google Cloud project:

1. `bash store-setup.sh <project id> <publisher id> <item id>`. The publisher ID is in the dashboard under **Publisher > Settings**. No key is made: Google trusts `store.yml` on `main`, and nothing else.
2. In the dashboard, under **Account**, add the address that it gives. A publisher can have only one.

Then, for each version, on a commit of `main` that has passed every check:

1. The words on the dashboard can be changed only by hand, and go to review with the next version. If they have changed here, paste them in and press **Save draft** first.
2. `npm run store-send -- 0.3.1` stops and shows what changed. Read it, then give the code: `npm run store-send -- 0.3.1 --agree <code>`. GitHub builds the same files again, and sends them for review only if they match. One version at a time can be in review.
3. When Google has approved it, `npm run store-publish -- 0.3.1` lets it out. Until then nobody gets it.

To compare the next version with the last one sent, keep `store-last.zip` here. For the first, copy in the package that was uploaded by hand.
