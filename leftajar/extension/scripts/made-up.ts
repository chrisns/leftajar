// Made-up sites on this computer, and a way to read our own boxes on them. For the checks in a real Chromium.
import { execFileSync } from 'node:child_process';
import { readFileSync } from 'node:fs';
import { createServer } from 'node:https';
import type { AddressInfo } from 'node:net';
import { join } from 'node:path';
import type { Page } from 'playwright';

/** Moving pictures that reach a <video> through WebRTC, as Cloudgame's do, sent from this same page. */
export const cloudgamePage = `<style>body{margin:0;background:#000}video{width:100vw;height:80vh}</style><div id=stage><video id=v muted autoplay playsinline></video></div><script>
const c=document.createElement('canvas'),d=c.getContext('2d');c.width=640;c.height=360;let n=0;setInterval(()=>{d.fillStyle='hsl('+(n++%360)+' 70% 45%)';d.fillRect(0,0,640,360);d.fillStyle='#fff';d.font='40px sans-serif';d.fillText('Race '+n,40,180)},40);
(async()=>{const a=new RTCPeerConnection(),b=new RTCPeerConnection();a.onicecandidate=e=>b.addIceCandidate(e.candidate);b.onicecandidate=e=>a.addIceCandidate(e.candidate);b.ontrack=e=>{v.srcObject=new MediaStream([e.track]);v.play()};
c.captureStream(25).getTracks().forEach(t=>a.addTrack(t));await a.setLocalDescription(await a.createOffer());await b.setRemoteDescription(a.localDescription);await b.setLocalDescription(await b.createAnswer());await a.setRemoteDescription(b.localDescription);})();
addEventListener('beforeunload',e=>{e.preventDefault()});</script>`;

/** Every https address, answered here. Needs --ignore-certificate-errors and --host-resolver-rules=MAP *:443 127.0.0.1:port. */
export async function openSites(directory: string, body: (host: string, path: string) => string): Promise<{ port: number; close: () => void }> {
  const [key, cert] = [join(directory, 'k'), join(directory, 'c')];
  execFileSync('openssl', ['req', '-x509', '-newkey', 'rsa:2048', '-nodes', '-keyout', key, '-out', cert, '-days', '2', '-subj', '/CN=made-up'], { stdio: 'ignore' });
  const sites = createServer({ key: readFileSync(key), cert: readFileSync(cert) }, (request, reply) => {
    const host = request.headers.host ?? '';
    const inside = body(host, request.url ?? '/');
    reply.writeHead(200, { 'content-type': 'text/html' }).end(inside.startsWith('<!doctype') ? inside : '<!doctype html><title>Page at ' + host + '</title>' + inside);
  });
  await new Promise<void>((done) => { sites.listen(0, '127.0.0.1', done); });
  return { port: (sites.address() as AddressInfo).port, close: () => { sites.closeAllConnections(); sites.close(); } };
}

type Node = { nodeName: string; nodeValue: string; backendNodeId: number; children?: Node[]; shadowRoots?: Node[]; attributes?: string[] };
const kids = (n: Node): Node[] => [...(n.shadowRoots ?? []), ...(n.children ?? [])];
const text = (n: Node): string => (n.nodeName === '#text' ? n.nodeValue : kids(n).map(text).filter(Boolean).join(' | '));
const find = (n: Node, fits: (n: Node) => boolean): Node | null => { if (fits(n)) return n; for (const k of kids(n)) { const f = find(k, fits); if (f) return f; } return null; };
/** Our boxes are closed to the page and to Playwright, so they are read through Chrome's own tools. */
async function ours(page: Page, name: string): Promise<Node | null> {
  const session = await page.context().newCDPSession(page);
  try { return find((await session.send('DOM.getDocument', { depth: -1, pierce: true })).root as Node, (n) => n.nodeName === name.toUpperCase()); } finally { await session.detach(); }
}
export const reads = async (page: Page, name: string): Promise<string> => { const n = await ours(page, name).catch(() => null); return n ? text(n) : ''; };
/** How high one of our buttons or lines is, edge to edge. */
export async function highOurs(page: Page, name: string, starts: string): Promise<number> {
  const found = find((await ours(page, name))!, (n) => ['BUTTON', 'P'].includes(n.nodeName) && text(n).startsWith(starts));
  if (!found) throw new Error('Nothing starts with ' + starts);
  const session = await page.context().newCDPSession(page);
  const { model } = await session.send('DOM.getBoxModel', { backendNodeId: found.backendNodeId });
  await session.detach();
  return model.border[5]! - model.border[1]!;
}
/** A real press of the mouse in the middle of one of our buttons, or of a box to type in, by what it asks. */
export async function pressOurs(page: Page, name: string, label: string): Promise<void> {
  const where = async (): Promise<number[]> => {
    const button = find((await ours(page, name))!, (n) => (n.nodeName === 'BUTTON' && text(n) === label) || (n.nodeName === 'INPUT' && (n.attributes ?? []).includes(label)));
    if (!button) throw new Error('No button ' + label);
    const session = await page.context().newCDPSession(page);
    try { return (await session.send('DOM.getBoxModel', { backendNodeId: button.backendNodeId })).model.content; } finally { await session.detach(); }
  };
  // Our box is drawn again when the time on it changes. If that was between finding the button and asking where it is, look once more.
  // Nothing has been pressed yet, so it is still one press.
  const [x1, y1, , , x2, y2] = await where().catch(async () => { await new Promise((done) => { setTimeout(done, 200); }); return where(); }) as [number, number, number, number, number, number];
  await page.mouse.click((x1 + x2) / 2, (y1 + y2) / 2);
}
