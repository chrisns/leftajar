// Every picture on the site. `at` says where it came from, and is printed under it. The build stops if one is missing or on no page.
// The laptop's own pages are taken by leftajar/extension/scripts/pictures.ts. The parents' page is taken by leftajar/home-assistant/scripts/pictures.ts.
// No real child's name, no password, no code that works and no home address.
export const version = '0.3.0';
const made = 'Leftajar ' + version + ', with a made-up child';
const consoleAt = 'Google Admin console, 31 December 2026';
const page = 'The parents’ page in Home Assistant 2026.12.4, with made-up children';
const inside = 'Home Assistant 2026.12.4, with made-up people';
const real = 'A real Chromebook';
const laptop = real + ', Leftajar 0.2.10';

export const shots = {
  // The laptop, for a grown-up
  parentCode: { file: 'parent-code.webp', at: real + ', 29 December 2026', alt: 'A box: Enter parental code. To add a person, enter your Family Link parental access code. Six empty places.', caption: 'The laptop belongs to a Family Link child, so it asks for a parent’s code first.' },
  chooseSetup: { file: 'choose-setup.webp', at: real + ', 29 December 2026', alt: 'Choose your setup, with For work chosen. For a child is above it.', caption: '**For work** is below the others: scroll down to it.' },
  setup: { file: 'setup.webp', from: 'setup', crop: [200, 10, 966, 604], at: made, alt: 'The page Set up Leftajar, with a list headed What this laptop does.', caption: 'It opens by itself after signing in. Read the list out loud, together.' },
  joinform: { file: 'join-form.webp', from: 'join-form', crop: [200, 245, 966, 400], at: made, alt: 'The lower part of the page: a box for the laptop’s name, a box for the code, and a button, We have read this. Join and start pictures.', caption: 'The form under the list. The address comes from Google’s policy, so it does not ask for one.' },
  joined: { file: 'joined.webp', from: 'joined', crop: [200, 10, 966, 200], at: made, alt: 'The page now says: This laptop has joined. It belongs to Juniper. A button says See the pictures.', caption: 'Joined. Read the name out loud.' },
  // The parents' page
  phome: { file: 'parent-now.webp', from: 'p-now', phone: true, at: page, alt: 'The tab Now on a phone. At the top, Juniper asks for 15 min more, with buttons Give 15 min, Other and No. Below, a card for each child with their newest picture and the fun left.', caption: '**Now**. A question is above everything else, and one tap answers it.' },
  pdesk: { file: 'parent-desk.webp', from: 'p-desk', at: page, alt: 'The same page at a desk, inside Home Assistant. Leftajar is chosen in the list down the side, and the four tabs are along the top.', caption: 'The same page at a desk.' },
  pdark: { file: 'parent-dark.webp', from: 'p-desk-dark', at: page, alt: 'The same page with a dark background.', caption: 'It follows your own Home Assistant theme, the dark one too.' },
  pday: { file: 'parent-day.webp', from: 'p-day', phone: true, at: page, alt: 'The tab Pictures for one child. A few pages to look at first, then the day in rows.', caption: '**Pictures**, for one child.' },
  pdaygaps: { file: 'parent-day-gaps.webp', from: 'p-day-gaps', phone: true, at: page, alt: 'Further down the day: two windows pictured side by side, then a gap that says Not pictured.', caption: 'Gaps are shown in their place in the day.' },
  ppicture: { file: 'parent-picture.webp', from: 'p-picture-two', phone: true, at: page, alt: 'One minute, open on a phone, with two windows side by side as they were. Buttons to see either alone, Keep this, Lock this away, Earlier and Later, and a slider.', caption: 'One minute, open. Two windows were on show.' },
  pworry: { file: 'parent-worry.webp', from: 'p-worry', phone: true, at: page, alt: 'If something worries you: short answers, such as Ring 999 if a child is in danger now.', caption: 'The short answers, at the foot of **Pictures**.' },
  keep: { file: 'parent-keep.webp', from: 'p-keep', phone: true, at: page, alt: 'Keep this: what it holds, who will see, a box for the facts, a day to look again, and the buttons Keep and Cancel.', caption: '**Keep this** says what it will hold, and who will know.' },
  lock: { file: 'parent-lock.webp', from: 'p-lock', phone: true, at: page, alt: 'Lock this away: only for a naked or sexual picture of anyone under 18. This cannot be undone. Buttons: Lock it away and Cancel.', caption: '**Lock this away** asks once more. After that nobody can open it.' },
  limits: { file: 'parent-limits.webp', from: 'p-limits', phone: true, at: page, alt: 'Juniper’s limits: who they are for, which days, how much fun, when it opens and shuts, homework at night, and sites on no list.', caption: 'One child’s limits. Nothing changes until you save.' },
  everyone: { file: 'parent-everyone.webp', from: 'p-everyone', phone: true, at: page, alt: 'Everyone’s limits. Under Who for, Everyone is chosen, beside Juniper and Rowan. It says what Rowan has that is different, with a button, Give everyone Juniper’s.', caption: 'Limits for everyone. It says who has something different.' },
  holidays: { file: 'parent-holidays.webp', from: 'p-holidays', phone: true, at: page, alt: 'Days with no school, from the calendar chosen for Juniper: Christmas holidays, a training day and half term, with their dates.', caption: 'The days that are coming, as the calendar has them.' },
  sites: { file: 'parent-sites.webp', from: 'p-sites', phone: true, at: page, alt: 'Homework and other sites: a box for an address, then the sites listed as Homework, Fun at times school, and Fun.', caption: 'The list of sites, one for the whole home.' },
  plimits: { file: 'parent-limits-tab.webp', from: 'p-limits-tab', phone: true, at: page, alt: 'The tab Limits: Everyone first, with buttons to change everyone’s limits and calls. Then each child’s limits in sentences, with buttons to change them, set up codes and change calls.', caption: '**Limits**, in sentences.' },
  plaptops: { file: 'parent-laptops.webp', from: 'p-laptops', phone: true, at: page, alt: 'The tab Laptops: for each child, the laptop, when it was last heard from and its version. Buttons: Cut off this laptop, Join another laptop.', caption: '**Laptops**.' },
  pjoin: { file: 'parent-join.webp', from: 'p-join', phone: true, at: page, alt: 'Join a laptop for Juniper. A code of eight letters and numbers, and when it runs out.', caption: 'A code for one laptop. This one has long run out.' },
  // Home Assistant's own pages
  haAdd: { file: 'ha-add.webp', from: 'ha-add', crop: [380, 70, 620, 710], at: inside, alt: 'The form in Home Assistant: Address the laptops will use, Folder for the pictures, Parents, Children.', caption: 'The form, in Home Assistant.' },
  haConfigure: { file: 'ha-configure.webp', from: 'ha-configure', crop: [380, 80, 610, 660], at: inside, alt: 'Configure: a tick beside each parent, how many days to keep pictures, who a child can talk to, and a switch about something upsetting.', caption: '**Configure**.' },
  haChild: { file: 'ha-child.webp', from: 'ha-child', crop: [380, 104, 606, 614], at: inside, alt: 'Add a child: a first name, the calendars with their school holidays, and a switch to copy the comments in Google documents.', caption: '**Add child**.' },
  haDash: { file: 'ha-dash.webp', from: 'ha-dash', at: inside, alt: 'A Home Assistant dashboard with the newest picture, the fun left, buttons to give more, switches for calls and the limits.', caption: 'A dashboard made from Leftajar’s devices. Any login can look at it, but only a parent sees the picture.' },
  // What the child sees
  strip: { file: 'strip-fun.webp', from: 'strip-fun', crop: [480, 250, 886, 431], at: made, alt: 'A made-up racing game. At the bottom right, a small sign: Fun time, 1 hr of fun left.', caption: 'The sign at the bottom right of a fun page.' },
  funclosed: { file: 'fun-closed.webp', from: 'fun-closed', crop: [200, 10, 760, 330], at: made, alt: 'Fun is closed now. Homework sites still work. It says when fun opens again, and has a button to ask for 15 more minutes.', caption: 'After fun has closed for the evening.' },
  stillneed: { file: 'still-need.webp', from: 'still-need', crop: [320, 80, 726, 460], at: made, alt: 'Fun time has ended. A button says I still need this page. The half-typed words are shown in a box, to copy.', caption: 'A site on no list, when fun has ended. The words the child was typing are kept.' },
  mytime: { file: 'my-time.webp', from: 'my-time', crop: [200, 10, 760, 300], at: made, alt: 'My time: the fun left today, a box to say why, and a button, Ask for 15 more minutes.', caption: '**My time**. Saying why is up to the child.' },
  ask: { file: 'ask-answered.webp', from: 'ask-answered', crop: [200, 10, 760, 390], at: made, alt: 'Under What you asked for: 15 more minutes: Alex said not this time. Tea is ready.', caption: 'The answer, with who gave it and why.' },
  childday: { file: 'child-day.webp', from: 'child-day-full', crop: [240, 10, 886, 945], at: made, alt: 'The child’s own page, with the day’s pictures in rows.', caption: 'The child’s own pictures: the same ones that you see.' },
  codes: { file: 'code-box.webp', from: 'code-box', crop: [200, 10, 760, 320], at: made, alt: 'My time with a box called Code and a button, Use a code.', caption: 'Where the child types a code. The box is there only when this laptop has codes.' },
  films: { file: 'films-playing.webp', from: 'films-playing', crop: [200, 10, 1166, 671], at: made, alt: 'A film playing inside Leftajar, with a button, Keep this film in Leftajar, and the fun-time sign.', caption: 'A film saved on the laptop, in Leftajar’s own player.' },
  // The laptop itself. Taken by hand on a real one.
  extension: { file: 'extension.webp', at: laptop, alt: 'Leftajar’s details in chrome://extensions. It is on, the switch is grey, and there is no Remove button.', caption: 'Under **Details**: the switch at the top is grey and does not move.' },
  windows: { file: 'windows.webp', at: laptop, alt: 'Two Chrome windows side by side: a BBC Bitesize lesson and the game 2048. Both have the Leftajar sign in the toolbar.', caption: 'Homework beside a game. Both are pictured. The labels say that the game is using fun time.' },
  struck: { file: 'struck.webp', at: laptop, alt: 'A lesson on the left with the ordinary Leftajar sign in its toolbar. Childline on the right, where the sign is struck through in red.', caption: 'On Childline the sign is struck through: no picture of that page. The lesson beside it is still pictured.' },
  blocked: { file: 'blocked.webp', at: laptop, alt: 'A file address in Chrome that says: This page is blocked. Your organisation doesn’t allow you to view this site.', caption: 'A refused page.' },
  // Google's Admin console
  adminExtension: { file: 'console-panel.webp', at: consoleAt, alt: 'Leftajar’s panel in the console, at Policy for extensions, with the serverUrl text.', caption: '**Policy for extensions**. The grey bar hides a real address.' },
  adminBlockAll: { file: 'console-block-all.webp', at: consoleAt, alt: 'The setting Allow/block mode, locally applied. Play Store and Chrome Web Store both say Block all apps, admin manages allowlist.', caption: 'Both stores set to **Block all apps, admin manages allowlist**.' },
  adminSetting: { file: 'console-setting.webp', at: consoleAt, alt: 'The setting Incognito mode, with the unit Leftajar chosen on the left. It says Locally applied, and Disallow Incognito mode.', caption: 'One setting, on `Leftajar`. **Locally applied** means that it was set here. Look at the unit on the left before every save.' },
  adminUrls: { file: 'console-urls.webp', at: consoleAt, alt: 'URL blocking. Two boxes, Blocked URLs and Blocked URL exceptions, each showing five of its lines.', caption: '**URL blocking**. Each box scrolls, so check the whole list.' },
  adminRemove: { file: 'console-remove.webp', at: consoleAt, alt: 'The list of installation policies for the Leftajar row. The last one is Block, uninstall from Chrome.', caption: 'The list under **Installation policy**. **Block, uninstall from Chrome** is the last one.' },
};
