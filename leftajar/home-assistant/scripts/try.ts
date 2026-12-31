// A Home Assistant with Leftajar in it and made-up people, to look round: npm run try -w @leftajar/home-assistant -- <this computer's address>
// It stays until you take it away: npm run try -w @leftajar/home-assistant -- --remove
// It has a certificate of its own that nothing trusts, so a browser warns once. A laptop would need home-assistant/dist/try/authority.pem first.
import { randomUUID } from 'node:crypto';
import { writeFileSync } from 'node:fs';
import { createClient, RulesDraft } from '@leftajar/contract';
import { exampleRules } from '@leftajar/contract/example';
import { chromium } from 'playwright';
import { startHomeAssistant, takeAway } from './start.ts';

const name = 'leftajar-try';
const out = import.meta.dirname + '/../dist/try/';
const [address = ''] = process.argv.slice(2);
if (address === '--remove') {
  takeAway(name, out);
  console.log('Taken away');
  process.exit();
}
if (address === '') throw new Error("Say this computer's address, such as 192.0.2.10");
const { origin, token, until, flow, addLogin, makeDashboard, parentCall, ownerId, ownerPassword } =
  await startHomeAssistant({ name, out, address, port: 8123, owner: { name: 'Alex', username: 'alex' } });
// Another parent, who does not look after Home Assistant. A child. And a screen on the wall.
const others = { sam: await addLogin('Sam', 'sam'), juniper: await addLogin('Juniper', 'juniper'), mirror: await addLogin('Mirror', 'mirror') };

const { flow_id: id } = await flow({ handler: 'leftajar' });
if ((await flow({ address: origin, folder: '/leftajar', parents: [ownerId, others.sam.id], children: ['Juniper', 'Rowan'] }, id)).type !== 'create_entry') throw new Error('It was not added');
const parent = parentCall(token);
await until('the server', () => parent('overview', {}));

// A made-up afternoon on each child's laptop.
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
await makeDashboard();
writeFileSync(out + 'logins.txt', [
  origin + '/leftajar', '', `A parent who looks after it:  alex / ${ownerPassword}`, `A parent who does not:        sam / ${others.sam.password}`,
  `A child:                      juniper / ${others.juniper.password}`, `A screen on the wall:         mirror / ${others.mirror.password}`, '',
].join('\n'), { mode: 0o600 });
console.log(`It is at ${origin}, and the made-up logins are in home-assistant/dist/try/logins.txt`);
