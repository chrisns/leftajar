// Run from screens/: node review-b/serve.ts [port] [--search-words]
// Builds the page, then serves it with the placeholder server, to this machine only.
import { createServer, type Server } from 'node:http';
import { readFileSync } from 'node:fs';
import { build } from 'esbuild';
import { household } from './placeholder/days.ts';
import { placeholderServer, Refused, type Who } from './placeholder/server.ts';

const here = new URL('.', import.meta.url).pathname;

export async function bundle(): Promise<string> {
  const { outputFiles } = await build({
    entryPoints: [here + 'src/main.ts'], bundle: true, write: false, format: 'esm', target: 'chrome120', minify: true, absWorkingDir: here + '..',
  });
  return outputFiles[0]!.text;
}

/** The address says who is looking: /parent/Jo/ or /child/nell/. A stand-in for sign-in, and no protection at all. */
export function whoIs(path: string): { me: Who; rest: string } | null {
  const [, role, name = '', ...rest] = path.split('/');
  if (role === 'parent' && household.parents.includes(name)) return { me: { role, name }, rest: rest.join('/') };
  if (role === 'child' && household.children.some((c) => c.id === name)) return { me: { role, childId: name }, rest: rest.join('/') };
  return null;
}

const page = `<!doctype html><html lang="en-GB"><head><meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover"><title>Leftajar</title><link rel="icon" href="data:,">
<link rel="stylesheet" href="style.css"></head><body><p class="invented">Invented children and pages. Nothing here is real.</p>
<div id="app"></div><script type="module" src="app.js"></script></body></html>`;

export function serve(port: number, script: string, options: Parameters<typeof placeholderServer>[0] & { delay?: number } = {}): Promise<Server> {
  const placeholder = placeholderServer(options);
  const server = createServer(async (req, res) => {
    const send = (status: number, type: string, body: string): void => {
      res.writeHead(status, {
        'content-type': type + '; charset=utf-8', 'cache-control': 'no-store', 'x-content-type-options': 'nosniff', 'referrer-policy': 'no-referrer',
        'content-security-policy': "default-src 'none'; script-src 'self'; style-src 'self'; img-src blob: data:; connect-src 'self'; form-action 'none'; frame-ancestors 'none'; base-uri 'none'",
      }).end(body);
    };
    const who = whoIs(new URL(req.url!, 'http://localhost').pathname);
    if (!who) { send(404, 'text/plain', 'Try /parent/Jo/ or /child/nell/'); return; }
    if (req.method === 'GET') {
      if (who.rest === '') send(200, 'text/html', page);
      else if (who.rest === 'app.js') send(200, 'text/javascript', script);
      else if (who.rest === 'style.css') send(200, 'text/css', readFileSync(here + 'src/style.css', 'utf8'));
      else send(404, 'text/plain', 'Not here');
      return;
    }
    let text = '';
    for await (const chunk of req) text += chunk;
    if (options.delay) await new Promise((done) => setTimeout(done, options.delay));
    try {
      const answer = who.rest === 'waiting' ? placeholder.waiting(who.me)
        : who.rest === 'household' ? placeholder.household(who.me)
        : placeholder.call(who.me, who.rest.replace(/^api[/]/, ''), JSON.parse(text));
      send(200, 'application/json', JSON.stringify(answer));
    } catch (error) {
      if (!(error instanceof Refused)) console.error(error);
      send(error instanceof Refused ? 400 : 500, 'application/json', JSON.stringify({ problem: error instanceof Error ? error.message : 'Failed' }));
    }
  });
  return new Promise((done, fail) => server.once('error', fail).listen(port, '127.0.0.1', () => done(server)));
}

if (process.argv[1] === import.meta.filename) {
  const port = Number(process.argv[2] ?? 4280);
  await serve(port, await bundle(), { maySearch: process.argv.includes('--search-words') });
  console.log(`Invented days only.\nParent  http://127.0.0.1:${port}/parent/Jo/   (or Mal)\nChild   http://127.0.0.1:${port}/child/nell/  (or kit)`);
}
