// The integration in a real Home Assistant, in Docker: npm run live -w @leftajar/home-assistant
// Everything it makes is removed at the end: one container, one volume and one temporary directory. The people are made up.
import assert from 'node:assert/strict';
import { execFileSync, spawnSync } from 'node:child_process';
import { createHash, randomBytes, randomUUID } from 'node:crypto';
import { cpSync, mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { setDefaultCACertificates } from 'node:tls';
import { createClient, limits, RulesDraft, type MinuteUpload } from '@leftajar/contract';
import { exampleRules } from '@leftajar/contract/example';
import { chromium } from 'playwright';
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
const passphrase = 'made up ' + randomUUID();
/** In every title and address sent, so that we can look for them where they must not be. */
const mark = 'zq' + randomBytes(6).toString('hex');
const { until, post, json, tokenFor, command } = talkTo(() => origin);
let origin = '';

type Step = { flow_id: string; type: string; step_id?: string; menu_options?: string[]; errors?: Record<string, string>; result?: { entry_id: string; state: string }; reason?: string };

const started = (): Promise<unknown> => until('Home Assistant', async () => (await fetch(origin + '/manifest.json')).ok);
function findOrigin(): void { origin = 'https://localhost:' + docker('port', name, '8123/tcp').split('\n')[0]!.split(':').pop()!; }
const running = (): Promise<unknown> => until('the family server', async () => (await fetch(origin + '/leftajar')).ok, 60);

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
  passed('Home Assistant is up, with an administrator');

  const bearer = { authorization: 'Bearer ' + administrator };
  const flow = (body: object, id = ''): Promise<Step> => json<Step>(post('/api/config/config_entries/flow' + (id && '/' + id), body, bearer));
  const menu = await flow({ handler: 'leftajar' });
  assert.deepEqual(menu.menu_options, ['new', 'bring']);
  const { flow_id: id } = await flow({ next_step_id: 'new' }, menu.flow_id);
  const good = { address: origin, folder: '/leftajar', children: ['Juniper', 'Rowan'], updates: 'trial' };
  for (const [change, errors] of [
    [{ address: 'http://192.0.2.10:8123' }, { address: 'address' }],
    [{ address: 'https://home.example.org/leftajar' }, { address: 'address' }],
    [{ folder: '/config/pictures' }, { folder: 'folder_missing' }],
    [{ folder: '/config' }, { folder: 'folder_backed_up' }],
    [{ folder: '/' }, { folder: 'folder_backed_up' }],
    [{ folder: '/var' }, { folder: 'folder_in_container' }],
    [{ children: [' '] }, { children: 'children' }],
  ] as const) assert.deepEqual((await flow({ ...good, ...change }, id)).errors, errors);
  passed('it refuses plain http, and every folder that is backed up or would be lost');
  assert.equal((await flow(good, id)).step_id, 'parent');
  assert.deepEqual((await flow({ name: 'Alex', passphrase: 'short', another: false }, id)).errors, { passphrase: 'passphrase' });
  const [me] = await command<{ id: string }[]>(administrator, { type: 'config/auth/list' }).then((all) => all.filter((u) => (u as { name?: string }).name === 'Alex'));
  const made = await flow({ name: 'Alex', passphrase, login: me!.id, another: false }, id);
  assert.equal(made.type, 'create_entry');
  await running();
  passed('it is added, and its server starts');

  const signedIn = await post('/api/signIn', { name: 'Alex', passphrase });
  assert.equal(signedIn.status, 200);
  assert.equal(signedIn.headers.getSetCookie().length, 2);
  const cookie = signedIn.headers.getSetCookie()[0]!.split(';')[0]!;
  const parent = createClient({ origin, token: null, fetch: (request) => { request.headers.set('cookie', cookie + '; other=1'); return fetch(request); } });
  const [child, other] = (await parent('overview', {})).children;
  const { code } = await parent('makePairingCode', { childId: child!.childId });
  const { token } = await createClient({ origin, token: null, fetch })('pair', { code, installId: randomUUID(), laptopName: 'Blue laptop', version: '0.2.0' });
  const laptop = createClient({ origin, token, fetch });
  passed('a parent signs in, and a laptop joins with no Home Assistant login');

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
  const shown = await fetch(`${origin}/api/picture/${id1}/full`, { headers: { cookie } });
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

  // Everybody else with a Home Assistant login.
  const { user: person } = await command<{ user: { id: string } }>(administrator, { type: 'config/auth/create', name: 'Juniper', group_ids: ['system-users'] });
  const login = { username: 'juniper', password: randomUUID() };
  await command(administrator, { type: 'config/auth_provider/homeassistant/create', user_id: person.id, ...login });
  const start = await json<{ flow_id: string }>(post('/auth/login_flow', { client_id: origin + '/', handler: ['homeassistant', null], redirect_uri: origin + '/' }));
  const { result } = await json<{ result: string }>(post('/auth/login_flow/' + start.flow_id, { client_id: origin + '/', ...login }));
  const young = await tokenFor(result);
  for (const [who, headers] of Object.entries({ administrator: bearer, child: { authorization: 'Bearer ' + young }, nobody: {} })) {
    assert.equal((await fetch(`${origin}/api/picture/${id1}/full`, { headers })).status, 401, who);
    for (const [call, input] of [['overview', {}], ['day', { childId: child!.childId, localDate: '2026-12-29' }], ['search', { childId: child!.childId, words: 'x' }]] as const) {
      assert.equal((await post('/api/' + call, input, headers)).status, 401, `${who}: ${call}`);
    }
  }
  assert.equal((await fetch(`${origin}/api/picture/${id1}/full`, { headers: { cookie, 'sec-fetch-site': 'same-site' } })).status, 401);
  assert.equal((await post('/api/config/config_entries/flow', { handler: 'leftajar' }, { authorization: 'Bearer ' + young })).status, 401);
  passed('a Home Assistant login, an administrator\'s or a child\'s, opens nothing');
  assert.ok((await fetch(origin + '/api/config', { headers: { authorization: 'Bearer ' + young } })).ok);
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
  ] as const) assert.equal((await act(young, action, data)).ok, false, action);
  assert.equal((await orderBy()).length, count);
  passed('a child\'s login can press none of them');
  // Home Assistant lets any login run an automation by hand, and the run no longer says whose it was.
  for (const automation of ['automation.treat', 'automation.chain', 'automation.sends', 'automation.turns', 'automation.far']) await act(young, 'automation.trigger', { entity_id: automation });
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
  for (const id of ['media-source://leftajar', folder.media_content_id]) await assert.rejects(browse(young, id), /for parents/);
  for (const id of [seen.media_content_id, newest]) await assert.rejects(resolve(young, id), /for parents/);
  assert.equal((await fetch(`${origin}/api/leftajar/picture/${id1}/full`, { headers: { authorization: 'Bearer ' + young } })).status, 404);
  assert.equal((await fetch(`${origin}/api/leftajar/picture/${id1}/full`)).status, 401);
  // But for one: the newest, which is an entity, and so is everybody's.
  const image = await until('the newest picture', async () => { const s = await state('image.juniper_blue_laptop_newest_picture'); return s && s.state !== 'unknown' ? s : null; }, 30);
  const everybodys = origin + String(image.attributes['entity_picture']);
  const newestShown = await fetch(everybodys, { headers: { authorization: 'Bearer ' + young } });
  assert.equal(newestShown.status, 200);
  for (const file of ['/config/www/saved.jpg', '/media/saved.jpg']) {
    for (const who of [young, administrator]) await act(who, 'image.snapshot', { entity_id: image.entity_id, filename: file });
    assert.equal(inside(`ls ${file} 2>/dev/null || true`), '', file);
  }
  const bigPictures = big.windows.flatMap((w) => (w.pictured ? [w.picture.full] : []));
  assert.ok(bigPictures.includes(Buffer.from(await newestShown.arrayBuffer()).toString('base64')));
  const childSees = JSON.stringify(await json(fetch(origin + '/api/states', { headers: { authorization: 'Bearer ' + young } })));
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
  const form = await options({ handler: made.result!.entry_id });
  assert.equal((await options({}, form.flow_id)).step_id, 'tell');
  await options({ tell_upset: true }, form.flow_id);
  await until('the choice', async () => (await state('event.juniper_spoke_up'))?.state === 'unknown', 30);
  await assert.rejects(browse(administrator, 'media-source://leftajar'), /for parents/);
  assert.equal((await act(administrator, 'button.press', { entity_id: 'button.juniper_give_15_more_minutes' })).ok, false);
  await laptop('tell', { id: randomUUID(), at: new Date().toISOString() });
  await until('the event', async () => (await state('event.juniper_spoke_up'))?.state !== 'unknown', 30);
  passed('an administrator who is no parent is refused too, and "spoke up" is there only when chosen');

  const plain = await fetch(origin + '/leftajar', { headers: { 'x-forwarded-for': '192.0.2.7', 'x-forwarded-proto': 'http' } });
  assert.equal(plain.status, 403);
  passed('it answers nobody who came by plain http');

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

  const browser = await chromium.launch();
  try {
    const context = await browser.newContext({ viewport: { width: 390, height: 844 }, ignoreHTTPSErrors: true });
    const page = await context.newPage();
    const faults: string[] = [];
    page.on('pageerror', (e) => { faults.push(e.message); });
    page.on('console', (m) => { if (m.type() === 'error' && !/401/.test(m.text())) faults.push(m.text()); });
    // Home Assistant first, so that its service worker is there. It must not keep a picture or an old page.
    await page.goto(origin + '/');
    await page.waitForLoadState('load');
    await page.goto(origin + '/leftajar');
    await page.getByLabel('Your name').fill('Alex');
    await page.getByLabel('Passphrase').fill(passphrase);
    await page.getByRole('button', { name: 'Sign in' }).click();
    await page.getByText('Blue laptop').first().waitFor({ timeout: 15_000 });
    const kept = await page.evaluate(async () => {
      const urls: string[] = [];
      for (const cache of await caches.keys()) for (const request of await (await caches.open(cache)).keys()) urls.push(new URL(request.url).pathname);
      return urls;
    });
    assert.deepEqual(kept.filter((path) => path.startsWith('/api/')), []);
    assert.deepEqual(faults.filter((fault) => !/service ?worker/i.test(fault)), []);
    if (process.env['SHOT']) await page.screenshot({ path: process.env['SHOT'] });
  } finally { await browser.close(); }
  passed('the parents\' page works in a real browser at /leftajar');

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
  await until('a new family server', async () => { const now = inside('pgrep -f "[s]erver/family.mjs" || true'); return now !== '' && !now.includes(pid) && (await fetch(origin + '/leftajar')).ok; }, 30);
  assert.ok((await parent('overview', {})).children.some((c) => c.childId === other!.childId));
  passed('a server that dies is started again, with everything still there');

  docker('restart', '-t', '60', name);
  findOrigin();
  await started();
  await running();
  assert.equal((await fetch(`${origin}/api/picture/${id2}/full`, { headers: { cookie } })).status, 200);
  assert.equal(inside('pgrep -f "[s]erver/family.mjs" | wc -l'), '1');
  passed('and after Home Assistant restarts');

  // Reading the words in pictures: off, so no reader runs. Then on for one child, as INSTALL.md says.
  assert.equal(inside('pgrep -f "[s]erver/reader.mjs" | wc -l'), '0');
  const change = async (edit: (household: { children: { childId: string; copyMessages?: boolean; readPictures?: boolean }[] }) => void): Promise<void> => {
    const shown = await json<Step & { data_schema: { name: string; description?: { suggested_value?: string } }[] }>(post('/api/config/config_entries/flow', { handler: 'leftajar', entry_id: made.result!.entry_id }, bearer));
    const now = Object.fromEntries(shown.data_schema.flatMap((field) => (field.description?.suggested_value === undefined ? [] : [[field.name, field.description.suggested_value]])));
    const household = JSON.parse(now['household']!) as Parameters<typeof edit>[0];
    edit(household);
    assert.equal((await flow({ ...now, address: origin, household: JSON.stringify(household) }, shown.flow_id)).reason, 'reconfigure_successful');
    await running();
  };
  await change((household) => { Object.assign(household.children.find((c) => c.childId === child!.childId)!, { copyMessages: true, readPictures: true }); });
  const turnedOn = createClient({ origin, token, fetch });
  const beat = await turnedOn('heartbeat', { sentAt: new Date().toISOString(), version: '0.2.3', waiting: 0, picturesFailing: false });
  assert.deepEqual([beat.copyMessages, beat.readPictures], [true, true]);
  const toldOfReading = new Date(Date.now() - 120_000).toISOString();
  const worded = minute([1000]);
  const wordedId = randomUUID();
  worded.windows[0]!.pictured && Object.assign(worded.windows[0]!.picture, { id: wordedId, full: readFileSync(import.meta.dirname + '/../../server/test/stored/words.jpg').toString('base64') });
  // Not the page that was locked away above, or this one is locked away with it.
  worded.windows[0]!.pictured && (worded.windows[0]!.page.url = 'https://castles.example/');
  const began = Date.now();
  await turnedOn('sendMinute', worded);
  const search = async (words: string) => { const { found } = await parentNow('search', { childId: child!.childId, words }); return found; };
  const parentNow = createClient({ origin, token: null, fetch: (request) => { request.headers.set('cookie', cookie); return fetch(request); } });
  await until('the words in the picture', async () => {
    // As a laptop does, each time: Home Assistant starts the servers twice after a change, and the second has not been told.
    await turnedOn('checkIn', { waitSeconds: 0, rulesVersion: 0, rulesRefused: null, done: [], toldOfReading });
    return (await search('moat')).length === 1;
  }, 90);
  assert.equal((await search('moat'))[0]!.pictureId, wordedId);
  console.log(`      read ${Math.round((Date.now() - began) / 1000)} s after it was sent`);
  // It has nothing it could give away, even to somebody who got inside it.
  assert.equal(inside('tr "\\0" "\\n" < /proc/$(pgrep -f "[s]erver/reader.mjs" | head -1)/environ | grep -cE "LEFTAJAR_(PICTURE_KEY|INSIDE_TOKEN|DATA_DIR|HOUSEHOLD)" || true'), '0');
  assert.match(inside('tr "\\0" " " < /proc/$(pgrep -f "[s]erver/reader.mjs" | head -1)/cmdline'), /--permission/);
  assert.equal(spawnSync('docker', ['logs', name], { encoding: 'utf8' }).stderr.includes('moat'), false);
  inside('kill -9 $(pgrep -f "[s]erver/reader.mjs")');
  await until('a new reader', async () => inside('pgrep -f "[s]erver/reader.mjs" || true') !== '', 30);
  assert.ok((await fetch(origin + '/leftajar')).ok);
  await change((household) => { for (const c of household.children) delete c.readPictures; });
  assert.equal(inside('pgrep -f "[s]erver/reader.mjs" | wc -l'), '0');
  assert.deepEqual(await search('moat'), []);
  passed('words in a picture are read by a program of its own, only while it is on, and are gone when it is off');

  // Taken away, then added again.
  assert.ok((await fetch(origin + '/api/config/config_entries/entry/' + made.result!.entry_id, { method: 'DELETE', headers: bearer })).ok);
  assert.equal((await fetch(origin + '/leftajar')).status, 503);
  assert.equal(inside('pgrep -f "[s]erver/.*mjs" | wc -l'), '0');
  const again = await flow({ handler: 'leftajar' });
  assert.deepEqual(again.menu_options, ['carry_on', 'new', 'bring']);
  await flow({ next_step_id: 'carry_on' }, again.flow_id);
  assert.equal((await flow({ address: origin, folder: '/leftajar' }, again.flow_id)).type, 'create_entry');
  await running();
  assert.equal((await fetch(`${origin}/api/picture/${id2}/full`, { headers: { cookie } })).status, 200);
  passed('taken out and put back, it still has its key');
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
