// The integration in a real Home Assistant, in Docker: npm run live -w @leftajar/home-assistant
// Everything it makes is removed at the end: one container, one volume and one temporary directory. The people are made up.
import assert from 'node:assert/strict';
import { execFileSync, spawnSync } from 'node:child_process';
import { createHash, randomBytes, randomUUID } from 'node:crypto';
import { cpSync, mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { setTimeout as pause } from 'node:timers/promises';
import { connect, setDefaultCACertificates, type TLSSocket } from 'node:tls';
import { createClient, limits, routes, RulesDraft, type Call, type MinuteUpload, type RouteName } from '@leftajar/contract';
import { exampleRules } from '@leftajar/contract/example';
import { chromium, type Locator, type Page } from 'playwright';
import { makeCertificates } from '../../server/test/certificates.ts';
import { talkTo } from './talk.ts';
import '../scripts/build.ts';

const homeAssistant = process.env['HOME_ASSISTANT_IMAGE'] ?? 'ghcr.io/home-assistant/home-assistant:2026.12.4';
const name = 'leftajar-live-' + randomUUID().slice(0, 8);
const work = mkdtempSync(join(tmpdir(), 'leftajar-ha-'));
const config = join(work, 'config');
const certificates = makeCertificates({ good: 60 });
setDefaultCACertificates([certificates.ca]);
const docker = (...args: string[]): string => execFileSync('docker', args, { encoding: 'utf8' }).trim();
const inside = (script: string): string => docker('exec', name, 'sh', '-c', script);
const passed = (what: string): void => { console.log('ok    ' + what); };
/** In every title and address sent, so that we can look for them where they must not be. */
const mark = 'zq' + randomBytes(6).toString('hex');
const { until, post, json, tokenFor, signIn, command, parentCall } = talkTo(() => origin);
let origin = '';

type Step = { flow_id: string; type: string; step_id?: string; menu_options?: string[]; errors?: Record<string, string>; result?: { entry_id: string; state: string }; reason?: string };

const started = (): Promise<unknown> => until('Home Assistant', async () => (await fetch(origin + '/manifest.json')).ok);
function findOrigin(): void { origin = 'https://localhost:' + docker('port', name, '8123/tcp').split('\n')[0]!.split(':').pop()!; }
const running = (): Promise<unknown> => until('the server', () => parent('overview', {}), 60);
let parent: Call;

try {
  mkdirSync(join(config, 'custom_components'), { recursive: true });
  mkdirSync(join(config, 'www'));
  cpSync(import.meta.dirname + '/../dist/leftajar', join(config, 'custom_components/leftajar'), { recursive: true });
  writeFileSync(join(config, 'fullchain.pem'), certificates.named.good.cert);
  writeFileSync(join(config, 'privkey.pem'), certificates.named.good.key);
  writeFileSync(join(config, 'configuration.yaml'), [
    'recorder:', 'history:', 'logbook:', 'media_source:', 'backup:', 'config:', 'frontend:', 'automation:', '  - alias: Treat', '    triggers: [{ trigger: event, event_type: treat }]',
    '    actions: [{ action: button.press, target: { entity_id: button.juniper_give_15_more_minutes } }]', '  - alias: Chain', '    triggers: [{ trigger: event, event_type: chain }]', '    actions: [{ action: automation.trigger, target: { entity_id: automation.treat } }]',
    '  - alias: Sends', '    triggers: [{ trigger: event, event_type: sends }]', '    actions: [{ event: treat }]',
    '  - alias: Turns', '    triggers: [{ trigger: event, event_type: turns }]', '    actions: [{ action: input_boolean.toggle, target: { entity_id: input_boolean.helper } }]',
    '  - alias: Turned', '    triggers: [{ trigger: state, entity_id: input_boolean.helper }]', '    actions: [{ action: button.press, target: { entity_id: button.juniper_give_15_more_minutes } }]',
        // Three in a row, the last by way of the one before it.
    '  - alias: Far', '    triggers: [{ trigger: event, event_type: far }]', '    actions: [{ action: automation.trigger, target: { entity_id: automation.turns } }]',
    'input_boolean:', '  helper:', 'logger:', '  default: info', 'homeassistant:', '  time_zone: Europe/London',
    'http:', '  ssl_certificate: /config/fullchain.pem', '  ssl_key: /config/privkey.pem',
    '  use_x_forwarded_for: true', '  trusted_proxies: [172.16.0.0/12, 192.168.0.0/16, 10.0.0.0/8, 127.0.0.1]', '',
  ].join('\n'));
  docker('volume', 'create', name);
  docker('run', '-d', '--name', name, '-p', '127.0.0.1::8123', '-v', config + ':/config', '-v', name + ':/leftajar', homeAssistant);
  findOrigin();
  await started();
  const user = { name: 'Alex', username: 'alex', password: randomUUID(), client_id: origin + '/', language: 'en' };
  const { auth_code } = await until('onboarding', async () => json<{ auth_code: string }>(post('/api/onboarding/users', user)));
  const administrator = await tokenFor(auth_code);
  // Else it takes its new certificate settings back after five minutes.
  await command(administrator, { type: 'http/config/promote' });
  const bearer = { authorization: 'Bearer ' + administrator };
  // Until these are answered it shows everybody its first questions, whatever they came for.
  for (const step of ['core_config', 'analytics']) await json(post('/api/onboarding/' + step, {}, bearer));
  await json(post('/api/onboarding/integration', { client_id: origin + '/', redirect_uri: origin + '/' }, bearer));
  passed('Home Assistant is up, with an administrator');

  const { version } = JSON.parse(readFileSync(import.meta.dirname + '/../../extension/package.json', 'utf8')) as { version: string };
  assert.equal((await command<{ version: string }>(administrator, { type: 'manifest/get', integration: 'leftajar' })).version, version);
  passed("it shows the extension's own version number, " + version);
  const flow = (body: object, id = ''): Promise<Step> => json<Step>(post('/api/config/config_entries/flow' + (id && '/' + id), body, bearer));
  // Sam is a parent who does not look after Home Assistant. Juniper is a child. The mirror is a screen on the wall, and may only look.
  const addLogin = async (called: string, group = 'system-users'): Promise<{ id: string; password: string; token: string }> => {
    const { user: { id } } = await command<{ user: { id: string } }>(administrator, { type: 'config/auth/create', name: called, group_ids: [group] });
    const password = randomUUID();
    await command(administrator, { type: 'config/auth_provider/homeassistant/create', user_id: id, username: called.toLowerCase(), password });
    return { id, password, token: await signIn(called.toLowerCase(), password) };
  };
  const [sam, young, mirror] = [await addLogin('Sam'), await addLogin('Juniper'), await addLogin('Mirror', 'system-read-only')];
  const me = (await command<{ id: string; name: string }[]>(administrator, { type: 'config/auth/list' })).find((u) => u.name === 'Alex')!;
  const { flow_id: id, step_id } = await flow({ handler: 'leftajar' });
  assert.equal(step_id, 'new');
  const good = { address: origin, folder: '/leftajar', parents: [me.id, sam.id], children: ['Juniper', 'Rowan'] };
  for (const [change, errors] of [
    [{ address: 'http://192.0.2.10:8123' }, { address: 'address' }],
    [{ address: 'https://home.example.org/leftajar' }, { address: 'address' }],
    [{ folder: '/config/pictures' }, { folder: 'folder_missing' }],
    [{ folder: '/config' }, { folder: 'folder_backed_up' }],
    [{ folder: '/' }, { folder: 'folder_backed_up' }],
    [{ folder: '/var' }, { folder: 'folder_in_container' }],
    [{ parents: [] }, { parents: 'parents' }],
  ] as const) assert.deepEqual((await flow({ ...good, ...change }, id)).errors, errors);
  passed('it refuses plain http, and every folder that is backed up or would be lost');
  const made = await flow(good, id);
  assert.equal(made.type, 'create_entry');
  parent = parentCall(administrator);
  const sams = parentCall(sam.token);
  await running();
  passed('it is added, and its server starts');

  assert.deepEqual([(await parent('overview', {})).you, (await sams('overview', {})).you], ['Alex', 'Sam']);
  const [child, other] = (await parent('overview', {})).children;
  const { code } = await parent('makePairingCode', { childId: child!.childId });
  const { token } = await createClient({ origin, token: null, fetch })('pair', { code, installId: randomUUID(), laptopName: 'Blue laptop', version: '0.2.0' });
  const laptop = createClient({ origin, token, fetch });
  passed("each parent is known by their Home Assistant login, and a laptop joins with none");

  /** The smallest there is that a browser can draw. */
  const jpeg = '/9j/4AAQSkZJRgABAQEASABIAAD/2wBDAP//////////////////////////////////////////////////////////////////////////////////////wgALCAABAAEBAREA/8QAFBABAAAAAAAAAAAAAAAAAAAAAP/aAAgBAQABPxA=';
  const area = { left: 0, top: 0, width: 1366, height: 768 };
  const picture = (size: number): string => Buffer.concat([Buffer.from([0xff, 0xd8, 0xff, 0xe0]), randomBytes(size)]).toString('base64');
  const minute = (sizes: number[]): MinuteUpload => {
    const at = new Date(Date.now() - 60_000).toISOString();
    return { id: randomUUID(), at, screens: [area], otherAppInFront: false, windows: sizes.map((size, i) => ({
      pictured: true, source: { kind: 'window', windowId: i + 1, area, front: i === 0 }, page: { url: `https://${mark}.example/page`, title: 'Title ' + mark },
      picture: { id: randomUUID(), takenAt: at, mime: 'image/jpeg', full: picture(size), small: picture(1000) },
    })) };
  };
  const small = minute([20_000]);
  await laptop('sendMinute', small);
  const id1 = small.windows[0]!.pictured ? small.windows[0]!.picture.id : '';
  const pictureUrl = (id: string): string => `${origin}/api/leftajar/picture/${id}/full`;
  const shown = await fetch(pictureUrl(id1), { headers: { authorization: 'Bearer ' + sam.token } });
  assert.equal(shown.status, 200);
  assert.equal(Buffer.from(await shown.arrayBuffer()).toString('base64'), small.windows[0]!.pictured ? small.windows[0]!.picture.full : '');
  assert.match(shown.headers.get('cache-control') ?? '', /no-store/);
  // As big as a minute can be: more than the 16 MiB that Home Assistant itself takes.
  const big = minute([2_990_000, 2_990_000, 2_990_000, 2_990_000]);
  assert.ok(JSON.stringify(big).length > 15_900_000 && JSON.stringify(big).length < limits.bodyBytes);
  await laptop('sendMinute', big);
  // By its own day, which is not today when this runs at midnight.
  const localDate = new Intl.DateTimeFormat('en-CA', { timeZone: 'Europe/London' }).format(new Date(small.at));
  assert.ok(JSON.stringify(await parent('day', { childId: child!.childId, localDate })).includes(mark));
  passed('pictures arrive and come back the same, up to the biggest minute there can be');

  const draft = RulesDraft.parse(exampleRules.juniper);
  draft.calendar = { terms: [], daysOff: [], knownUntil: '2026-01-01', chosen: [] }; // As a family starts: the days off come from a calendar.
  await parent('saveRules', { childId: child!.childId, basedOn: 0, from: 'today', draft });
  // The first is answered at once, whatever it asks for.
  await laptop('checkIn', { waitSeconds: 0, rulesVersion: 1, rulesRefused: null, done: [] });
  const held = Date.now();
  const { rulesVersion } = await laptop('checkIn', { waitSeconds: 4, rulesVersion: 1, rulesRefused: null, done: [] });
  assert.equal(rulesVersion, 1);
  assert.ok(Date.now() - held > 3000);
  const waiting = laptop('checkIn', { waitSeconds: 25, rulesVersion: 1, rulesRefused: null, done: [] });
  await new Promise((resolve) => { setTimeout(resolve, 500); });
  await parent('press', { childId: child!.childId, id: randomUUID(), press: { kind: 'give', minutes: 10 } });
  const { orders } = await waiting;
  assert.equal(orders.length, 1);
  assert.ok(Date.now() - held < 15_000);
  await laptop('raiseFlag', { id: randomUUID(), at: new Date().toISOString(), pictureId: id1, what: 'something-else' });
  passed('limits reach a waiting laptop at once, and the upset button is heard');

  // Everybody else with a Home Assistant login. Each thing a parent can do is asked for by name, whatever the page would have shown them.
  const parentsCalls = (Object.keys(routes) as RouteName[]).filter((call) => routes[call].caller === 'parent');
  for (const [who, theirs] of Object.entries({ child: young.token, mirror: mirror.token })) {
    for (const call of parentsCalls) await assert.rejects(command(theirs, { type: 'leftajar/call', name: call, input: { childId: child!.childId } }), /not_a_parent/, `${who}: ${call}`);
    await assert.rejects(command(theirs, { type: 'leftajar/subscribe' }), /not_a_parent/, who);
    assert.equal((await fetch(pictureUrl(id1), { headers: { authorization: 'Bearer ' + theirs } })).status, 404, who);
  }
  assert.equal((await post('/api/config/config_entries/flow', { handler: 'leftajar' }, { authorization: 'Bearer ' + young.token })).status, 401);
  // And from outside, with a login or without, there is no such address at all. A laptop's own calls want the laptop's own token.
  for (const headers of [bearer, { authorization: 'Bearer ' + token }, {}] as Record<string, string>[]) {
    for (const call of parentsCalls) assert.equal((await post('/api/' + call, {}, headers)).status, 404, call);
    for (const gone of ['signIn', 'signOut']) assert.equal((await post('/api/' + gone, {}, headers)).status, 404, gone);
  }
  assert.equal((await fetch(pictureUrl(id1))).status, 401);
  assert.equal((await fetch(`${origin}/api/picture/${id1}/full`, { headers: bearer })).status, 401);
  assert.equal((await post('/api/myDay', { localDate: null }, bearer)).status, 401);
  // A laptop's calls are not for a parent's login, and nobody can say that they are somebody else.
  await assert.rejects(command(administrator, { type: 'leftajar/call', name: 'myDay', input: {} }), /invalid_format/);
  await assert.rejects(command(administrator, { type: 'leftajar/call', name: 'overview', input: {}, who: 'Sam' }), /invalid_format/);
  passed("a child's login, the mirror's, and nobody's: no call answers them, and no parent's call has an address outside");
  assert.ok((await fetch(origin + '/api/config', { headers: { authorization: 'Bearer ' + young.token } })).ok);
  for (let i = 0; i < 12; i += 1) await fetch(`${origin}/api/picture/${id1}/full`);
  assert.equal(inside('cat /config/ip_bans.yaml 2>/dev/null || true'), '');
  passed('a refused laptop is not taken for somebody guessing Home Assistant passwords');

  // ---------- Home Assistant's own devices, controls and media ----------
  type State = { entity_id: string; state: string; attributes: Record<string, unknown> };
  const states = (): Promise<State[]> => json<State[]>(fetch(origin + '/api/states', { headers: bearer }));
  const state = async (entity: string): Promise<State | undefined> => (await states()).find((s) => s.entity_id === entity);
  const act = (who: string, action: string, data: object): Promise<Response> => post('/api/services/' + action.replace('.', '/'), data, { authorization: 'Bearer ' + who });
  await laptop('heartbeat', { sentAt: new Date().toISOString(), version: '0.2.0', waiting: 0, picturesFailing: false });
  await until('the laptop in Home Assistant', async () => (await state('binary_sensor.juniper_blue_laptop_being_heard'))?.state === 'on', 30);
  const devices = await command<{ name: string; model: string; via_device_id: string | null; id: string }[]>(administrator, { type: 'config/device_registry/list' });
  const [juniper, blue] = [devices.find((d) => d.name === 'Juniper'), devices.find((d) => d.name === 'Juniper Blue laptop')];
  assert.equal(blue?.via_device_id, juniper?.id);
  for (const entity of ['sensor.juniper_fun_time_left', 'sensor.juniper_fun', 'switch.juniper_fun_stopped_for_today', 'number.juniper_fun_on_a_school_day', 'time.juniper_fun_shuts_before_a_school_day', 'switch.juniper_zoom_calls_allowed']) {
    assert.ok(!['unavailable', 'unknown', undefined].includes((await state(entity))?.state), entity);
  }
  assert.equal((await state('binary_sensor.juniper_something_to_look_at'))?.state, 'on');
  passed('each child and laptop is a device, with its times and controls');

  const orderBy = async (): Promise<[string, string][]> => (await parent('control', {})).children[0]!.orders.map(({ order }) => [order.what!.kind, order.by!]);
  const before = (await orderBy()).length;
  assert.ok((await act(administrator, 'button.press', { entity_id: 'button.juniper_give_15_more_minutes' })).ok);
  assert.deepEqual((await orderBy()).slice(before), [['give', 'Alex']]);
  assert.ok((await act(administrator, 'leftajar.give_time', { device_id: juniper!.id, minutes: 7 })).ok);
  assert.ok((await act(administrator, 'switch.turn_on', { entity_id: 'switch.juniper_fun_stopped_for_today' })).ok);
  await until('fun stopped', async () => (await state('sensor.juniper_fun'))?.state === 'stopped', 30);
  assert.ok((await act(administrator, 'switch.turn_off', { entity_id: 'switch.juniper_fun_stopped_for_today' })).ok);
  assert.equal((await orderBy()).some(([kind]) => kind === 'stop-fun'), false);
  assert.ok((await act(administrator, 'number.set_value', { entity_id: 'number.juniper_fun_on_a_school_day', value: 25 })).ok);
  assert.ok((await act(administrator, 'time.set_value', { entity_id: 'time.juniper_fun_shuts_before_a_school_day', time: '18:30:00' })).ok);
  assert.ok((await act(administrator, 'switch.turn_off', { entity_id: 'switch.juniper_zoom_calls_allowed' })).ok);
  const { rules } = (await parent('control', {})).children[0]!;
  assert.deepEqual([rules.at(-1)!.days.school.funMinutes, rules.at(-1)!.nights.beforeSchool.funCloses, rules.at(-1)!.savedBy], [25, '18:30', 'Alex']);
  assert.notEqual(rules[0]!.days.school.funMinutes, 25, "today's rules must stay as they were");
  assert.deepEqual((await parent('overview', {})).children[0]!.callRules?.allowed, ['meet', 'teams', 'other']);
  assert.equal((await laptop('heartbeat', { sentAt: new Date().toISOString(), version: '0.2.0', waiting: 0, picturesFailing: false })).callRules?.allowed.includes('zoom'), false);
  passed('minutes, times, calls and stopping fun work from Home Assistant, in the name of the parent who pressed');
  const wrong = await act(administrator, 'time.set_value', { entity_id: 'time.juniper_fun_shuts_before_a_school_day', time: '03:00:00' });
  assert.equal(wrong.ok, false);

  const given = (await orderBy()).length;
  await json(post('/api/events/treat', {}, bearer));
  await until('the automation', async () => (await orderBy()).length > given, 15);
  assert.deepEqual((await orderBy()).at(-1), ['give', 'Home Assistant']);
  passed('an automation can give time, and the child is told that it was one');

  const count = (await orderBy()).length;
  for (const [action, data] of [
    ['button.press', { entity_id: 'button.juniper_give_15_more_minutes' }], ['switch.turn_on', { entity_id: 'switch.juniper_fun_stopped_for_today' }],
    ['switch.turn_on', { entity_id: 'switch.juniper_zoom_calls_allowed' }], ['number.set_value', { entity_id: 'number.juniper_fun_on_a_school_day', value: 200 }],
    ['leftajar.give_time', { device_id: juniper!.id, minutes: 60 }],
  ] as const) assert.equal((await act(young.token, action, data)).ok, false, action);
  assert.equal((await orderBy()).length, count);
  passed('a child\'s login can press none of them');
  // Home Assistant lets any login run an automation by hand, and the run no longer says whose it was.
  for (const automation of ['automation.treat', 'automation.chain', 'automation.sends', 'automation.turns', 'automation.far']) await act(young.token, 'automation.trigger', { entity_id: automation });
  await new Promise((resolve) => { setTimeout(resolve, 2000); });
  assert.equal((await orderBy()).length, count);
  for (const [i, automation] of ['automation.treat', 'automation.chain', 'automation.sends', 'automation.turns', 'automation.far'].entries()) {
    assert.ok((await act(administrator, 'automation.trigger', { entity_id: automation })).ok);
    await until(automation, async () => (await orderBy()).length === count + i + 1, 15);
  }
  await json(post('/api/events/chain', {}, bearer));
  await until('an automation that runs another', async () => (await orderBy()).length === count + 6, 15);
  passed('nor by running an automation by hand, which a parent still can');

  type Media = { media_content_id: string; title: string; thumbnail: string | null; can_expand: boolean; children?: Media[] };
  const browse = (who: string, id: string): Promise<Media> => command<Media>(who, { type: 'media_source/browse_media', media_content_id: id });
  const resolve = (who: string, id: string): Promise<{ url: string; mime_type: string }> => command(who, { type: 'media_source/resolve_media', media_content_id: id });
  let folder = await browse(administrator, 'media-source://leftajar');
  assert.deepEqual(folder.children!.map((c) => c.title), ['Juniper', 'Rowan']);
  while (folder.children![0]!.can_expand) folder = await browse(administrator, folder.children![0]!.media_content_id);
  assert.equal(folder.children!.length >= 1, true);
  assert.equal(JSON.stringify(folder).includes(mark), false);
  const seen = folder.children!.find((c) => c.media_content_id.endsWith(id1))!;
  const { url } = await resolve(administrator, seen.media_content_id);
  const media = await fetch(origin + url);
  assert.equal(Buffer.from(await media.arrayBuffer()).toString('base64'), small.windows[0]!.pictured ? small.windows[0]!.picture.full : '');
  assert.match(media.headers.get('cache-control') ?? '', /no-store/);
  assert.equal((await fetch(origin + seen.thumbnail!, { headers: bearer })).status, 200);
  passed('a parent finds the pictures in the media browser, by child, day and hour');

  const deviceId = (await parent('overview', {})).children[0]!.laptops[0]!.deviceId;
  const newest = 'media-source://leftajar/newest/' + deviceId;
  for (const id of ['media-source://leftajar', folder.media_content_id]) await assert.rejects(browse(young.token, id), /for parents/);
  for (const id of [seen.media_content_id, newest]) await assert.rejects(resolve(young.token, id), /for parents/);
  // But for one: the newest, once a parent turns that on. It is an entity, and so is everybody's.
  const off = (await command<{ entity_id: string; disabled_by: string | null }[]>(administrator, { type: 'config/entity_registry/list' })).find((e) => e.entity_id === 'image.juniper_blue_laptop_newest_picture');
  assert.equal(off?.disabled_by, 'integration');
  await command(administrator, { type: 'config/entity_registry/update', entity_id: off.entity_id, disabled_by: null });
  const image = await until('the newest picture', async () => { const s = await state('image.juniper_blue_laptop_newest_picture'); return s?.attributes['entity_picture'] && !['unknown', 'unavailable'].includes(s.state) ? s : null; }, 90); // Home Assistant waits half a minute before it reads Leftajar again.
  await running();
  const everybodys = origin + String(image.attributes['entity_picture']);
  const newestShown = await fetch(everybodys, { headers: { authorization: 'Bearer ' + young.token } });
  assert.equal(newestShown.status, 200);
  for (const file of ['/config/www/saved.jpg', '/media/saved.jpg']) {
    for (const who of [young.token, administrator]) await act(who, 'image.snapshot', { entity_id: image.entity_id, filename: file });
    assert.equal(inside(`ls ${file} 2>/dev/null || true`), '', file);
  }
  const bigPictures = big.windows.flatMap((w) => (w.pictured ? [w.picture.full] : []));
  assert.ok(bigPictures.includes(Buffer.from(await newestShown.arrayBuffer()).toString('base64')));
  const childSees = JSON.stringify(await json(fetch(origin + '/api/states', { headers: { authorization: 'Bearer ' + young.token } })));
  for (const secret of [mark, id1, 'upset', 'spoke_up']) assert.equal(childSees.includes(secret), false, secret);
  passed('a child\'s login finds no picture but the newest, and nothing of what anybody said');

  // A made-up code: the laptop checks them, so home only has to make the secret, hand it over, and hear what was used.
  const { secret } = await parent('setCodes', { deviceId, change: { what: 'make', minutes: 60 } });
  const ask = { rulesVersion: 0, rulesRefused: null, done: [], holdSeconds: 0 };
  const { codes } = await laptop('checkIn', { ...ask, codes: 0 } as never);
  assert.deepEqual([secret?.length, codes?.secret, codes?.minutes], [32, secret, 60]);
  await laptop('checkIn', { ...ask, codes: codes!.version } as never);
  const usedAt = new Date().toISOString();
  await laptop('sendCodes', { codes: [{ id: randomUUID(), at: usedAt, what: { kind: 'code', from: usedAt, to: new Date(Date.now() + 3_600_000).toISOString(), gives: [{ day: localDate, minutes: 60 }] } }] });
  const told = (await parent('control', {})).children.find((c) => c.childId === child!.childId)!.laptops.find((l) => l.deviceId === deviceId)!.codes!;
  assert.deepEqual([told.onLaptop, told.used.map((u) => u.minutes)], [true, [60]]);
  assert.equal(JSON.stringify(await json(fetch(origin + '/api/states', { headers: bearer }))).includes(secret!), false);
  passed('one-time codes: the secret goes to the laptop and to no entity, and a used code is heard of');

  const { exposed_entities: exposed } = await command<{ exposed_entities: Record<string, Record<string, boolean>> }>(administrator, { type: 'homeassistant/expose_entity/list' });
  assert.deepEqual(Object.entries(exposed).filter(([entity, to]) => entity.includes('juniper') && Object.values(to).some(Boolean)), []);
  passed('no voice assistant is told of them');

  const latest = (await resolve(administrator, newest)).url;
  const bigIds = big.windows.flatMap((w) => (w.pictured ? [w.picture.id] : []));
  assert.ok(bigIds.some((id) => latest.includes(id)));
  await parent('lockPictures', { pictureIds: [id1] });
  assert.equal((await fetch(origin + url)).status, 404);
  assert.equal((await fetch(origin + latest)).status, 404, 'the same page, so it was locked away too');
  assert.notEqual((await fetch(everybodys)).status, 200, 'nor in the entity');
  await until('Home Assistant to forget it', async () => resolve(administrator, newest).then(() => false, () => true), 30);
  const left: string[] = [];
  const walk = async (id: string): Promise<void> => { for (const c of (await browse(administrator, id)).children ?? []) { left.push(c.media_content_id); if (c.can_expand) await walk(c.media_content_id); } };
  await walk('media-source://leftajar');
  assert.equal(left.some((id) => id.includes(id1) || bigIds.some((b) => id.includes(b))), false);
  passed('what is locked away is gone from the media browser at once, even from a link already made');

  const last = minute([20_000]);
  last.windows[0]!.pictured && (last.windows[0]!.page.url = 'https://other.example/', last.windows[0]!.page.title = mark);
  await laptop('sendMinute', last);
  const id2 = last.windows[0]!.pictured ? last.windows[0]!.picture.id : '';
  await laptop('sendCalls', { calls: [{ id: randomUUID(), service: 'meet', from: new Date(Date.now() - 60_000).toISOString(), to: new Date().toISOString() }] });
  const call = await until('the call', async () => { const s = await state('event.juniper_video_call'); return s && s.state !== 'unknown' ? s : null; }, 30);
  assert.equal(call.attributes['service'], 'Google Meet');
  passed('a call is an event with its service and time');

  // Told in so many words, only once a parent chooses it. The same form takes a login away.
  const options = (body: object, of = ''): Promise<Step> => json<Step>(post('/api/config/config_entries/options/flow' + (of && '/' + of), body, bearer));
  const choices = { kept_days: 7, help_line: 'Childline', tell_upset: true };
  assert.deepEqual((await options({ ...choices, parents: [] }, (await options({ handler: made.result!.entry_id })).flow_id)).errors, { parents: 'parents' });
  assert.equal((await options({ ...choices, parents: [sam.id] }, (await options({ handler: made.result!.entry_id })).flow_id)).type, 'create_entry');
  await until('the choice', async () => (await state('event.juniper_spoke_up'))?.state === 'unknown', 30);
  await assert.rejects(parent('overview', {}), /not_a_parent/);
  assert.equal((await fetch(pictureUrl(id2), { headers: bearer })).status, 404);
  parent = sams;
  await running();
  await assert.rejects(browse(administrator, 'media-source://leftajar'), /for parents/);
  assert.equal((await act(administrator, 'button.press', { entity_id: 'button.juniper_give_15_more_minutes' })).ok, false);
  await laptop('tell', { id: randomUUID(), at: new Date().toISOString() });
  await until('the event', async () => (await state('event.juniper_spoke_up'))?.state !== 'unknown', 30);
  passed('an administrator who is no parent is refused too, and "spoke up" is there only when chosen');

  const plain = await post('/api/myRules', {}, { authorization: 'Bearer ' + token, 'x-forwarded-for': '192.0.2.7', 'x-forwarded-proto': 'http' });
  assert.equal(plain.status, 403);
  passed('it answers no laptop that came by plain http');

  // Strangers who promise a body and never send it, more of them than there are connections to share. Some show a pass that is not one.
  const { port } = new URL(origin);
  const typed = (path: string, method = 'GET', headers: Record<string, string> = {}): Promise<string> => new Promise((resolve, reject) => {
    const socket = connect({ host: 'localhost', port: Number(port) }, () => {
      socket.write([`${method} ${path} HTTP/1.1`, 'host: localhost', ...Object.entries(headers).map((h) => h.join(': ')), '', ''].join('\r\n'));
    });
    socket.once('data', (data) => { resolve(data.toString()); socket.destroy(); }).once('error', reject);
  });
  const slow = [...Array(300).keys()].map((n) => connect({ host: 'localhost', port: Number(port) }, function (this: TLSSocket) {
    this.write(`POST /api/${n % 3 ? 'pair' : 'sendMinute'} HTTP/1.1\r\nhost: localhost\r\ncontent-type: application/json\r\nauthorization: Bearer ${n}\r\ncontent-length: 1000\r\n\r\n{`);
  }).on('error', () => undefined));
  await pause(3000);
  const from = Date.now();
  await Promise.all([laptop('myRules', {}), parent('overview', {})]);
  assert.ok(Date.now() - from < 3000, `an honest call took ${Date.now() - from} ms`);
  for (const socket of slow) socket.destroy();
  assert.match(await typed('/api/myRules', 'POST', { 'content-type': 'application/json', 'content-length': '20001' }), / 400 /);
  for (const path of ['/api/picture/../control', '/api/picture/%2e%2e/control', '/api/picture/..%2fcontrol/small', '/api/picture/..\\..\\health/small', '/update/../health', '/update/trial/..%2f..%2fhealth', '/update/trial/other.txt'])
    assert.match(await typed(path), /^HTTP\/1.1 40[045] (?![^]*"error")/, path); // Not one of the server's own refusals.
  passed('strangers who hang on keep nobody waiting, and no address leads anywhere else on the server');

  // Another child, by the button on Leftajar's page in the settings. The same name, taken out and put back, is the same child.
  const childFlow = (body: object, of = ''): Promise<Step> => json<Step>(post('/api/config/config_entries/subentries/flow' + (of && '/' + of), body, bearer));
  const addChild = async (called: string): Promise<Step> => childFlow({ name: called, copy_messages: false, more: { updates: 'trial' } }, (await childFlow({ handler: [made.result!.entry_id, 'child'] })).flow_id);
  const children = async (): Promise<Map<string, string>> => new Map((await parent('overview', {})).children.map((c) => [c.name, c.childId]));
  assert.deepEqual((await addChild('juniper')).errors, { name: 'name' });
  assert.equal((await addChild('Hazel')).type, 'create_entry');
  const hazel = await until('another child', async () => (await children()).get('Hazel'), 30);
  const subentries = await command<{ subentry_id: string; title: string }[]>(administrator, { type: 'config_entries/subentries/list', entry_id: made.result!.entry_id });
  await command(administrator, { type: 'config_entries/subentries/delete', entry_id: made.result!.entry_id, subentry_id: subentries.find((s) => s.title === 'Hazel')!.subentry_id });
  await until('one child fewer', async () => !(await children()).has('Hazel'), 30);
  await addChild('Hazel');
  assert.equal(await until('Hazel again', async () => (await children()).get('Hazel'), 30), hazel);
  passed('a child is added and taken out by a button, and put back is the same child');

  // School holidays, from a calendar of Home Assistant's own that is chosen for one child.
  const calendar = 'calendar.school_holidays';
  const addCalendar = await flow({ handler: 'local_calendar' });
  assert.equal((await flow({ calendar_name: 'School holidays', import: 'create_empty' }, addCalendar.flow_id)).type, 'create_entry');
  await until('the calendar', async () => state(calendar), 30);
  const dayOn = (days: number): string => new Date(Date.parse(localDate) + days * 86_400_000).toISOString().slice(0, 10);
  const addEvent = async (summary: string, from: string, to: string, kind = 'date'): Promise<void> => {
    const reply = await act(administrator, 'calendar.create_event', { entity_id: calendar, summary, [`start_${kind}`]: from, [`end_${kind}`]: to });
    assert.ok(reply.ok, await reply.text());
  };
  await addEvent('Half term', dayOn(40), dayOn(45)); // The end is the day after, as calendars have it.
  await addEvent('Dentist', dayOn(41) + ' 09:00:00', dayOn(41) + ' 10:00:00', 'date_time');
  const daysOffOf = async (id: string): Promise<{ name: string; dates: { from: string; to: string } }[][]> =>
    (await parent('control', {})).children.find((c) => c.childId === id)!.rules.map((r) => r.calendar.daysOff);
  const juniperIs = subentries.find((s) => s.title === 'Juniper')!.subentry_id;
  const choose = async (holidays: string[]): Promise<void> => {
    const { flow_id } = await childFlow({ handler: [made.result!.entry_id, 'child'], subentry_id: juniperIs });
    assert.equal((await childFlow({ name: 'Juniper', holidays, copy_messages: false, more: { updates: 'trial' } }, flow_id)).reason, 'reconfigure_successful');
  };
  await choose([calendar]);
  const halfTerm = { name: 'Half term', dates: { from: dayOn(40), to: dayOn(44) } };
  /** In the rules for today, and in those that wait for tomorrow. */
  const areOff = (wanted: object[]) => async (): Promise<boolean> => (await daysOffOf(child!.childId).catch(() => [])).map((d) => JSON.stringify(d)).join() === [wanted, wanted].map((d) => JSON.stringify(d)).join();
  await until('the holidays', areOff([halfTerm]), 60);
  passed('school holidays come from the calendar chosen for a child, and an appointment is not one');
  const snow = { name: 'Snow day', dates: { from: dayOn(1), to: dayOn(1) } };
  await addEvent('Snow day', dayOn(1), dayOn(2));
  await until('the snow day', areOff([snow, halfTerm]), 60);
  assert.ok((await laptop('myRules', {})).rules.every((r) => r.calendar.daysOff.length === 2));
  passed('a snow day put in the calendar reaches the laptop without waiting');
  // A calendar that goes away takes no holiday with it.
  const { config_entry_id } = (await command<{ entity_id: string; config_entry_id: string }[]>(administrator, { type: 'config/entity_registry/list' })).find((e) => e.entity_id === calendar)!;
  await command(administrator, { type: 'config_entries/disable', entry_id: config_entry_id, disabled_by: 'user' });
  const repairs = async (): Promise<string[]> => (await command<{ issues: { domain: string; issue_id: string }[] }>(administrator, { type: 'repairs/list_issues' })).issues.filter((i) => i.domain === 'leftajar').map((i) => i.issue_id);
  await pause(3000);
  assert.ok(await areOff([snow, halfTerm])());
  await command(administrator, { type: 'config_entries/disable', entry_id: config_entry_id, disabled_by: null });
  await until('the calendar again', async () => !['unavailable', undefined].includes((await state(calendar))?.state), 30);
  await until('nothing to repair', async () => !(await repairs()).includes('no_calendar'), 30);
  assert.ok(await areOff([snow, halfTerm])());
  await choose([]);
  await until('no holidays', areOff([]), 60);
  passed('they stay when the calendar cannot be read, and go when none is chosen');

  assert.match(JSON.stringify(await options({ handler: made.result!.entry_id })), /"suggested_value":"Childline"/);
  const told2 = JSON.stringify(await json(fetch(`${origin}/api/diagnostics/config_entry/${made.result!.entry_id}`, { headers: bearer })));
  assert.match(told2, /"help_line":"childline"/); // Not only the word: the number to ring goes with it.
  for (const secret of ['Juniper', 'Sam', mark, sam.id, new URL(origin).hostname + ':']) assert.equal(told2.includes(secret), false, secret);
  passed('what Home Assistant offers to download when something is wrong names nobody');

  const crx = Buffer.concat([Buffer.from('Cr24'), Buffer.from([3, 0, 0, 0]), randomBytes(300_000)]);
  const release = join(work, 'trial');
  mkdirSync(release);
  writeFileSync(join(release, 'leftajar-0.2.0.crx'), crx);
  writeFileSync(join(release, 'release.json'), JSON.stringify({ extensionId: 'abcdefghijklmnopabcdefghijklmnop', version: '0.2.0', file: 'leftajar-0.2.0.crx', sha256: createHash('sha256').update(crx).digest('hex'), minimumChrome: '120' }));
  docker('cp', release, name + ':/leftajar/releases/trial');
  const xml = await (await fetch(origin + '/update/trial/update.xml?x=id%3Dabc%26v%3D0.1.0%26uc')).text();
  const codebase = /codebase='([^']+)'/.exec(xml)?.[1];
  assert.equal(codebase, origin + '/update/trial/leftajar-0.2.0.crx');
  const fetched = await fetch(codebase);
  assert.equal(fetched.headers.get('content-type'), 'application/x-chrome-extension');
  assert.ok(Buffer.from(await fetched.arrayBuffer()).equals(crx));
  assert.equal((await fetch(codebase, { method: 'HEAD' })).headers.get('content-length'), String(crx.length));
  for (const path of ['/update/../data/leftajar.sqlite', '/update/trial/..%2f..%2fdata%2fleftajar.sqlite', '/update/data/leftajar.sqlite']) assert.notEqual((await fetch(origin + path)).status, 200, path);
  passed('laptops get their signed update without a login');

  // Home Assistant's service worker, which could keep a copy of what goes by, runs only where the certificate is trusted.
  const browser = await chromium.launch({ args: ['--ignore-certificate-errors'] });
  try {
    const faults: string[] = [];
    /** Straight to an address inside Leftajar, as from a link, and through Home Assistant's own first page. */
    const open = async (username: string, password: string, to: string, more: object = {}): Promise<{ page: Page; ours: Locator }> => {
      const page = await (await browser.newContext({ viewport: { width: 1280, height: 860 }, locale: 'en-GB', ignoreHTTPSErrors: true, ...more })).newPage();
      page.setDefaultTimeout(20_000);
      page.on('pageerror', (e) => { faults.push(e.message); });
      page.on('console', (m) => { if (m.type() === 'error') faults.push(m.text()); });
      await page.goto(origin + to);
      await page.locator('input[name=username]').fill(username);
      await page.locator('input[name=password]').fill(password);
      await page.keyboard.press('Enter');
      return { page, ours: page.locator('leftajar-page') };
    };
    // What a page is called is written by whoever made that page, and it is read here by somebody signed in to everything in the house.
    const nasty = minute([20_000]);
    const title = `<img src=x onerror="window.took=1">"><script>window.took=1</script>\${1}'`;
    if (nasty.windows[0]!.pictured) Object.assign(nasty.windows[0]!, { page: { url: 'https://nasty.example/"><img src=x onerror=window.took=1>', title }, picture: { ...nasty.windows[0]!.picture, full: jpeg, small: jpeg } });
    await laptop('sendMinute', nasty);

    const { page, ours } = await open('sam', sam.password, '/leftajar/pictures/' + child!.childId);
    await ours.getByRole('heading', { name: 'Juniper', exact: true }).waitFor();
    if (localDate !== new Intl.DateTimeFormat('en-CA', { timeZone: 'Europe/London' }).format(new Date())) await ours.getByRole('button', { name: 'Day before' }).click();
    const frame = ours.locator('button.frame', { hasText: title }).or(ours.getByRole('button', { name: title })).first();
    await frame.click();
    await ours.locator('dialog[open]').getByText(title).first().waitFor();
    await ours.locator('dialog[open] img[data-state=shown]').first().waitFor();
    assert.equal(await page.evaluate(() => (window as { took?: number }).took), undefined);
    await page.keyboard.press('Escape');
    passed('the page opens at an address inside it, shows a picture, and runs nothing that a title says');

    // The tabs are addresses of Home Assistant's own, and the list beside it has it for a parent.
    await ours.getByRole('link', { name: 'Laptops', exact: true }).click();
    await ours.getByText('Blue laptop').first().waitFor();
    assert.equal(new URL(page.url()).pathname, '/leftajar/laptops');
    await page.locator('ha-sidebar').getByText('Leftajar', { exact: true }).waitFor();
    // Home Assistant has keys of its own, such as e and c, that open its search over whatever is there.
    await ours.getByRole('link', { name: 'Now', exact: true }).click();
    await ours.getByRole('button', { name: /^Open a site/ }).first().click();
    const box = ours.locator('dialog[open] input').first();
    await box.pressSequentially('ecam.example');
    assert.equal(await box.inputValue(), 'ecam.example');
    assert.equal(await page.evaluate(() => document.querySelector('home-assistant')!.shadowRoot!.querySelector('ha-quick-bar, ha-voice-command-dialog')), null);
    await page.keyboard.press('Escape');
    // What the other parent does is seen without a wait for the next minute.
    const [stop] = [ours.getByText('Stopped', { exact: false }).first(), await act(sam.token, 'switch.turn_on', { entity_id: 'switch.juniper_fun_stopped_for_today' })];
    await stop.waitFor({ timeout: 10_000 });
    passed('its tabs, the keys, and news from elsewhere all work inside Home Assistant');

    const phone = await open('sam', sam.password, '/leftajar', { viewport: { width: 390, height: 844 }, colorScheme: 'dark', isMobile: true, hasTouch: true });
    await phone.ours.getByRole('link', { name: 'Limits', exact: true }).click();
    await phone.ours.getByText('Homework and other sites').waitFor();
    assert.equal(await phone.page.evaluate(() => document.documentElement.scrollWidth), 390);
    await phone.ours.getByRole('button', { name: 'Show or hide the list of pages' }).click();
    await phone.page.locator('ha-sidebar').getByText('Leftajar', { exact: true }).waitFor();
    passed('and on a phone, in the dark');

    for (const [username, password] of [['juniper', young.password], ['mirror', mirror.password], ['alex', user.password]] as const) {
      const theirs = await open(username, password, '/leftajar/pictures');
      await theirs.ours.getByText("This login is not one of the parents'").waitFor();
      assert.doesNotMatch(await theirs.ours.innerText(), /Rowan|Blue laptop/, username);
      assert.equal(await theirs.ours.getByRole('link', { name: "Leftajar's settings" }).count(), username === 'alex' ? 1 : 0, username);
      // Alex was a parent, and keeps the line in the list until they hide it.
      if (username !== 'alex') assert.equal(await theirs.page.locator('ha-sidebar').getByText('Leftajar', { exact: true }).count(), 0, username);
    }
    passed("anybody else is told that it is for parents, and does not have it in their list");
    assert.equal(await page.evaluate(async () => (await navigator.serviceWorker.ready).active !== null), true);
    const kept = await page.evaluate(async () => {
      const urls: string[] = [];
      for (const cache of await caches.keys()) for (const request of await (await caches.open(cache)).keys()) urls.push(new URL(request.url).pathname);
      return urls;
    });
    assert.deepEqual(kept.filter((path) => path.startsWith('/api/')), []);
    assert.deepEqual(faults, []);
  } catch (error) {
    // SHOT=/a/directory leaves pictures of what was on each screen when it failed.
    const shots = process.env['SHOT'];
    if (shots) for (const [i, page] of browser.contexts().flatMap((c) => c.pages()).entries()) { console.error(page.url()); await page.screenshot({ path: join(shots, `failed-${i}.png`) }); }
    throw error;
  } finally { await browser.close(); }
  passed('no browser keeps a picture, and nothing went wrong in any');

  await json(post('/api/services/backup/create', {}, bearer));
  inside('mkdir -p /tmp/b && cd /tmp/b && for f in /config/backups/*.tar; do tar -xf "$f"; done && for f in *.tar.gz; do tar -tzf "$f" >> list; tar -xzf "$f"; done');
  assert.match(inside('cat /tmp/b/list'), /custom_components\/leftajar/);
  assert.equal(inside('grep -E "leftajar\\.sqlite|pictures/" /tmp/b/list || true'), '');
  assert.equal(inside(`grep -rlaE "${mark}|${id2}" /config /tmp /media 2>/dev/null || true`), '');
  assert.equal(spawnSync('docker', ['logs', name], { encoding: 'utf8' }).stderr.includes(mark), false);
  assert.equal(spawnSync('docker', ['logs', name], { encoding: 'utf8' }).stdout.includes(mark), false);
  assert.doesNotMatch(docker('exec', name, 'sh', '-c', 'cat /config/home-assistant.log* 2>/dev/null || true') + spawnSync('docker', ['logs', name], { encoding: 'utf8' }).stdout, /leftajar.*(will stop working|deprecated)/);
  passed('no picture, title or address is in the backup, the history or the log');
  assert.equal(inside('stat -c %a /config/.storage/leftajar'), '600');

  const pid = inside('pgrep -f "[s]erver/family.mjs"').split('\n')[0]!;
  assert.throws(() => inside(`$(readlink /proc/$(pgrep -f [s]erver/updates.mjs | head -1)/exe) --permission --allow-fs-read=/leftajar/releases -e 'fs.readFileSync("/leftajar/data/leftajar.sqlite")' 2>/dev/null`));
  inside('kill -9 ' + pid);
  await until('a new family server', async () => { const now = inside('pgrep -f "[s]erver/family.mjs" || true'); return now !== '' && !now.includes(pid) && parent('overview', {}); }, 30);
  assert.ok((await parent('overview', {})).children.some((c) => c.childId === other!.childId));
  passed('a server that dies is started again, with everything still there');

  docker('restart', '-t', '60', name);
  findOrigin();
  await started();
  await running();
  const stillThere = async (): Promise<number> => (await fetch(pictureUrl(id2), { headers: { authorization: 'Bearer ' + sam.token } })).status;
  assert.equal(await stillThere(), 200);
  assert.equal(inside('pgrep -f "[s]erver/family.mjs" | wc -l'), '1');
  passed('and after Home Assistant restarts');

  // Taken away, then added again.
  assert.ok((await fetch(origin + '/api/config/config_entries/entry/' + made.result!.entry_id, { method: 'DELETE', headers: bearer })).ok);
  await assert.rejects(parent('overview', {}), /not_a_parent/);
  assert.equal((await post('/api/myRules', {}, { authorization: 'Bearer ' + token })).status, 503);
  assert.equal(Object.hasOwn(await command<object>(administrator, { type: 'get_panels' }), 'leftajar'), false);
  assert.equal(inside('pgrep -f "[s]erver/.*mjs" | wc -l'), '0');
  const again = await flow({ handler: 'leftajar' });
  assert.deepEqual(again.menu_options, ['carry_on', 'new']);
  await flow({ next_step_id: 'carry_on' }, again.flow_id);
  assert.equal((await flow({ address: origin, folder: '/leftajar', parents: [sam.id] }, again.flow_id)).type, 'create_entry');
  await running();
  assert.equal(await stillThere(), 200);
  assert.ok(await createClient({ origin, token, fetch })('myRules', {})); // Docker gives it another port each time it starts.
  passed('taken out and put back, it still has its key, its children and its laptop');
  console.log('All passed on ' + homeAssistant);
} catch (error) {
  console.error(spawnSync('docker', ['logs', '--tail', '40', name], { encoding: 'utf8' }).stderr);
  console.error(spawnSync('docker', ['logs', '--tail', '40', name], { encoding: 'utf8' }).stdout);
  throw error;
} finally {
  spawnSync('docker', ['rm', '-f', name]);
  // What Home Assistant wrote belongs to root where Docker keeps owners as they are, and then only root can remove it.
  spawnSync('docker', ['run', '--rm', '--entrypoint', 'sh', '-v', config + ':/config', homeAssistant, '-c', 'rm -rf /config/* /config/.[!.]*']);
  spawnSync('docker', ['volume', 'rm', name]);
  certificates.remove();
  rmSync(work, { recursive: true, force: true });
}
