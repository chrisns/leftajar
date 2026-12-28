// Drives the second VM: pages over DevTools (attached only for the length of one call), keys through the machine's own keyboard.
// It never attaches to the extension, because that would keep the extension awake.
import { execFile } from 'node:child_process';
import { appendFileSync, readFileSync } from 'node:fs';
export const W = '/tmp/screens-vm2', EXT = 'mecjepabkadbaihcigdbjpggfmkfgdmm', HOME = 'http://127.0.0.1:28787', DEV = 'http://127.0.0.1:29222';
export const secrets = JSON.parse(readFileSync(W + '/secrets.json', 'utf8')) as Record<'passphrase' | 'jo' | 'sam' | 'laptopKey', string>;
export const wait = (ms: number): Promise<void> => new Promise((d) => { setTimeout(d, ms); });
export const run = (cmd: string, args: string[]): Promise<string> => new Promise((d) => { execFile(cmd, args, { timeout: 60_000, maxBuffer: 1e8 }, (e, o, r) => { d(o + r + (e ? ' ERR ' + e.message.slice(0, 200) : '')); }); });
export const q = (...a: string[]): Promise<string> => run(W + '/q', a);
export const vssh = (c: string): Promise<string> => run(W + '/vssh', [c]);
export type Target = { id: string; type: string; url: string; title: string; webSocketDebuggerUrl: string };
export const list = async (): Promise<Target[]> => await (await fetch(DEV + '/json/list')).json() as Target[];
async function cdp(ws: string, method: string, params: object): Promise<any> {
  const s = new WebSocket(ws);
  try {
    await new Promise((d, f) => { s.onopen = d; s.onerror = () => { f(new Error('no socket')); }; });
    return await new Promise((d, f) => {
      const t = setTimeout(() => { f(new Error(method + ' timed out')); }, 15_000);
      s.onmessage = (m) => { const j = JSON.parse(String(m.data)); if (j.id === 1) { clearTimeout(t); j.error ? f(new Error(JSON.stringify(j.error))) : d(j.result); } };
      s.send(JSON.stringify({ id: 1, method, params }));
    });
  } finally { s.close(); }
}
const wsOf = (id: string): string => DEV.replace('http', 'ws') + '/devtools/page/' + id;
export async function ev(id: string, expression: string, userGesture = false): Promise<any> {
  const r = await cdp(wsOf(id), 'Runtime.evaluate', { expression, awaitPromise: true, returnByValue: true, userGesture });
  if (r.exceptionDetails) throw new Error(r.exceptionDetails.exception?.description ?? r.exceptionDetails.text);
  return r.result.value;
}
export const openTab = async (url: string): Promise<string> => (await (await fetch(DEV + '/json/new?' + encodeURIComponent(url), { method: 'PUT' })).json() as Target).id;
export async function openWindow(url: string, box: object): Promise<string> {
  const { webSocketDebuggerUrl } = await (await fetch(DEV + '/json/version')).json() as { webSocketDebuggerUrl: string };
  const at = webSocketDebuggerUrl.replace(/^ws:\/\/[^/]+/, DEV.replace('http', 'ws'));
  const { targetId } = await cdp(at, 'Target.createTarget', { url, newWindow: true });
  await wait(700);
  // ChromeOS opens every new window at full size, whatever was asked, so it is made smaller afterwards.
  const { windowId } = await cdp(at, 'Browser.getWindowForTarget', { targetId });
  await cdp(at, 'Browser.setWindowBounds', { windowId, bounds: { windowState: 'normal' } }); await wait(500);
  await cdp(at, 'Browser.setWindowBounds', { windowId, bounds: box });
  return targetId;
}
export const front = (id: string): Promise<Response> => fetch(DEV + '/json/activate/' + id);
export const close = (id: string): Promise<Response> => fetch(DEV + '/json/close/' + id);
export const log = (file: string, o: object): void => { appendFileSync(W + '/' + file, JSON.stringify({ t: new Date().toISOString(), ...o }) + '\n'); };
export async function call(token: string | null, route: string, input: object): Promise<any> {
  const a = await fetch(HOME + '/api/' + route, { method: 'POST', headers: { 'content-type': 'application/json', ...(token ? { authorization: 'Bearer ' + token } : {}) }, body: JSON.stringify(input) });
  const b = await a.json(); if (!a.ok) throw new Error(route + ' ' + a.status + ' ' + JSON.stringify(b).slice(0, 200)); return b;
}
export async function parent(): Promise<string> {
  const { token } = await call(null, 'signIn', { secret: secrets.jo });
  await call(token, 'unlock', { passphrase: secrets.passphrase });
  return token;
}
