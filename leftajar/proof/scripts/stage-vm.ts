// Everything the ChromeOS test machine needs, in one new directory: node proof/scripts/stage-vm.ts --out <directory> --key <throwaway.pem>
//   [--versions 0.1.7,0.1.8]   the one to install and the one to update to. A machine that has seen a number ignores it for ever after, so go on
//   from the last. The default is 0.1.0,0.1.1. The key's own note of its last version refuses a number used before.
// Both are signed with a throwaway key, never the production one. Runs all the project's tests first, which takes a quarter of an hour.
import { cpSync, existsSync, mkdirSync, writeFileSync } from 'node:fs';
import { homedir } from 'node:os';
import { join, resolve } from 'node:path';
import { parseArgs } from 'node:util';
import { isNewer } from '@leftajar/contract';
import { workspace } from '@leftajar/release';
import { buildServers, pretendFamily, root } from './servers.ts';
import { throwawayReleases } from './throwaway.ts';

const { out: givenOut, key: givenKey, versions: givenVersions } = parseArgs({ options: { out: { type: 'string' }, key: { type: 'string' }, versions: { type: 'string', default: '0.1.0,0.1.1' } } }).values;
if (!givenOut || !givenKey) throw new Error('Say --out <new directory> and --key <throwaway key, made if it is not there>');
const [out, key] = [resolve(givenOut), resolve(givenKey)];
const versions = givenVersions.split(',');
const [from, to] = versions;
if (!from || !to || versions.length !== 2 || !isNewer(to, from)) throw new Error('--versions needs two, the older first, such as 0.1.7,0.1.8');
if (existsSync(out)) throw new Error(out + ' is already there');
if (key.startsWith(join(homedir(), '.config') + '/')) throw new Error('That looks like the production key. The test machine must never have it.');
/** On the test machine itself. Leftajar takes plain http from the laptop's own 127.0.0.1 and from nowhere else. */
const [family, updates] = ['http://127.0.0.1:8080', 'http://127.0.0.1:8081'];

let tested = false;
const { extensionId, of } = await throwawayReleases({ directory: join(out, 'made'), key, versions, test: () => { if (!tested) workspace.test(); tested = true; } });
buildServers();
cpSync(join(root, 'server/dist'), join(out, 'server'), { recursive: true });
cpSync(join(root, 'parent/dist'), join(out, 'pages'), { recursive: true });
cpSync(of(from), join(out, 'releases'), { recursive: true });
cpSync(of(to), join(out, 'release-' + to), { recursive: true });
const { settings, passphrase } = pretendFamily(out);
mkdirSync(join(out, 'data'));
writeFileSync(join(out, 'passphrase.txt'), passphrase + '\n', { mode: 0o600 });
// The form that the lab's dm.py reads: policies for the user, then each extension's own settings.
writeFileSync(join(out, 'pol.json'), JSON.stringify({
  user: {
    ExtensionSettings: JSON.stringify({ [extensionId]: { installation_mode: 'force_installed', update_url: updates + '/update/trial/update.xml', override_update_url: true, toolbar_pin: 'force_pinned' } }),
    IncognitoModeAvailability: 1,
  },
  ext: { [extensionId]: { serverUrl: family } },
}, null, 2) + '\n');
writeFileSync(join(out, 'start.sh'), `#!/bin/bash
# Starts both servers here, on 127.0.0.1:8080 and :8081, until Ctrl+C. Needs Node 22.18 or later.
# The test machine must reach them at those same two addresses of its own, for example with: ssh -R 8080:127.0.0.1:8080 -R 8081:127.0.0.1:8081
# Parent page: ${family}   Name: Alex   Passphrase: in passphrase.txt
set -eu
cd "$(dirname "$0")"
trap 'kill $(jobs -p) 2>/dev/null' EXIT
trap 'exit' INT TERM
LEFTAJAR_UPDATE_ORIGIN=${updates} LEFTAJAR_RELEASE_DIR=releases node server/updates.mjs &
LEFTAJAR_ORIGIN=${family} LEFTAJAR_DATA_DIR=data LEFTAJAR_RELEASE_DIR=releases LEFTAJAR_PARENT_DIR=pages \\
  LEFTAJAR_HOUSEHOLD=household.json LEFTAJAR_PICTURE_KEY='${settings['LEFTAJAR_PICTURE_KEY']}' node server/family.mjs &
wait
`, { mode: 0o700 });
writeFileSync(join(out, `give-${to}.sh`), `#!/bin/bash
# Publishes ${to}. The servers notice by themselves. The laptop is told at its next heartbeat, and then asks Chrome.
set -eu
cd "$(dirname "$0")"
cp release-${to}/trial/*.crx releases/trial/
cp release-${to}/trial/release.json releases/trial/release.json.tmp
mv releases/trial/release.json.tmp releases/trial/release.json
`, { mode: 0o700 });
console.log(`\n${out}\nExtension ${extensionId}\nstart.sh runs the servers, pol.json is the policy, give-${to}.sh publishes the update.`);
