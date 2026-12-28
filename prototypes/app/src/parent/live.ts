import { createClient } from '@prototype/contract';
import { startParentApp } from './app.ts';
import { html, show } from './html.ts';

/**
 * The page the home server gives out. Signing in is by the development secret only: a server offering passkeys gets a
 * plain refusal, because that side is not written. The token is only ever in this page's memory. Browsers keep
 * session storage when a closed tab is opened again, so a child could have done that. Closing or reloading signs out.
 */
const root = document.getElementById('app')!;
const banner = 'Development copy. Anyone with the secret can sign in as either parent.';

async function send(path: string, body: object): Promise<Response> {
  return fetch(path, { method: 'POST', signal: AbortSignal.timeout(15_000), headers: { 'content-type': 'application/json' }, body: JSON.stringify(body) });
}

let leave: (() => void) | null = null;
function open(token: string): void {
  leave?.(); // two at once would each send every press, and only one of them could be signed out
  const app = startParentApp({
    root, banner, call: createClient({ origin: location.origin, token, fetch: (request) => fetch(request) }),
    onSignedOut: () => { leave = null; void askWho('You have been signed out.'); },
    onSignOut: () => { leave?.(); void askWho('You have signed out.'); },
  });
  leave = () => {
    leave = null;
    app.stop();
    show(root, html``); // the browser may keep this page to show again
    // Ends the session at home too. keepalive lets it finish after the page has gone. Unheard, it ends at its usual time.
    fetch('/auth/sign-out', { method: 'POST', keepalive: true, headers: { authorization: 'Bearer ' + token } }).catch(() => undefined);
  };
}
addEventListener('pagehide', () => { leave?.(); });
addEventListener('pageshow', (event) => { if (event.persisted) void askWho(); });

async function askWho(message = ''): Promise<void> {
  const offered = await send('/auth/begin', {}).then((r) => r.json() as Promise<{ kind?: string }>).catch(() => null);
  if (offered?.kind !== 'development') {
    show(root, html`<main class="sign-in"><h1>Signing in</h1><p class="alarm" role="alert">${offered ? 'This server wants a passkey, and this page cannot use one yet.' : 'Cannot reach the home server. Reload to try again.'}</p></main>`);
    return;
  }
  const draw = (problem: string, name = ''): void => {
    show(root, html`<p class="banner">${banner}</p><main class="sign-in"><h1>Sign in</h1>
      <form novalidate>${problem && html`<p class="alarm" role="alert">${problem}</p>`}
        <label class="field"><span>Your name</span><input type="text" name="parent" autocomplete="off" value="${name}"></label>
        <label class="field"><span>Development secret</span><input type="password" name="secret" autocomplete="off"></label>
        <button class="main big" type="submit">Sign in</button></form></main>`);
  };
  draw(message);
  let busy = false;
  root.querySelector('form')!.addEventListener('submit', (event) => {
    event.preventDefault();
    if (busy) return; // a double click
    busy = true;
    const typed = new FormData(event.target as HTMLFormElement);
    const parent = String(typed.get('parent')).trim();
    void send('/auth/finish', { parent, secret: String(typed.get('secret')) }).then(async (answer) => {
      if (!answer.ok) { draw(answer.status === 401 ? 'That name or secret is wrong.' : 'The server refused. Try again.', parent); return; }
      const { token } = await answer.json() as { token: string };
      open(token);
    }).catch(() => { draw('Cannot reach the home server.', parent); }).finally(() => { busy = false; });
  });
}

void askWho();
