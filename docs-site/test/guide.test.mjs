// The guide is followed by hand, so a wrong word in it is as bad as a wrong line of code. This holds it to the code and to its own promises.
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { test } from 'node:test';
import { groups } from '../nav.mjs';

const root = join(import.meta.dirname, '../..');
const plain = (s) => s.replaceAll('’', "'").replaceAll('“', '"').replaceAll('”', '"').replaceAll('**', '');
const code = (path) => plain(readFileSync(join(root, 'leftajar', path), 'utf8')).replaceAll("\\'", "'");
const ids = groups.flatMap((g) => g.pages.map((p) => p.id));
const page = Object.fromEntries(ids.map((id) => [id, plain(readFileSync(join(root, 'docs-site/pages', id + '.md'), 'utf8'))]));
const says = (id, ...words) => { for (const w of words) assert.ok(typeof w === 'string' ? page[id].includes(w) : w.test(page[id]), `${id}.md should say: ${w}`); };
const inOrder = (...some) => { const at = some.map((id) => ids.indexOf(id)); assert.deepEqual(at, at.toSorted((a, b) => a - b), some.join(', ') + ' should come in this order'); assert.ok(!at.includes(-1)); };

// Rows such as "| ... | `Policy` | `value` | ...".
const policies = new Map([...page['setup-policies'].matchAll(/^\|(?:.*\|)? `([A-Z]\w+)` \| `([^`]+)`/gm)].map((row) => [row[1], row[2]]));
const list = (policy) => JSON.parse(policies.get(policy) ?? '[]');

test('the ways round Leftajar that need no skill are shut, and so is what Google leaves open outside schools', () => {
  const wanted = {
    IncognitoModeAvailability: '1', TaskManagerEndProcessEnabled: 'false', ExtensionInstallBlocklist: '["*"]', DeveloperToolsAvailability: '2',
    CrostiniAllowed: 'false', VmManagementCliAllowed: 'false', SystemTerminalSshAllowed: 'false', UnaffiliatedDeviceArcAllowed: 'false', QuickUnlockModeAllowlist: '["PIN"]', SafeSitesFilterBehavior: '1', ForceGoogleSafeSearch: 'true',
    ForceYouTubeRestrict: '2', GenAiDefaultSettings: '2', DefaultNotificationsSetting: '2', SafeBrowsingProtectionLevel: '1',
    DisableSafeBrowsingProceedAnyway: 'true', DownloadRestrictions: '4',
  };
  for (const [policy, value] of Object.entries(wanted)) assert.equal(policies.get(policy), value, policy);
  for (const app of ['crosh', 'terminal', 'camera', 'gallery', 'canvas', 'gmail', 'google_chat']) assert.ok(list('SystemFeaturesDisableList').includes(app), app);
  // Settings is how a child joins Wi-Fi.
  assert.ok(!list('SystemFeaturesDisableList').includes('os_settings'));
  for (const address of ['javascript://*', 'file://*', 'data://*', 'chrome://set-time']) assert.ok(list('URLBlocklist').includes(address), address);
});

test('no page the parent is told to open is blocked, and nothing on the web is', () => {
  const blocked = list('URLBlocklist');
  assert.ok(blocked.length > 0);
  for (const entry of blocked) assert.match(entry, /^(javascript:\/\/\*|file:\/\/\*|data:\/\/\*|view-source:\*|chrome(-untrusted)?:\/\/[a-z-]+|chrome-untrusted:\/\/file-manager\/[a-z_/]+\.html)$/);
  for (const open of ['chrome://policy', 'chrome://extensions']) assert.ok(!blocked.includes(open), open);
});

test('the worst permissions are blocked, and none that Leftajar needs', () => {
  const blocked = list('blocked_permissions').concat(JSON.parse(/`blocked_permissions` \| `(\[.*?\])`/.exec(page['setup-policies'])[1]));
  for (const worst of ['cookies', 'debugger', 'proxy', 'webRequest', 'userScripts', 'nativeMessaging']) assert.ok(blocked.includes(worst), worst);
  const { permissions } = JSON.parse(code('extension/static/manifest.json'));
  assert.deepEqual(blocked.filter((name) => permissions.includes(name)), []);
});

test('help sites are exceptions, and are tried after every change', () => {
  says('setup-policies', 'URLAllowlist', '@@helpsites', /After every change to these policies.*childline\.org\.uk/);
});

test('the guide asks for the Chrome that the extension needs', () => {
  const { minimum_chrome_version: needed } = JSON.parse(code('extension/static/manifest.json'));
  assert.ok(ids.some((id) => page[id].includes(needed)), `Chrome ${needed} is on no page`);
});

test('the words quoted from a screen are on that screen', () => {
  const quoted = {
    'extension/src/setup.ts': ['Set up Leftajar', 'Server address', 'This laptop has joined. It belongs to', 'We have read this. Join and start pictures', 'Notes for a grown-up'],
    'extension/src/sign.ts': ['Pictures are on', 'No pictures of this page'],
  };
  const all = Object.values(page).join('\n');
  for (const [file, words] of Object.entries(quoted)) for (const w of words) {
    assert.ok(all.includes(w), `The guide no longer says "${w}". Take it out of this test`);
    assert.ok(code(file).includes(w), `${file} no longer says "${w}"`);
  }
});

test('the demo has the times, the keys and the steps that its page says', () => {
  const demo = code('home-assistant/scripts/demo.ts');
  const [, fun, free, warnAt, minutes] = /limits = \{ fun: (\d+), free: (\d+), warnAt: (\d+), code: (\d+) \}/.exec(demo);
  says('demo', `${fun} minutes of fun and ${free} free minutes`, `counting down from ${fun}. After ${fun - warnAt} minutes, a warning that ${warnAt} are left`, `The race opens for ${minutes} minutes`);
  for (const key of ['c', 'o', 'q']) { says('demo', new RegExp(`\\b${key} (shows|takes|ends)`)); assert.match(demo, new RegExp(`^  ${key}   `, 'm')); }
  const steps = (s, row) => [...s.matchAll(row)].map((m) => Number(m[1]));
  assert.deepEqual(steps(page['demo'], /^\| (\d+) \|/gm), steps(code('home-assistant/test/demo.ts'), /^ +await step\((\d+),/gm));
});

test('a busy child holds an update back for as long as the guide says', () => {
  says('use-updates', /up to an hour/);
  assert.match(code('extension/src/update.ts'), /longestWaitMs = 60 \* 60_000/);
});

test('a child is told before the pictures start, and before anything that watches more', () => {
  inOrder('child-before', 'child-tell');
  says('child-tell', '@@notice', 'Never use a child\'s account for your own things. Your mail would be in their pictures, and they can see them.', 'We will not show your pictures to any other child. Lock your laptop, or they can look.');
  says('use-messages', /tell/i);
  says('use-updates', /tell/i);
});

test('the account is made safe before a real child has one, and what it costs is said before setting up', () => {
  inOrder('setup-plan', 'setup-google', 'setup-policies', 'setup-laptop', 'setup-join', 'child-before');
  says('setup-plan', /£|cost/i);
  says('child-before', /super admin/i, 'Additional Google services');
});

test('if Google shuts an account nothing here makes it worse', () => {
  says('fix-account', '30 days', /false birthday/, 'Transfer ownership', /do not remove the managed person/i);
});

test('either parent alone can stop the pictures, and is told that turning the server off does not', () => {
  says('child-before', /Each parent, alone, has taken Leftajar off/);
  says('fix-back-out', /server off does not stop/i);
});

test('the two addresses that are used from outside stay', () => {
  for (const id of ['privacy', 'fix-quiet']) assert.ok(ids.includes(id), id);
  assert.ok(code('parent/src/views.ts').includes('https://chrisns.github.io/leftajar/fix-quiet.html'));
  says('fix-quiet', 'fix-bad-version.html');
});

test('every page can be reached, and none is unfinished', async () => {
  const { readdirSync } = await import('node:fs');
  assert.deepEqual(readdirSync(join(root, 'docs-site/pages')).map((f) => f.replace(/\.md$/, '')).toSorted(), ids.toSorted());
  for (const id of ids) assert.doesNotMatch(page[id], /^HELD$|\bTODO\b/m, id);
});
