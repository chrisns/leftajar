import { execFileSync, spawnSync } from 'node:child_process';
import { randomBytes } from 'node:crypto';
import { cpSync, mkdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { isIP } from 'node:net';
import { setDefaultCACertificates } from 'node:tls';
import { talkTo } from '../test/talk.ts';

const image = process.env['HOME_ASSISTANT_IMAGE'] ?? 'ghcr.io/home-assistant/home-assistant:2026.12.4';
export const docker = (...args: string[]): string => execFileSync('docker', args, { encoding: 'utf8' }).trim();
export const password = (): string => randomBytes(9).toString('base64url');

export function takeAway(name: string, out: string): void {
  spawnSync('docker', ['rm', '-f', name]);
  spawnSync('docker', ['volume', 'rm', name]);
  try { rmSync(out, { recursive: true, force: true }); } catch {
    // What Home Assistant wrote belongs to root where Docker keeps owners as they are, and then only root can remove it.
    spawnSync('docker', ['run', '--rm', '--entrypoint', 'sh', '-v', out + 'config:/config', image, '-c', 'rm -rf /config/* /config/.[!.]*']);
    rmSync(out, { recursive: true, force: true });
  }
}

type Wanted = {
  /** Of the container and of the disk with the pictures. */
  name: string;
  /** What it writes goes here. */
  out: string;
  /** This computer's own address. Its certificate is for this. */
  address: string;
  port: number;
  owner: { name: string; username: string };
  timeZone?: string;
};

/** A certificate for this computer's address, and the authority that a laptop must trust. */
function certify(out: string, address: string): void {
  const openssl = (...args: string[]): void => { execFileSync('openssl', args, { cwd: out, stdio: 'ignore' }); };
  const subject = `${isIP(address) ? 'IP' : 'DNS'}:${address}`;
  writeFileSync(out + 'leaf.cnf', `subjectAltName=${subject}\nbasicConstraints=CA:FALSE\nextendedKeyUsage=serverAuth\n`);
  openssl('req', '-x509', '-newkey', 'rsa:2048', '-nodes', '-keyout', 'authority.key', '-out', 'authority.pem', '-days', '365', '-subj', '/CN=Leftajar try-out authority',
    '-addext', 'basicConstraints=critical,CA:TRUE', '-addext', 'keyUsage=critical,keyCertSign');
  openssl('req', '-newkey', 'rsa:2048', '-nodes', '-keyout', 'config/privkey.pem', '-out', 'leaf.csr', '-subj', '/CN=Leftajar try-out');
  openssl('x509', '-req', '-in', 'leaf.csr', '-CA', 'authority.pem', '-CAkey', 'authority.key', '-set_serial', '1', '-days', '364', '-extfile', 'leaf.cnf', '-out', 'config/fullchain.pem');
  // So nobody can make another certificate that a laptop trusting this one would take.
  for (const file of ['authority.key', 'leaf.csr', 'leaf.cnf']) rmSync(out + file);
}

/** A Home Assistant in Docker that stays, with the integration in place but not yet added, and somebody who can sign in. */
export async function startHomeAssistant({ name, out, address, port, owner, timeZone = 'Europe/London' }: Wanted) {
  if (docker('ps', '-aq', '--filter', `name=^${name}$`) !== '') throw new Error('There is one already. Take it away first, with --remove');
  await import('./build.ts');
  const config = out + 'config/';
  rmSync(out, { recursive: true, force: true });
  mkdirSync(config + 'custom_components', { recursive: true });
  cpSync(import.meta.dirname + '/../dist/leftajar', config + 'custom_components/leftajar', { recursive: true });
  certify(out, address);
  setDefaultCACertificates([readFileSync(out + 'authority.pem', 'utf8')]);
  writeFileSync(config + 'configuration.yaml', [
    'default_config:', 'homeassistant:', '  time_zone: ' + timeZone, 'http:', '  ssl_certificate: /config/fullchain.pem', '  ssl_key: /config/privkey.pem', '',
  ].join('\n'));
  const origin = `https://${address}:${port}`;
  const talk = talkTo(() => origin);
  const { until, post, json, tokenFor, command } = talk;
  docker('volume', 'create', name);
  docker('run', '-d', '--name', name, '--restart', 'unless-stopped', '-p', `${port}:8123`, '-v', config + ':/config', '-v', name + ':/leftajar', image);
  await until('Home Assistant', async () => (await fetch(origin + '/manifest.json')).ok);
  const ownerPassword = password();
  const { auth_code } = await until('its first page', async () => json<{ auth_code: string }>(post('/api/onboarding/users',
    { ...owner, password: ownerPassword, client_id: origin + '/', language: 'en-GB' })));
  const token = await tokenFor(auth_code);
  const bearer = { authorization: 'Bearer ' + token };
  // Home Assistant takes new certificate settings back after five minutes, unless somebody says that they work.
  await command(token, { type: 'http/config/promote' });
  for (const step of ['core_config', 'analytics']) await json(post('/api/onboarding/' + step, {}, bearer));
  await json(post('/api/onboarding/integration', { client_id: origin + '/', redirect_uri: origin + '/' }, bearer));

  /** Not an administrator. */
  const addLogin = async (name: string, username: string): Promise<{ id: string; password: string }> => {
    const { user } = await command<{ user: { id: string } }>(token, { type: 'config/auth/create', name, group_ids: ['system-users'] });
    const secret = password();
    await command(token, { type: 'config/auth_provider/homeassistant/create', user_id: user.id, username, password: secret });
    return { id: user.id, password: secret };
  };
  const flow = (body: object, id = ''): Promise<{ flow_id: string; type: string; step_id?: string; errors?: object; result?: { entry_id: string } }> =>
    json(post('/api/config/config_entries/flow' + (id && '/' + id), body, bearer));
  const ownerId = (await command<{ id: string; name: string }[]>(token, { type: 'config/auth/list' })).find((user) => user.name === owner.name)!.id;

  /** A page with each laptop's newest picture, for parents only, and each child's times and controls. */
  async function makeDashboard(): Promise<void> {
    type Device = { id: string; name: string; model: string | null; manufacturer: string | null; identifiers: [string, string][] };
    type Entity = { entity_id: string; device_id: string | null; disabled_by: string | null };
    const devices = await until('the laptops', async () => {
      const found = (await command<Device[]>(token, { type: 'config/device_registry/list' })).filter((d) => d.manufacturer === 'Leftajar');
      return found.some((d) => d.model === 'Chromebook') && found;
    });
    const entities = (await command<Entity[]>(token, { type: 'config/entity_registry/list' })).filter((e) => e.disabled_by === null);
    const of = (device: Device, kinds: RegExp): string[] => entities.filter((e) => e.device_id === device.id && kinds.test(e.entity_id)).map((e) => e.entity_id).sort();
    const views = devices.filter((d) => d.model === 'Child').map((child) => ({
      title: child.name, path: child.name.toLowerCase().replaceAll(/[^a-z0-9]+/g, '-'), cards: [
        ...devices.filter((d) => d.model === 'Chromebook' && d.name.startsWith(child.name + ' ')).flatMap((laptop) => [
          // Not the entity, which is off and would be everybody's: only a parent sees this one.
          { type: 'picture', image: 'media-source://leftajar/newest/' + laptop.identifiers[0]![1] },
          { type: 'entities', title: laptop.name, entities: of(laptop, /^(sensor|binary_sensor)\./) },
        ]),
        { type: 'entities', title: 'Now', entities: [...of(child, /^(sensor|binary_sensor|event)\./), ...of(child, /^button\./), ...of(child, /^switch\..*stopped/)] },
        { type: 'entities', title: 'From tomorrow', entities: of(child, /^(number|time)\./) },
        { type: 'entities', title: 'Calls', show_header_toggle: false, entities: of(child, /^switch\..*calls/) },
      ],
    }));
    await command(token, { type: 'lovelace/dashboards/create', url_path: 'leftajar-laptops', title: 'Laptops', icon: 'mdi:laptop', mode: 'storage', show_in_sidebar: true, require_admin: false });
    await command(token, { type: 'lovelace/config/save', url_path: 'leftajar-laptops', config: { views } });
  }
  return { ...talk, origin, token, bearer, flow, addLogin, makeDashboard, ownerId, ownerPassword };
}
