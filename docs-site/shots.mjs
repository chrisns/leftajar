// Every picture on the site. `at` says where it came from, and is printed under it.
// A picture nobody has taken yet has `needed` (what it must show) in place of `file`. It is drawn as an empty frame and listed on shots.html.
// To fill one in: put the picture in images/, then swap `needed` for `file`, `alt` and `at`.
const vm28 = 'ChromeOS test machine, 28 December 2026';
const vm22 = 'ChromeOS test machine, 22 December 2026';
const page = 'The real page, with a pretend family';
const tried = 'The real page, fed by the test machine, 28 December 2026';

export const shots = {
  // On the laptop
  signin: { file: 'signed-out.webp', at: vm22, alt: 'The ChromeOS sign-in screen. One person in the middle, with a small arrow by the name. Along the bottom: Shut down, Browse as Guest and Add Person.', caption: 'The sign-in screen. The small arrow by a name opens the box that says who is the owner. **Browse as Guest** and **Add Person** are at the bottom. On your laptop, after this step, Browse as Guest should be gone.' },
  setup: { file: 'after-signin.webp', at: vm28, alt: 'A Chrome tab called Set up Leftajar, open by itself, with a list headed What this laptop does. The Leftajar sign in the toolbar has a red exclamation mark.', caption: '“Set up Leftajar” opens by itself a few seconds after signing in. The sign at the top right has a **!** until the laptop has joined.' },
  joinform: { file: 'join-form.webp', at: vm28, alt: 'The lower half of the set-up page: a box for the laptop’s name, a box for the code, and a button, We have read this. Join and start pictures.', caption: 'The form under the notice. There is no “Server address” box, because the address came from Google’s policy.' },
  addressbox: { file: 'address-box.webp', at: vm22, alt: 'The set-up page with an extra box at the top of the form, called Server address.', caption: 'What it looks like when the policy has **not** brought the address: a “Server address” box. The notice above the form has been reworded since.' },
  wrongcode: { file: 'wrong-code.webp', at: vm22, alt: 'The join form with a wrong code typed, and the words: That code did not work. Make a new one on the parent page.', caption: 'A wrong or used code. Nothing is lost: make a new one on your phone.' },
  joined: { file: 'joined.webp', at: vm28, alt: 'The set-up page now says: This laptop has joined. It belongs to Juniper. A button says See the pictures.', caption: 'Joined. Read the name out loud. “Juniper” is a pretend child.' },
  windows: { file: 'two-windows.webp', at: vm28, alt: 'Two Chrome windows side by side, one called Rivers homework and one called Rocket game. Both show the Leftajar sign in the toolbar.', caption: 'Two windows side by side. Both are pictured, and neither shows anything while it happens.' },
  struck: { file: 'sign-struck.webp', at: vm28, alt: 'A homework page on the left with the ordinary Leftajar sign. On the right, a search for a help service, where the sign is struck through in red.', caption: 'On the right, a search for a help service. The sign there is struck through: no picture of that page. The homework beside it is still pictured. The page is a stand-in, not Google’s own.' },
  policy: { file: 'policy.webp', at: vm22, alt: 'The page chrome://policy, with a Reload policies button, a box to filter policies by name, and a status panel that ends Policy cache OK.', caption: '`chrome://policy`. **Reload policies** is top left. The filter box beside it finds one setting. The user shown is Google’s pretend one.' },
  extlist: { file: 'extensions-list.webp', at: vm22, alt: 'The page chrome://extensions with one card, Leftajar. Its switch is grey and there is no Remove button.', caption: '`chrome://extensions`. The switch is grey, and there is no Remove button.' },
  extdetails: { file: 'extension-details.webp', at: vm28, alt: 'The details page for Leftajar: On, with a grey switch, version 0.1.0, and Read and change all your data on all websites.', caption: 'Under **Details**. The switch at the top did not move when pressed. “Pin to toolbar” does move, and hiding the sign does not stop the pictures.' },
  puzzle: { file: 'puzzle-menu.webp', at: vm22, alt: 'Chrome’s puzzle-piece menu, open. It says Extensions are not allowed on homework.example, with Leftajar listed below as Always on all sites, Installed by your administrator.', caption: 'Chrome’s own menu says extensions are “not allowed” here, while Leftajar works. That is only Chrome’s wording.' },
  taskman: { file: 'task-manager.webp', at: vm22, alt: 'Chrome’s task manager open over two windows. The End task button is grey.', caption: 'The task manager still opens, but its button to end a task is grey.' },
  locked: { file: 'locked.webp', at: vm22, alt: 'The ChromeOS lock screen, asking for a password, with a film still paused behind it.', caption: 'Locked. Nothing is pictured until somebody unlocks it.' },
  recap: { file: 'welcome-recap.webp', at: vm28, alt: 'ChromeOS’s Welcome Recap screen after signing in again, offering to open the earlier windows.', caption: 'ChromeOS’s own “Welcome Recap” after signing in again. That minute can say “Outside Chrome”. It is not an Android app.' },
  updated: { file: 'after-update.webp', at: vm28, alt: 'Two ordinary windows a few minutes after version 0.1.1 went in. Nothing on the screen says so.', caption: 'A few minutes after 0.1.1 went in. Nothing shows on the laptop, which is the point: look at the version on your phone.' },
  notes: { file: 'notes-open.webp', at: vm28, alt: 'The set-up page with Notes for a grown-up opened. Two lines with dates: Some pictures waited too long to be sent, so they were dropped, and Asking Chrome for an update: Took too long.', caption: '**Notes for a grown-up**, opened. Newest first. The clock had been put forward on purpose for this test.' },
  childkept: { file: 'child-kept.webp', at: vm28, alt: 'The foot of the child’s page. A quiet line says: Some pictures are put away. A grown-up will talk to you. Below it, the list of what the laptop does.', caption: 'What the child sees after something is locked away: one quiet line, with no name and no time.' },
  // The parent's phone
  psignin: { file: 'parent-sign-in.webp', phone: true, at: page, alt: 'The parent page on a phone, asking for a name and a passphrase.', caption: 'Signing in. Each parent has their own name and passphrase.' },
  phome: { file: 'parent-home.webp', phone: true, at: page, alt: 'The parent page on a phone. Two children at the top, each with the newest picture and when the laptop was last heard from. Below, today’s pictures in rows.', caption: 'The first screen: the newest picture for each child, then the day.' },
  pjoin: { file: 'parent-join-code.webp', phone: true, at: page, alt: 'A box on the phone: Join a laptop for Juniper. The code KTRM-4827. It works once, until 16:52.', caption: 'The code. It works once, for a few minutes, for the child named at the top.' },
  plaptops: { file: 'parent-laptops.webp', phone: true, at: page, alt: 'The Laptops part of the page. For each laptop: first joined, last heard from, last picture, version and Chrome. Buttons to cut it off or join another.', caption: '**Laptops**, near the bottom of the page. The version and the Chrome number are here.' },
  ppicture: { file: 'parent-picture.webp', phone: true, at: page, alt: 'One picture open on the phone, with its title and address, Keep this and Lock this away, a slider, and Earlier and Later.', caption: 'One picture, open. The bold words are what the page calls itself. The address is under them.' },
  pnot: { file: 'parent-not-pictured.webp', phone: true, at: 'The real page, fed by the test machine, 22 December 2026', alt: 'One minute with two windows. The left is pictured. The right is a grey box that says Not pictured, and nothing else.', caption: 'A page that was left out. You are told that there was a window, and nothing more.' },
  pgaps: { file: 'parent-gaps.webp', phone: true, at: page, alt: 'The panel What the gaps mean, opened, with a line for each kind of gap.', caption: '**What the gaps mean**, on the page itself.' },
  pworry: { file: 'parent-worry.webp', phone: true, at: page, alt: 'The panel If something worries you, opened, with what to do in each case.', caption: '**If something worries you**, on the page itself.' },
  paway: { file: 'parent-away.webp', phone: true, at: page, alt: 'Cannot reach home. This page works only on the home Wi-Fi. A Try again button.', caption: 'Away from home, or with the server off.' },
  keep1: { file: 'keep-asked.webp', phone: true, at: tried, alt: 'The Keep this box: what it holds, who will see, that there is no second copy, a box for a note, and a date to look again by.', caption: '**Keep this** says what it will do before it does it.' },
  keep2: { file: 'keep-done.webp', phone: true, at: tried, alt: '32 pictures kept. Look again by Monday 11 January. If nobody does, they are deleted on Monday 18 January.', caption: 'Kept, with the day they go.' },
  lock1: { file: 'lock-asked.webp', phone: true, at: tried, alt: 'The Lock this away box. Only for a naked or sexual picture of anyone under 18. This cannot be undone.', caption: '**Lock this away** cannot be undone.' },
  lock2: { file: 'lock-done.webp', phone: true, at: tried, alt: '2 pictures locked away, with six steps: close this page, do not copy it, ring the police today, write down what they said, switch the laptop off, tell your child they are not in trouble.', caption: 'Then it gives you the steps. The picture used in this test was a television test card.' },
  // The child's page
  childday: { file: 'child-day.webp', at: 'The real page, with a pretend child. The dark band at the top is only on this practice copy', alt: 'Juniper’s pictures, on a laptop. The Childline number and button come first, then the day’s pictures.', caption: 'What the child sees when they press the sign. Childline comes before the pictures.' },

  // Nobody has taken these yet: they need a real Google account, the Admin console or a real Chromebook.
  aSubs: { needed: '**Billing > Subscriptions**, with Cloud Identity Free in the list.', where: 'Admin console' },
  aLicence: { needed: '**Billing > License settings**, with the subscription showing **Off**.', where: 'Admin console' },
  aUnits: { needed: '**Directory > Organizational units**, with `Leftajar` open and `Trial`, `Child 1` and `Child 2` inside it.', where: 'Admin console' },
  aUser: { needed: '**Add new user**, with **Manage user’s password, organizational unit, and profile photo** open and `Trial` chosen.', where: 'Admin console' },
  aUserLicence: { needed: 'The pretend child’s **Licenses**, showing only Cloud Identity Free.', where: 'Admin console' },
  aExtAdd: { needed: '**Add Chrome app or extension by ID**, with **From a custom URL** chosen.', where: 'Admin console' },
  aExtPanel: { needed: 'The panel on the right for Leftajar: **Installation policy**, **Deployment settings** and **Policy for extensions**, all filled in.', where: 'Admin console' },
  aBlockAll: { needed: '**Allow/block mode** on the unit `Leftajar`, with **Block all apps, admin manages allowlist** chosen.', where: 'Admin console' },
  aSettings: { needed: '**Devices > Chrome > Settings** on `Leftajar`, with one setting found by name and saved.', where: 'Admin console' },
  aUrls: { needed: '**URL blocking**, with the blocked list and the help sites filled in.', where: 'Admin console' },
  aInherit: { needed: 'The same settings seen from `Trial`, each saying **Inherited**.', where: 'Admin console' },
  aRemove: { needed: 'The Leftajar row with **Block, uninstall from Chrome** chosen.', where: 'Admin console' },
  aPassword: { needed: '**Directory > Users**, the child, with **Reset password**, **Suspend** and **Security > Sign-in cookies**.', where: 'Admin console' },
  cOwner: { needed: 'The box that the small arrow by a name opens, with **(owner)** in it. Hide the address.', where: 'Real Chromebook' },
  cStorage: { needed: '**Settings > System preferences > Storage management**.', where: 'Real Chromebook' },
  cUpdate: { needed: '**Settings > About ChromeOS**, with the version and **Check for updates**.', where: 'Real Chromebook' },
  cPeople: { needed: '**Manage other people**, with guest browsing off and **Limit who can sign in** on. Hide the names.', where: 'Real Chromebook' },
  cParentCode: { needed: 'The **Enter parent code** box, empty.', where: 'Real Chromebook owned by a Family Link child' },
  cFamilyLink: { needed: 'Family Link, on the parent’s phone, at **Parent access code**. Hide the six digits.', where: 'Parent’s phone' },
  cSetup: { needed: '**Choose your setup**, with **For work** chosen.', where: 'Real Chromebook' },
  cGoogle: { needed: 'Google’s sign-in page, before anything is typed.', where: 'Real Chromebook' },
  cManaged: { needed: 'The message that the account is managed.', where: 'Real Chromebook' },
  cExtSettings: { needed: '`chrome://policy` with **Show more** pressed on `ExtensionSettings`, so that `override_update_url` can be read.', where: 'Real Chromebook' },
  cBlocked: { needed: '`chrome://net-export`, refused.', where: 'Real Chromebook' },
  cPin: { needed: '**Settings > Privacy and security > Lock screen and sign-in**, with the PIN box.', where: 'Real Chromebook' },
  cPolicyRemoved: { needed: 'The box that asks twice before **Remove account**. Stop there, and press the arrow to close it.', where: 'Real Chromebook' },
};
