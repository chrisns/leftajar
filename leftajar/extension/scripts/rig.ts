// The built extension in the Chromium that Playwright has already downloaded, against a small receiver on this computer.
// Every page is made up here. Only sites.ts goes to the internet, and nothing outside this Chromium is ever pictured.
import { createServer, type Server } from 'node:http';
import type { AddressInfo } from 'node:net';
import { chromium, type BrowserContext, type Page, type Worker } from 'playwright';
import { laptopZone, noonZone } from '../test/noon.ts';
import { TestServer } from '../test/server.ts';

export { noonZone };

export const pause = (ms: number): Promise<void> => new Promise((done) => { setTimeout(done, ms); });

export class Receiver {
  /** How far on home's clock has been put, to pass time that nothing needs to be real: see minuteNow. */
  ahead = 0;
  readonly server = new TestServer(() => Date.now() + this.ahead);
  /** Bytes in each request that carried a minute. */
  readonly sizes: number[] = [];
  #http: Server | null = null;
  port = 0;
  constructor() { this.server.timeZone = noonZone(Date.now()); }
  /** Takes what is sent and never answers, like a home address seen from somewhere else. */
  silent = false;
  get origin(): string { return 'http://127.0.0.1:' + this.port; }
  /** Listens where it did before, so stopping and starting looks like a network going away and coming back. */
  async start(): Promise<void> {
    this.#http = createServer((incoming, outgoing) => {
      const parts: Buffer[] = [];
      incoming.on('data', (part: Buffer) => parts.push(part)).on('end', () => {
        if (this.silent) return;
        const body = Buffer.concat(parts);
        if (incoming.url === '/api/sendMinute') this.sizes.push(body.length);
        const request = new Request(this.origin + incoming.url, {
          method: incoming.method ?? 'GET', headers: incoming.headers as Record<string, string>, ...(body.length > 0 ? { body } : {}),
        });
        this.server.fetch(request).then(async (answer) => {
          outgoing.writeHead(answer.status, Object.fromEntries(answer.headers)).end(Buffer.from(await answer.arrayBuffer()));
        }).catch((error: unknown) => { this.server.problems.push(error); outgoing.writeHead(500).end(); });
      });
    });
    await new Promise<void>((done) => { this.#http!.listen(this.port, '127.0.0.1', done); });
    this.port = (this.#http.address() as AddressInfo).port;
  }
  stop(): Promise<void> { return new Promise((done) => { this.#http!.closeAllConnections(); this.#http!.close(() => { done(); }); }); }
}

const words = 'The castle stood on a hill above the river. Its walls were three metres thick and the keep had four floors. ';
const shapes = `<canvas width=1366 height=700 style="width:100%"></canvas><script>const c=document.querySelector('canvas').getContext('2d');let s=7;const r=()=>(s=(s*16807)%2147483647)/2147483647;
for(let i=0;i<900;i++){const g=c.createRadialGradient(0,0,2,0,0,60);g.addColorStop(0,'hsl('+r()*360+' 80% 60%)');g.addColorStop(1,'hsl('+r()*360+' 70% 30%)');c.setTransform(1,0,0,1,r()*1366,r()*700);c.fillStyle=g;c.fillRect(-50,-50,r()*110,r()*110);c.fillStyle='#fff';c.fillText('+'+(r()*99|0),0,0)}</script>`;
const secretBox = '<form><label>Password <input type="password" name="pw"></label></form>';
/** A text box can hold a readable password. Each is a page of its own, box-0.example and on: what it is, its HTML, and whether the page is left out. */
export const boxes: [string, string, boolean][] = [
  ['name pwd', '<input name="pwd">', true], ['name pass', '<input name="pass">', true], ['name pin', '<input name="pin" type="tel">', true],
  ['id newPass1', '<input id="newPass1">', true], ['name password', '<input name="password">', true],
  ['label Password', '<label>Password <input name="a"></label>', true], ['aria-label Your PIN', '<input aria-label="Your PIN">', true], ['placeholder Passphrase', '<input placeholder="Passphrase">', true],
  ['autocomplete current-password', '<input autocomplete="current-password">', true], ['autocomplete one-time-code', '<input autocomplete="one-time-code">', true],
  ['id newPasswd', '<input id="newPasswd">', true], ['name passcode', '<input name="passcode">', true], ['autocomplete new-password', '<input autocomplete="new-password">', true],
  ['a password box made invisible', '<input name="password" style="visibility:hidden">', false],
  ['name compass', '<input name="compass">', false], ['name shopping', '<input name="shopping">', false], ['label Bus pass', '<label>Find a bus pass <input name="q"></label>', false],
  ['placeholder Drop a pin', '<input placeholder="Drop a pin">', false], ['placeholder Game PIN', '<input placeholder="Game PIN">', false],
  ['a pwd box not on show', '<input name="pwd" style="display:none">', false], ['a tick box to show the password', '<label><input type="checkbox"> Show password</label>', false],
  ['aria-labelledby Password', '<span id="l">Password</span><p>Eight letters</p><input aria-labelledby="l">', true], ['a text area labelled Password', '<label>Password <textarea></textarea></label>', true],
  ['the word Password beside it', '<span>Password</span> <input value="Tulip42">', true], ['the word Password beside it, one step out', '<div><span>Your new password:</span></div><div><input value="Tulip42"></div>', true],
  ['a card number', '<input autocomplete="cc-number" value="4111 1111 1111 1111">', true], ['a security code', '<input autocomplete="billing cc-csc" value="123">', true],
  ['a card number not on show', '<input autocomplete="cc-number" style="display:none">', false], ['the name on a card', '<input autocomplete="cc-name">', false],
  ['an essay that says password', '<label>Your essay <textarea>My password poem</textarea></label>', false], ['a link about passwords beside it', '<a href="#">Forgot your password?</a><input>', false],
];
/** A bank inside another page, box by box as above: what it is, its HTML, and whether the page is left out. frames-0.example and on. */
const bank = 'src="https://www.barclays.co.uk/x"';
export const bankFrames: [string, string, boolean][] = [
  ['a bank on show', `<iframe width=600 height=300 ${bank}></iframe>`, true],
  ['a bank not drawn', `<iframe width=600 height=300 style="display:none" ${bank}></iframe>`, false],
  ['a bank one dot wide', `<iframe width=1 height=1 ${bank}></iframe>`, false],
  ['a pay button', `<iframe width=300 height=45 ${bank}></iframe>`, false],
  ['a bank far down the page', `<div style="height:5000px"></div><iframe width=600 height=300 ${bank}></iframe>`, false],
];
/** A tiny moving video on every page. The person at this computer may be away, and then only something playing counts as use. */
const playing = `<video autoplay muted width=2 height=2></video><script>{const v=document.querySelector('video'),k=document.createElement('canvas'),d=k.getContext('2d');let n=0;setInterval(()=>{d.fillStyle=n++%2?'#000':'#111';d.fillRect(0,0,300,150)},200);v.srcObject=k.captureStream(5);v.play()}</script>`;
/** callNow() shows a picture that another end of a connection sent. Both ends are in this page. */
const remoteVideo = `<video id=them muted width=300 height=200></video><script>async function callNow(){const a=new RTCPeerConnection(),b=new RTCPeerConnection(),k=document.createElement('canvas');k.getContext('2d');
b.ontrack=e=>{document.querySelector('#them').srcObject=new MediaStream([e.track])};a.addTrack(k.captureStream(5).getVideoTracks()[0]);await a.setLocalDescription(await a.createOffer());await b.setRemoteDescription(a.localDescription)}</script>`;
const noTitle = '<!-- no title -->';
export const pages: Record<string, string> = {
  // Google Docs carries a hidden sign-in frame. It must not stop a document being pictured.
  'docs.example': `<h1>Castles</h1><div style="columns:2;font:14px/1.5 serif">${('<p>' + words.repeat(6) + '</p>').repeat(8)}</div><iframe style="display:none" src="https://accounts.google.com/hidden"></iframe><div style="display:none">${secretBox}</div>`,
  'game.example': shapes,
  'news.example': `<h1 style="background:#b80000;color:#fff;padding:12px">News for children</h1><div style="display:grid;grid-template-columns:repeat(4,1fr);gap:12px;font:14px sans-serif">${('<div><div style="height:110px;background:linear-gradient(45deg,#27a,#fc6,#2a7)"></div><b>A red panda is born</b><p>' + words + '</p></div>').repeat(12)}</div>`,
  'secret.example': '<h1>Join the game</h1>' + secretBox,
  'shadow.example': `<h1>Join</h1><my-box></my-box><script>document.querySelector('my-box').attachShadow({mode:'closed'}).innerHTML='${secretBox}'</script>`,
  // Nothing about this box says password once it is shown.
  'shown.example': '<h1>Join</h1><input type="password" value="Tulip42"><button onclick="document.querySelector(\'input\').type=\'text\'">Show</button>',
  ...Object.fromEntries(boxes.map(([, html], i) => ['box-' + i + '.example', '<h1>A form</h1>' + html])),
  ...Object.fromEntries(bankFrames.map(([, html], i) => ['frames-' + i + '.example', '<h1>A shop</h1>' + html])),
  'www.barclays.co.uk': '<h1>Balance 1234.56</h1>',
  'untitled.example': noTitle + '<h1>A letter</h1>',
  'framed.example': '<h1>School</h1><iframe src="https://www.childline.org.uk/chat"></iframe>',
  'accounts.google.com': secretBox,
  'www.childline.org.uk': '<h1>Help</h1>',
  'meet.google.com': '<h1>A lesson</h1>',
  'us02web.zoom.us': '<h1>A lesson</h1>',
  // Not before it has loaded: Chrome holds a page's load open for a video that has no picture yet.
  // What came down a real connection from somebody else, as in any call: one on a site we know, one on a site we do not.
  'web.whatsapp.com': '<h1>Chats</h1><button onclick="callNow()">Call</button>' + remoteVideo,
  'room.example': '<h1>A room</h1>' + remoteVideo + '<script>addEventListener("load", () => { callNow(); })</script>',
  // The box is on show, but only inside a frame from another site. Neither address keeps the page out.
  'club.example': '<h1>Chess club</h1><iframe width=400 height=120 src="https://accounts.google.com/box"></iframe>',
};

// ---- A page whose right answer is known, read back out of the picture that arrived ----

const corners = [['left:0;top:0', [220, 30, 30]], ['right:0;top:0', [30, 160, 60]], ['left:0;bottom:0', [30, 60, 220]], ['right:0;bottom:0', [240, 200, 20]]] as const;
/** Four coloured corners, the time in seconds as twelve light or dark blocks, and small print. */
pages['card.example'] = `<style>body{margin:0;overflow:hidden;background:#fff}i{position:fixed;width:60px;height:60px}#blocks{position:fixed;left:100px;top:100px}
#blocks b{display:inline-block;width:40px;height:40px;margin-right:8px}#figures{position:fixed;left:100px;top:180px;font:40px sans-serif}
#print{position:fixed;left:100px;top:260px;width:620px;font:12px/1.4 sans-serif;color:#222;background:#fff}</style>`
  + corners.map(([where, colour]) => `<i style="${where};background:rgb(${colour.join()})"></i>`).join('')
  + `<div id="blocks">${'<b></b>'.repeat(12)}</div><div id="figures"></div><div id="print">${'Rowan wrote: the teapot is wearing a hat on Tuesday. 0123456789 il1 oO0 rn m, e c. '.repeat(8)}</div>`
  + `<script>{const draw=()=>{const n=Math.floor(Date.now()/1000)%4096;document.querySelectorAll('#blocks b').forEach((b,i)=>{b.style.background=n>>i&1?'#000':'#ccc'});document.querySelector('#figures').textContent=n};draw();setInterval(draw,100)}</script>`;

export type Reading = { size: string; secondsOld: number | null; alike: number; faults: string[] };
/** page: that page, open. full: the picture as it reached the server. perfect: a PNG of the page, which small print is compared with. */
export async function readCard(page: Page, full: string, takenAt: string, perfect: string): Promise<Reading> {
  const found = await page.evaluate(async ([jpeg, png, wanted]) => {
    const open = async (address: string) => {
      const image = new Image();
      image.src = address;
      await image.decode();
      const canvas = new OffscreenCanvas(image.width, image.height);
      const pen = canvas.getContext('2d', { willReadFrequently: true })!;
      pen.drawImage(image, 0, 0);
      return { canvas, pen, scale: image.width / innerWidth };
    };
    const [came, right] = await Promise.all([open('data:image/jpeg;base64,' + jpeg), open('data:image/png;base64,' + png)]);
    /** The mean colour of 25 dots in the middle of it. */
    const colourOf = (element: Element): number[] => {
      const { left, top, width, height } = element.getBoundingClientRect();
      const { data } = came.pen.getImageData(Math.round((left + width / 2) * came.scale) - 2, Math.round((top + height / 2) * came.scale) - 2, 5, 5);
      return [0, 1, 2].map((part) => data.filter((_, i) => i % 4 === part).reduce((sum, v) => sum + v, 0) / 25);
    };
    const { left, top, width, height } = document.querySelector('#print')!.getBoundingClientRect();
    const print = ({ canvas, scale }: typeof came): number[] => {
      const pen = new OffscreenCanvas(width, height).getContext('2d')!;
      pen.drawImage(canvas, left * scale, top * scale, width * scale, height * scale, 0, 0, width, height);
      const { data } = pen.getImageData(0, 0, Math.floor(width), Math.floor(height));
      const grey = Array.from({ length: data.length / 4 }, (_, i) => data[i * 4]! * 0.3 + data[i * 4 + 1]! * 0.59 + data[i * 4 + 2]! * 0.11);
      const mean = grey.reduce((sum, v) => sum + v, 0) / grey.length;
      return grey.map((v) => v - mean);
    };
    const [a, b] = [print(came), print(right)];
    const dot = (x: number[], y: number[]): number => x.reduce((sum, v, i) => sum + v * y[i]!, 0);
    return {
      size: came.canvas.width + 'x' + came.canvas.height, whole: came.canvas.width === innerWidth * devicePixelRatio,
      off: [...document.querySelectorAll('i')].map((corner, i) => Math.round(Math.max(...colourOf(corner).map((v, part) => Math.abs(v - wanted[i]![part]!))))),
      blocks: [...document.querySelectorAll('#blocks b')].map((block) => colourOf(block)[0]!),
      alike: dot(a, b) / (Math.sqrt(dot(a, a) * dot(b, b)) || 1),
    };
  }, [full, perfect, corners.map(([, colour]) => [...colour])] as const);
  const faults: string[] = [];
  if (!found.whole) faults.push('not full width');
  if (found.off.some((by) => by > 40)) faults.push('corners wrong: ' + found.off.join());
  let secondsOld: number | null = null;
  if (found.blocks.some((v) => (v > 60 && v < 150) || v > 225)) faults.push('time unreadable');
  else {
    const shown = found.blocks.reduce((sum, v, i) => sum + (v < 60 ? 2 ** i : 0), 0);
    secondsOld = (Math.floor(Date.parse(takenAt) / 1000) - shown + 4096) % 4096;
    if (secondsOld > 5 && secondsOld < 4095) faults.push('old: ' + secondsOld + ' seconds'); // 4095 is one second ahead
  }
  if (found.alike < 0.9) faults.push('small print lost');
  return { size: found.size, secondsOld, alike: Math.round(found.alike * 1000) / 1000, faults };
}

export async function openBrowser(extension: string, profile: string, more: string[] = [], realSites = false): Promise<BrowserContext> {
  const context = await chromium.launchPersistentContext(profile, {
    channel: 'chromium', headless: true, viewport: null,
    // A laptop set to another time zone than the household's. What people see must be the household's all the same.
    timezoneId: laptopZone,
    args: ['--disable-extensions-except=' + extension, '--load-extension=' + extension, '--screen-info={0,0 1366x768}', '--window-size=1366,768',
      ...(realSites ? [] : ['--host-resolver-rules=MAP * ~NOTFOUND, EXCLUDE 127.0.0.1']), ...more],
  });
  // Without this, Chromium switches off an extension loaded by hand when it restarts itself. One installed by policy is not affected.
  const settings = await context.newPage();
  await settings.goto('chrome://extensions/');
  await settings.evaluate('chrome.developerPrivate.updateProfileConfiguration({ inDeveloperMode: true })');
  await settings.close();
  await context.route(/^https:/, (route) => {
    const { hostname } = new URL(route.request().url());
    const body = pages[hostname];
    return body ? route.fulfill({ contentType: 'text/html', body: '<!doctype html>' + (body.startsWith(noTitle) ? '' : '<title>Page at ' + hostname + '</title>') + body + playing }) : realSites ? route.continue() : route.abort();
  });
  return context;
}
/** Tried until one answers: a worker can be stopped at any moment, and Playwright goes on listing it. */
export async function worker(context: BrowserContext): Promise<Worker> {
  for (let i = 0; i < 100; i += 1) {
    for (const found of context.serviceWorkers().toReversed()) {
      if (await Promise.race([found.evaluate(() => typeof chrome.alarms).catch(() => ''), pause(500)]) === 'object') return found;
    }
    await pause(100);
  }
  throw new Error('The worker never started');
}
export async function until<T>(what: string, seconds: number, look: () => T | Promise<T>): Promise<NonNullable<T>> {
  const end = Date.now() + seconds * 1000;
  for (;;) {
    const found = await look();
    if (found) return found;
    if (Date.now() > end) throw new Error('Never happened: ' + what);
    await pause(200);
  }
}
/** All that Leftajar holds on the laptop, with every row of its database, as text. */
export const everythingKept = (context: BrowserContext): Promise<string> => worker(context).then((w) => w.evaluate(async () => JSON.stringify([
  await chrome.storage.local.get(null), await chrome.storage.session.get(null),
  await new Promise<object>((done, no) => {
    const open = indexedDB.open('leftajar');
    open.onerror = () => { no(open.error); };
    open.onsuccess = () => {
      const names = [...open.result.objectStoreNames];
      const change = open.result.transaction(names);
      const found: Record<string, unknown> = {};
      for (const name of names) { const all = change.objectStore(name).getAll(); all.onsuccess = () => { found[name] = all.result; }; }
      change.oncomplete = () => { open.result.close(); done(found); };
    };
  }),
])));
/** As if somebody had just touched this computer, until the worker stops. For a page left out: we do not look for a moving video there, so only a touch or a sound says it is in use. */
export const someoneThere = (context: BrowserContext): Promise<void> => worker(context).then((w) => w.evaluate(() => { Object.assign(chrome.idle, { queryState: async () => 'active' }); }));
/**
 * Makes the next minute due now. Two within half a minute are taken for one, so there must be half a minute between them.
 * It really passes, unless `hurry` is home: then, once the last minute is quite done, both clocks are put on by what is left of it, the laptop's
 * and home's. Not for a check of times, nor just before the worker starts again, which puts the laptop's back.
 */
export async function minuteNow(context: BrowserContext, hurry: Pick<Receiver, 'ahead'> | null = null): Promise<void> {
  const w = await worker(context);
  const last = await w.evaluate(async () => ((await chrome.storage.local.get('lastMinute')) as { lastMinute?: number }).lastMinute ?? 0);
  if (hurry && last > 0) {
    await until('the last minute is done', 60, () => w.evaluate(async () => ((await chrome.storage.session.get('minute')) as { minute?: { ended: boolean } | null }).minute?.ended !== false));
    await pause(1000); // and has told home
    hurry.ahead += await w.evaluate((from) => {
      const [clock, short] = [Date.now, Math.max(0, from + 30_500 - Date.now())];
      Date.now = () => clock() + short;
      return short;
    }, last);
  } else await pause(Math.max(0, last + 30_500 - Date.now()));
  // An alarm goes by the computer's clock, which nobody has moved.
  await (await worker(context)).evaluate(() => chrome.alarms.create('minute', { when: performance.timeOrigin + performance.now() + 100, periodInMinutes: 1 }));
}
/** Leaves this tab alone and in front. The setup page opens by itself on install, at times late and on top, so it is waited for first. */
export async function closeOthers(context: BrowserContext, page: Page): Promise<void> {
  await until('the setup page opens by itself', 20, () => context.pages().some((p) => p !== page && p.url().endsWith('/setup.html')));
  for (const extra of context.pages()) if (extra !== page) await extra.close();
  await page.bringToFront();
}
export async function join(context: BrowserContext, receiver: { origin: string }, code = 'ABCD-2345'): Promise<void> {
  const home = new URL('.', (await worker(context)).url()).href;
  const page = await context.newPage();
  await page.goto(home + 'setup.html');
  await page.getByLabel('Server address').fill(receiver.origin);
  await page.getByLabel('A name for this laptop').fill('Blue laptop');
  await page.getByLabel('Code from the parent page').fill(code);
  await page.getByRole('button', { name: 'We have read this' }).click();
  await page.getByText('This laptop has joined').waitFor();
  await page.close();
}
