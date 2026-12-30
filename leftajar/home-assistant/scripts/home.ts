// A Home Assistant that stays on this computer, with a server that ran somewhere else brought into it.
//   npm run home -w @leftajar/home-assistant -- <folder> <this computer's address> <the address laptops use>
//   npm run home -w @leftajar/home-assistant -- <folder> --update        this code in place of what it runs. Its data stays
//   npm run home -w @leftajar/home-assistant -- <folder> --certificate <this computer's address>        a new one, for when the old runs out
//   npm run home -w @leftajar/home-assistant -- <folder> --remove        its pictures and its key go too
// The folder must hold household.json, picture.key, and copies of the old server's data and releases, in data/ and releases/. Stop the old one first.
// Whatever answers at the laptops' address must lead here over https, and trust <folder>/home/authority.pem.
import { X509Certificate } from 'node:crypto';
import { cpSync, existsSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { certify, docker, startHomeAssistant, takeAway } from './start.ts';

const name = 'leftajar-home';
const port = 8124;
const [folder = '', address = '', laptops = ''] = process.argv.slice(2);
const from = resolve(folder) + '/';
const out = from + 'home/';
if (address === '--remove') {
  takeAway(name, out);
  console.log('Taken away');
  process.exit();
}
async function untilItAnswers(): Promise<void> {
  const inside = (): string => docker('exec', name, 'python3', '-c', "import ssl,urllib.request as u; print(u.urlopen('https://localhost:8123/leftajar',context=ssl._create_unverified_context()).status)");
  for (let left = 60; ; left -= 1) {
    try { if (inside() === '200') return; } catch { /* Not up yet. */ }
    if (left === 0) throw new Error('It did not come back. See: docker logs ' + name);
    await new Promise((done) => { setTimeout(done, 1000); });
  }
}
/** When its certificate runs out. */
const lasts = (): Date => new Date(new X509Certificate(readFileSync(out + 'config/fullchain.pem')).validTo);
if (address === '--certificate') {
  if (laptops === '') throw new Error("Say this computer's address too");
  if (!existsSync(out + 'config')) throw new Error('There is none in ' + out);
  certify(out, laptops);
  docker('restart', '-t', '60', name);
  await untilItAnswers();
  console.log(`It has a new certificate, until ${lasts().toDateString()}. Laptops cannot reach it until whatever sits in front trusts the new ${out}authority.pem`);
  process.exit();
}
if (address === '--update') {
  await import('./build.ts');
  const component = out + 'config/custom_components/leftajar';
  if (!existsSync(component)) throw new Error('There is none in ' + out);
  docker('stop', '-t', '60', name);
  // A copy from just before, because an older server refuses a database that a newer one has changed.
  rmSync(out + 'before', { recursive: true, force: true });
  docker('cp', name + ':/leftajar/data', out + 'before');
  rmSync(component, { recursive: true });
  cpSync(import.meta.dirname + '/../dist/leftajar', component, { recursive: true });
  docker('start', name);
  await untilItAnswers();
  console.log('It runs this code now. The data from before is in ' + out + 'before');
  if (lasts().getTime() < Date.now() + 180 * 86_400_000) console.log(`ITS CERTIFICATE RUNS OUT on ${lasts().toDateString()}, and laptops then lose home. Make a new one with --certificate`);
  process.exit();
}
if (laptops === '') throw new Error('Say the folder, this computer\'s address and the address laptops use');
for (const needed of ['household.json', 'picture.key', 'data/leftajar.sqlite', 'releases']) if (!existsSync(from + needed)) throw new Error('There is no ' + needed + ' in ' + from);
const household = readFileSync(from + 'household.json', 'utf8');
const { parents, children } = JSON.parse(household) as { parents: { name: string }[]; children: { name: string }[] };

const home = await startHomeAssistant({
  name, out, address, port, owner: { name: parents[0]!.name, username: 'parent' },
  // Docker's own, which is where everything outside seems to come from.
  proxies: ['172.16.0.0/12', '192.168.65.0/24', '192.168.127.0/24'],
});
docker('cp', from + 'data', name + ':/leftajar/data');
docker('cp', from + 'releases', name + ':/leftajar/releases');
docker('exec', name, 'chown', '-R', '0:0', '/leftajar');
const { flow_id: id } = await home.flow({ handler: 'leftajar' });
await home.flow({ next_step_id: 'bring' }, id);
const made = await home.flow({ address: laptops, folder: '/leftajar', household, key: readFileSync(from + 'picture.key', 'utf8') }, id);
if (made.type !== 'create_entry') throw new Error('It was not added: ' + JSON.stringify(made.errors));
await home.until('the family server', async () => (await fetch(home.origin + '/leftajar')).ok);
// Which login is a parent's is asked afterwards, for a server that was brought over.
let step = await home.json<{ flow_id: string; type: string; step_id?: string }>(home.post('/api/config/config_entries/options/flow', { handler: made.result!.entry_id }, home.bearer));
for (let first = true; step.type === 'form'; first = false) {
  const answer = step.step_id === 'tell' ? { tell_upset: false } : first ? { login: home.ownerId } : {};
  step = await home.json(home.post('/api/config/config_entries/options/flow/' + step.flow_id, answer, home.bearer));
}
const childPassword = await home.addLogin(children[0]!.name, 'child');
await home.makeDashboard();
writeFileSync(out + 'logins.txt', [
  laptops, '', `Home Assistant, as a parent:  parent / ${home.ownerPassword}`, `Home Assistant, as a child:   child / ${childPassword}`,
  `Leftajar's own page:          ${laptops}/leftajar, with the same passphrase as before`, '',
].join('\n'), { mode: 0o600 });
console.log(`It is at ${home.origin}, and the logins are in ${out}logins.txt`);
