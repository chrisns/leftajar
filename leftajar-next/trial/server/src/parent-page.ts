import { readFileSync } from 'node:fs';
import { join } from 'node:path';

type Page = { path: string; file: string; headers: Record<string, string> };

/**
 * The parent's page, as parent/ built it: pages.json says what to serve and with which headers. Read once at
 * the start, so a path in a request is only ever looked up in a list.
 */
export function loadParentPage(directory: string): (request: Request) => Response {
  const pages = new Map(readList(directory).map(({ path, file, headers }) =>
    [path, { headers: { ...headers, 'strict-transport-security': 'max-age=31536000' }, bytes: new Uint8Array(readFileSync(join(directory, file))) }]));
  if (!pages.has('/')) throw new Error('pages.json has no page for /');
  return (request) => {
    const page = pages.get(new URL(request.url).pathname);
    if (!page) return new Response('Not found', { status: 404 });
    if (request.method !== 'GET' && request.method !== 'HEAD') return new Response('Use GET', { status: 405, headers: { allow: 'GET, HEAD' } });
    return new Response(page.bytes, { headers: page.headers });
  };
}

function readList(directory: string): Page[] {
  let list: unknown;
  try { list = JSON.parse(readFileSync(join(directory, 'pages.json'), 'utf8')); } catch { throw new Error('The pages are not built: node parent/scripts/build.ts'); }
  if (!Array.isArray(list)) throw new Error('pages.json is not a list');
  return list.map((item: Partial<Page> | null) => {
    const { path, file, headers } = item ?? {};
    if (!path?.startsWith('/') || path.startsWith('/api/') || !/^[\w-]+\.html$/.test(file ?? '') || !headers?.['content-security-policy']) {
      throw new Error('pages.json holds a page with no path, no file or no content-security-policy');
    }
    return { path, file: file!, headers };
  });
}
