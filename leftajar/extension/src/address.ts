import * as z from 'zod';
import { within } from './small.ts';
import type { Saved } from './state.ts';

const Managed = z.object({ serverUrl: z.string().optional().catch(undefined), laptopName: z.string().optional().catch(undefined), mustJoin: z.boolean().optional().catch(undefined), guardAddress: z.string().regex(/^(off|ws:\/\/[\d.]+:\d+)$/).optional().catch(undefined) });
/**
 * From the family's Google Admin settings. Empty on a laptop that has none. Throws if Chrome does not say: on a computer
 * with its processor full, Chromium left this unanswered for as long as we watched.
 */
export async function managedSettings(): Promise<z.infer<typeof Managed>> {
  const found = await within(chrome.storage.managed.get(null).catch(() => ({})), 3000)
    .catch(() => { throw new Error("Chrome is still getting this laptop's settings. Try again in a moment."); });
  return Managed.parse(found);
}

/**
 * Is fun to stay shut until a grown-up joins this laptop? Without it, an account taken off the laptop and added again has no limits.
 * null: Chrome has not said. A laptop that has joined is never asked about.
 */
export async function mustStillJoin({ joined }: Pick<Saved, 'joined'>): Promise<boolean | null> {
  return joined ? false : managedSettings().then((m) => m.mustJoin === true, () => null);
}

/** Only https, because pictures and a token go there. This same laptop is allowed for tests. Throws words for a parent to read. */
export function tidyOrigin(typed: string): string {
  const text = typed.trim();
  let url: URL;
  try { url = new URL(/^[a-z]+:\/\//i.test(text) ? text : 'https://' + text); } catch { throw new Error('That is not a web address.'); }
  const itself = ['localhost', '127.0.0.1', '[::1]'].includes(url.hostname);
  if (url.protocol !== 'https:' && !(url.protocol === 'http:' && itself)) throw new Error('The address must start with https.');
  return url.origin;
}

export type Connection = { origin: string; token: string };
/** The managed address wins, so moving the server is one setting. null when not joined. */
export async function connection(saved: Saved): Promise<Connection | null> {
  if (!saved.joined) return null;
  const managed = await managedSettings().then((m) => m.serverUrl, (error: unknown) => {
    if (!saved.lastOrigin) throw error;
    return saved.lastOrigin; // where it was a minute ago beats waiting for ever
  });
  // Google may send settings without ours in them. The last place we used beats falling silent.
  const address = managed || saved.joined.typedOrigin || saved.lastOrigin;
  if (!address) throw new Error('No server address. Check the managed settings.');
  return { origin: tidyOrigin(address), token: saved.joined.token };
}
