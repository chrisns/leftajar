/** quick: nothing in it needs a real minute. real: real minutes passing, or Chrome's own timer, is what it looks at. install: npm and the unit tests. */
export type Kind = 'quick' | 'real' | 'install';
export type Known = { script: string; kind: Kind; /** About how long it takes. Only for sharing them out: a wrong one costs time and nothing else. */ seconds: number };

const parts = (script: string, kind: Kind, seconds: Record<string, number>, flag = '--part'): Known[] =>
  Object.entries(seconds).map(([part, s]) => ({ script: `${script} ${flag} ${part}`, kind, seconds: s }));

/** Every check that needs a browser, and a fresh install. They share no files, so any can run beside any other.
 * Not here: guard-app/check/device.ts and whole.ts. They need a pretend Android device, which GitHub's computers do not have. Run them by hand. */
export const known: Known[] = [
  ...parts('proof/scripts/prove.ts', 'real', { outage: 340, update: 200 }),
  ...parts('extension/scripts/browser.ts', 'real', { clock: 260, newer: 140, restart: 105, undo: 75, first: 70 }),
  ...parts('extension/scripts/enforce-browser.ts', 'real', { dead: 80, pictures: 70 }),
  ...parts('extension/scripts/mended-browser.ts', 'real', { update: 75 }),
  { script: 'extension/scripts/codes-browser.ts', kind: 'real', seconds: 125 },
  ...parts('extension/scripts/films-browser.ts', 'real', { chrome: 110, vlc: 115, hung: 60 }),
  ...parts('extension/scripts/known-page.ts', 'real', { old: 70, black: 40, again: 40 }),
  ...parts('extension/scripts/browser.ts', 'quick', { hiding: 56, calls: 44, 'boxes-1': 43, 'boxes-2': 43, moves: 25, 'left-out': 18, windows: 15, offline: 15, day: 14, forgotten: 11 }),
  ...parts('extension/scripts/enforce-browser.ts', 'quick', { counting: 50, inside: 47, stopping: 46, floating: 44, sound: 40, 'blank-homework': 40, blank: 39, strip: 37, clock: 20, buttons: 20, tricks: 20, morning: 18 }),
  ...parts('extension/scripts/mended-browser.ts', 'quick', { broken: 53, dead: 24, blanks: 18, ways: 16, typed: 8 }),
  { script: 'extension/scripts/resist-browser.ts', kind: 'quick', seconds: 45 },
  { script: 'extension/scripts/help-line-browser.ts', kind: 'quick', seconds: 45 },
  { script: 'extension/scripts/messages-browser.ts', kind: 'quick', seconds: 33 },
  ...parts('parent/test/browser.ts', 'quick', { 1: 50, 2: 40 }, '--half'),
  ...parts('parent/test/mended-browser.ts', 'quick', { 1: 40, 2: 40 }, '--half'),
  { script: 'parent/test/control-browser.ts', kind: 'quick', seconds: 49 },
  { script: 'parent/test/with-server.ts', kind: 'quick', seconds: 4 },
  ...['ci', 'install'].flatMap((name) => [1, 2, 3].map((n): Known => ({ script: `proof/scripts/fresh-install.ts --with ${name} --share ${n}/3`, kind: 'install', seconds: 60 }))),
];

/** The names in one share of these, longest first. The next longest always goes to the share with the least to do. */
export function shareOf(all: Known[], share: string): string[] {
  const [, n = 0, of = 0] = (/^(\d+)\/(\d+)$/.exec(share) ?? []).map(Number);
  if (n < 1 || n > of) throw new Error('--share is like 2/3');
  const shares = Array.from({ length: of }, () => ({ seconds: 0, scripts: [] as string[] }));
  for (const { script, seconds } of all.toSorted((a, b) => b.seconds - a.seconds)) {
    const least = shares.reduce((a, b) => (b.seconds < a.seconds ? b : a));
    least.seconds += seconds;
    least.scripts.push(script);
  }
  return shares[n - 1]!.scripts;
}

/** The kinds that GitHub, by its list of jobs, would leave out or run only some shares of. */
export function notRun(workflow: string): string[] {
  const jobs = [...workflow.matchAll(/kind: (\w+), share: (\d+\/\d+)/g)];
  return [...new Set(known.map(({ kind }) => kind as string))].toSorted().filter((kind) => {
    const shares = jobs.filter((job) => job[1] === kind).map((job) => job[2]);
    return shares.length === 0 || shares.some((share, i) => share !== `${i + 1}/${shares.length}`);
  });
}
