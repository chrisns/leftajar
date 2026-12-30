import assert from 'node:assert/strict';

export async function until<T>(what: string, look: () => Promise<T | null | undefined | false>, seconds = 90): Promise<T> {
  const end = Date.now() + seconds * 1000;
  while (Date.now() < end) {
    const found = await look().catch(() => null);
    if (found) return found;
    await new Promise((resolve) => { setTimeout(resolve, 300); });
  }
  throw new Error('Gave up waiting for ' + what);
}
/** Home Assistant as its own page talks to it. Where it is can change while a test runs. */
export function talkTo(at: () => string) {
  const post = (path: string, body: unknown, headers: Record<string, string> = {}): Promise<Response> =>
    fetch(at() + path, { method: 'POST', body: JSON.stringify(body), headers: { 'content-type': 'application/json', ...headers } });
  async function json<T>(reply: Promise<Response>): Promise<T> {
    const got = await reply;
    assert.ok(got.ok, `HTTP ${got.status} from ${new URL(got.url).pathname}`);
    return await got.json() as T;
  }
  async function tokenFor(code: string): Promise<string> {
    const form = new URLSearchParams({ grant_type: 'authorization_code', code, client_id: at() + '/' });
    return (await json<{ access_token: string }>(fetch(at() + '/auth/token', { method: 'POST', body: form }))).access_token;
  }
  /** Home Assistant's own commands, over its own socket. */
  async function command<T>(token: string, message: object): Promise<T> {
    const socket = new WebSocket(at().replace('https', 'wss') + '/api/websocket');
    try {
      return await new Promise<T>((resolve, reject) => {
        socket.onerror = () => { reject(new Error('The socket failed')); };
        socket.onmessage = ({ data }) => {
          const said = JSON.parse(String(data)) as { type: string; success?: boolean; result: T; error?: unknown };
          if (said.type === 'auth_required') socket.send(JSON.stringify({ type: 'auth', access_token: token }));
          else if (said.type === 'auth_ok') socket.send(JSON.stringify({ id: 1, ...message }));
          else if (said.type === 'result') { if (said.success) resolve(said.result); else reject(new Error(JSON.stringify(said.error))); }
          else if (said.type === 'auth_invalid') reject(new Error('Not let in'));
        };
      });
    } finally { socket.close(); }
  }
  return { until, post, json, tokenFor, command };
}
