// The built extension in the Chromium that Playwright has already downloaded, against a small receiver on this computer.
// Every page is made up here. Only sites.ts goes to the internet, and nothing outside this Chromium is ever pictured.
import { createServer, type Server } from 'node:http';
import type { AddressInfo } from 'node:net';
import { chromium, type BrowserContext, type Worker } from 'playwright';
import { TestServer } from '../test/server.ts';

export const pause = (ms: number): Promise<void> => new Promise((done) => { setTimeout(done, ms); });

export class Receiver {
  readonly server = new TestServer(() => Date.now());
  /** Bytes in each request that carried a minute. */
  readonly sizes: number[] = [];
  #http: Server | null = null;
  port = 0;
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
/** A tiny moving video on every page. The person at this computer may be away, and then only something playing counts as use. */
const playing = `<video autoplay muted width=2 height=2></video><script>{const v=document.querySelector('video'),k=document.createElement('canvas'),d=k.getContext('2d');let n=0;setInterval(()=>{d.fillStyle=n++%2?'#000':'#111';d.fillRect(0,0,300,150)},200);v.srcObject=k.captureStream(5);v.play()}</script>`;
export const pages: Record<string, string> = {
  // Google Docs carries a hidden sign-in frame. It must not stop a document being pictured.
  'docs.example': `<h1>Castles</h1><div style="columns:2;font:14px/1.5 serif">${('<p>' + words.repeat(6) + '</p>').repeat(8)}</div><iframe style="display:none" src="https://accounts.google.com/hidden"></iframe><div style="display:none">${secretBox}</div>`,
  'game.example': shapes,
  'news.example': `<h1 style="background:#b80000;color:#fff;padding:12px">News for children</h1><div style="display:grid;grid-template-columns:repeat(4,1fr);gap:12px;font:14px sans-serif">${('<div><div style="height:110px;background:linear-gradient(45deg,#27a,#fc6,#2a7)"></div><b>A red panda is born</b><p>' + words + '</p></div>').repeat(12)}</div>`,
  'secret.example': '<h1>Join the game</h1>' + secretBox,
  'shadow.example': `<h1>Join</h1><my-box></my-box><script>document.querySelector('my-box').attachShadow({mode:'closed'}).innerHTML='${secretBox}'</script>`,
  'framed.example': '<h1>School</h1><iframe src="https://www.childline.org.uk/chat"></iframe>',
  'accounts.google.com': secretBox,
  'www.childline.org.uk': '<h1>Help</h1>',
};

export async function openBrowser(extension: string, profile: string, more: string[] = [], realSites = false): Promise<BrowserContext> {
  const context = await chromium.launchPersistentContext(profile, {
    channel: 'chromium', headless: true, viewport: null,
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
    return body ? route.fulfill({ contentType: 'text/html', body: '<!doctype html><title>Page at ' + hostname + '</title>' + body + playing }) : realSites ? route.continue() : route.abort();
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
/** Makes the next minute due now. Waits first, because two within half a minute are taken for one. */
export async function minuteNow(context: BrowserContext): Promise<void> {
  const w = await worker(context);
  const last = await w.evaluate(async () => ((await chrome.storage.local.get('lastMinute')) as { lastMinute?: number }).lastMinute ?? 0);
  await pause(Math.max(0, last + 30_500 - Date.now()));
  await (await worker(context)).evaluate(() => chrome.alarms.create('minute', { when: Date.now() + 100, periodInMinutes: 1 }));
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
