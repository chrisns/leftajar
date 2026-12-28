// Look at the invented pages by hand, in any browser: node fixtures/set/serve.ts, then open http://127.0.0.1:8793
// A scene acts itself out from the moment it is opened. Pages may load nothing from anywhere.
import { createServer } from 'node:http';
import { viewAt, type View } from './model.ts';
import { scenes } from './scenes.ts';
import { sessions } from './sessions.ts';
import { htmlFor } from './site.ts';

const link = (href: string, words: string): string => `<li><a href="${href}">${words}</a></li>`;
const contents = (): string => '<!doctype html><meta charset="utf-8"><title>Invented pages</title><h1>Invented pages</h1><h2>Scenes</h2><ul>'
  + scenes.map((s) => link('/scene/' + s.id, `${s.truth}, ${s.kind}: ${s.what}`)).join('') + '</ul><h2>Sessions</h2><ul>'
  + sessions.map((s) => `<li>${s.what}: ` + s.minutes.map((m, i) => (m ? `<a href="/session/${s.id}/${i}">${i + 1}</a>` : '(nothing)')).join(' ') + '</li>').join('') + '</ul>';
const acting = (steps: { at: number; view: View }[]): string => '<script>for(const s of ' + JSON.stringify(steps).replaceAll('<', '\\x3c') + ')setTimeout(()=>fixture.show(s.view),s.at*1000)</script></html>';

export function answer(path: string): string | null {
  const [, kind, id, n] = path.split('/');
  if (path === '/') return contents();
  if (kind === 'scene') {
    const scene = scenes.find((s) => s.id === id);
    return scene ? htmlFor(scene.start).replace('</html>', () => acting(scene.steps.map(({ at }) => ({ at, view: viewAt(scene, at) })))) : null;
  }
  const visit = kind === 'session' ? sessions.find((s) => s.id === id)?.minutes[Number(n)] : null;
  return visit ? htmlFor(visit.view) : null;
}
export const server = createServer((request, response) => {
  const body = answer(new URL(request.url ?? '/', 'http://127.0.0.1').pathname);
  response.writeHead(body ? 200 : 404, { 'content-type': 'text/html; charset=utf-8', 'content-security-policy': "default-src 'none'; style-src 'unsafe-inline'; script-src 'unsafe-inline'" });
  response.end(body ?? 'No such page');
});
if (process.argv[1] === new URL(import.meta.url).pathname) server.listen(8793, '127.0.0.1', () => console.log('http://127.0.0.1:8793'));
