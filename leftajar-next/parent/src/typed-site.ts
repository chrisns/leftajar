import { coversHelp, reportableUrl, Site } from '@leftajar-next/contract';

export type Typed = { /** Widest first. */ choices: Site[]; note: string | null } | { problem: string; /** A help site, or something as wide. Then keep no copy of what was typed. */ help?: true };

/** What somebody typed or pasted, as sites they could mean. */
export function readSite(typed: string): Typed {
  const text = typed.trim();
  if (text === '') return { problem: '' };
  const url = reportableUrl(/^[a-z][a-z0-9+.-]*:\/\//i.test(text) ? text : 'https://' + text);
  const parsed = url && new URL(url);
  const domain = parsed ? parsed.hostname.replace(/\.$/, '').replace(/^www\./, '') : '';
  const whole = Site.safeParse({ domain, path: null });
  if (!parsed || !whole.success) return { problem: 'That is not the address of a site. Try something like bbc.co.uk/bitesize' };
  if (coversHelp(whole.data)) return { problem: 'That is a help site, or holds one. Help sites are always open and never noted, so there is nothing to set.', help: true };
  // The name of one video comes after a "?", which our lists leave out. Opening "/watch" would open every video.
  if (/(^|\.)(youtube\.com|youtu\.be)$/.test(domain) && (domain.endsWith('youtu.be') || parsed.pathname === '/watch')) {
    return { choices: [{ domain: 'youtube.com', path: null }], note: 'One video cannot be chosen by itself yet. This is all of YouTube.' };
  }
  const parts = parsed.pathname.split('/').filter(Boolean);
  const paths = [...new Set([parts.slice(0, 1), parts].filter((p) => p.length > 0).map((p) => '/' + p.join('/')))];
  const narrow = paths.map((path) => Site.safeParse({ domain, path })).flatMap((s) => (s.success ? [s.data] : []));
  return { choices: [whole.data, ...narrow], note: null };
}
