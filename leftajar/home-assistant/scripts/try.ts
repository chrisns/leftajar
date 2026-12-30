// A Home Assistant with Leftajar in it and made-up people, to look round: npm run try -w @leftajar/home-assistant -- <this computer's address>
// It stays until you take it away: npm run try -w @leftajar/home-assistant -- --remove
// It has a certificate of its own that nothing trusts, so a browser warns once. A laptop would need home-assistant/dist/try/authority.pem first.
import { execFileSync, spawnSync } from 'node:child_process';
import { randomBytes, randomUUID } from 'node:crypto';
import { cpSync, mkdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { isIP } from 'node:net';
import { setDefaultCACertificates } from 'node:tls';
import { createClient, RulesDraft } from '@leftajar/contract';
import { exampleRules } from '@leftajar/contract/example';
import { chromium } from 'playwright';
import { talkTo } from '../test/talk.ts';

const image = process.env['HOME_ASSISTANT_IMAGE'] ?? 'ghcr.io/home-assistant/home-assistant:2026.12.4';
const name = 'leftajar-try';
const port = 8123;
const out = import.meta.dirname + '/../dist/try/';
const docker = (...args: string[]): string => execFileSync('docker', args, { encoding: 'utf8' }).trim();
const [address = ''] = process.argv.slice(2);
if (address === '--remove') {
  spawnSync('docker', ['rm', '-f', name]);
  spawnSync('docker', ['volume', 'rm', name]);
  rmSync(out, { recursive: true, force: true });
  console.log('Taken away');
  process.exit();
}
if (address === '') throw new Error("Say this computer's address, such as 192.0.2.10");
if (docker('ps', '-aq', '--filter', `name=^${name}$`) !== '') throw new Error('There is one already. Take it away first, with --remove');
await import('./build.ts');

const config = out + 'config/';
rmSync(out, { recursive: true, force: true });
mkdirSync(config + 'custom_components', { recursive: true });
cpSync(import.meta.dirname + '/../dist/leftajar', config + 'custom_components/leftajar', { recursive: true });
const openssl = (...args: string[]): void => { execFileSync('openssl', args, { cwd: out, stdio: 'ignore' }); };
const subject = `${isIP(address) ? 'IP' : 'DNS'}:${address}`;
writeFileSync(out + 'leaf.cnf', `subjectAltName=${subject}\nbasicConstraints=CA:FALSE\nextendedKeyUsage=serverAuth\n`);
openssl('req', '-x509', '-newkey', 'rsa:2048', '-nodes', '-keyout', 'authority.key', '-out', 'authority.pem', '-days', '90', '-subj', '/CN=Leftajar try-out authority',
  '-addext', 'basicConstraints=critical,CA:TRUE', '-addext', 'keyUsage=critical,keyCertSign');
openssl('req', '-newkey', 'rsa:2048', '-nodes', '-keyout', 'config/privkey.pem', '-out', 'leaf.csr', '-subj', '/CN=Leftajar try-out');
openssl('x509', '-req', '-in', 'leaf.csr', '-CA', 'authority.pem', '-CAkey', 'authority.key', '-set_serial', '1', '-days', '89', '-extfile', 'leaf.cnf', '-out', 'config/fullchain.pem');
// So nobody can make another certificate that a laptop trusting this one would take.
for (const file of ['authority.key', 'leaf.csr', 'leaf.cnf']) rmSync(out + file);
setDefaultCACertificates([readFileSync(out + 'authority.pem', 'utf8')]);
writeFileSync(config + 'configuration.yaml', [
  'default_config:', 'homeassistant:', '  time_zone: Europe/London', 'http:', '  ssl_certificate: /config/fullchain.pem', '  ssl_key: /config/privkey.pem', '',
].join('\n'));

const origin = `https://${address}:${port}`;
const { until, post, json, tokenFor, command } = talkTo(() => origin);
docker('volume', 'create', name);
docker('run', '-d', '--name', name, '--restart', 'unless-stopped', '-p', `${port}:8123`, '-v', config + ':/config', '-v', name + ':/leftajar', image);
await until('Home Assistant', async () => (await fetch(origin + '/manifest.json')).ok);
const [password, childPassword, passphrase] = [1, 2, 3].map(() => randomBytes(9).toString('base64url')) as [string, string, string];
const { auth_code } = await until('its first page', async () => json<{ auth_code: string }>(post('/api/onboarding/users',
  { name: 'Alex', username: 'alex', password, client_id: origin + '/', language: 'en-GB' })));
const token = await tokenFor(auth_code);
const bearer = { authorization: 'Bearer ' + token };
// Home Assistant takes new certificate settings back after five minutes, unless somebody says that they work.
await command(token, { type: 'http/config/promote' });
for (const step of ['core_config', 'analytics']) await json(post('/api/onboarding/' + step, {}, bearer));
await json(post('/api/onboarding/integration', { client_id: origin + '/', redirect_uri: origin + '/' }, bearer));
const { user: child } = await command<{ user: { id: string } }>(token, { type: 'config/auth/create', name: 'Juniper', group_ids: ['system-users'] });
await command(token, { type: 'config/auth_provider/homeassistant/create', user_id: child.id, username: 'juniper', password: childPassword });

const flow = (body: object, id = ''): Promise<{ flow_id: string; type: string }> => json(post('/api/config/config_entries/flow' + (id && '/' + id), body, bearer));
const { flow_id: id } = await flow({ handler: 'leftajar' });
await flow({ next_step_id: 'new' }, id);
await flow({ address: origin, folder: '/leftajar', children: ['Juniper', 'Rowan'], updates: 'trial' }, id);
const login = (await command<{ id: string; name: string }[]>(token, { type: 'config/auth/list' })).find((user) => user.name === 'Alex')!.id;
if ((await flow({ name: 'Alex', passphrase, login, another: false }, id)).type !== 'create_entry') throw new Error('It was not added');
await until('the family server', async () => (await fetch(origin + '/leftajar')).ok);

// A made-up afternoon on each child's laptop.
const cookie = (await post('/api/signIn', { name: 'Alex', passphrase })).headers.getSetCookie()[0]!.split(';')[0]!;
const parent = createClient({ origin, token: null, fetch: (request) => { request.headers.set('cookie', cookie); return fetch(request); } });
const area = { left: 0, top: 0, width: 1366, height: 768 };
const pages = [['Castles', '#8a5a2b'], ['The water cycle', '#2b6a8a'], ['Long division', '#5a2b8a'], ['A drawing of a fox', '#c2571a']] as const;
const browser = await chromium.launch();
try {
  const page = await browser.newPage({ viewport: area });
  const shoot = async (title: string, colour: string, width: number): Promise<string> => {
    await page.setViewportSize({ width, height: Math.round(width * 768 / 1366) });
    await page.setContent(`<body style="margin:0;height:100vh;display:grid;place-items:center;background:${colour};color:#fff;font:600 6vw system-ui">${title}`);
    return (await page.screenshot({ type: 'jpeg', quality: 60 })).toString('base64');
  };
  for (const [i, { childId, name: childName }] of (await parent('overview', {})).children.entries()) {
    const draft = RulesDraft.parse(i === 0 ? exampleRules.juniper : exampleRules.rowan);
    await parent('saveRules', { childId, basedOn: 0, from: 'today', draft });
    const { code } = await parent('makePairingCode', { childId });
    const paired = await createClient({ origin, token: null, fetch })('pair', { code, installId: randomUUID(), laptopName: i === 0 ? 'Blue laptop' : 'Red laptop', version: '0.2.0' });
    const laptop = createClient({ origin, token: paired.token, fetch });
    for (let back = 24; back > 0; back -= 1) {
      const [title, colour] = pages[(back + i) % pages.length]!;
      const at = new Date(Date.now() - back * 5 * 60_000).toISOString();
      await laptop('sendMinute', { id: randomUUID(), at, screens: [area], otherAppInFront: false, windows: [{
        pictured: true, source: { kind: 'window', windowId: 1, area, front: true }, page: { url: 'https://school.example/' + encodeURIComponent(title), title },
        picture: { id: randomUUID(), takenAt: at, mime: 'image/jpeg', full: await shoot(title, colour, 1366), small: await shoot(title, colour, 320) },
      }] });
    }
    await laptop('heartbeat', { sentAt: new Date().toISOString(), version: '0.2.0', waiting: 0, picturesFailing: false });
    console.log(childName + "'s laptop is in");
  }
} finally { await browser.close(); }
writeFileSync(out + 'logins.txt', [
  origin, '', `Home Assistant, as a parent:  alex / ${password}`, `Home Assistant, as a child:   juniper / ${childPassword}`, `Leftajar's own page, as Alex:  ${passphrase}`, '',
].join('\n'), { mode: 0o600 });
console.log(`It is at ${origin}, and the made-up logins are in home-assistant/dist/try/logins.txt`);
