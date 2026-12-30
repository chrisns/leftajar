import { problemsIn, withManifest, type Private } from './check-package.ts';
import type { Files } from './zip.ts';

/**
 * The same files as a release, for the Chrome Web Store: STORE.md. The store signs it and says where updates come from,
 * so it takes neither our signature nor our update address. Everything else must pass what every release passes.
 */
export function forStore(files: Files, version: string, hidden: Private): Files {
  const problems = problemsIn(files, version, hidden);
  if (problems.length > 0) throw new Error(`This must not go to the store:\n${problems.map((p) => '  - ' + p).join('\n')}`);
  return withoutAddress(files);
}

/** What GitHub builds, with no list of names to check against. It must come to the code that was checked and agreed here. */
export const withoutAddress = (files: Files): Files => withManifest(files, { update_url: undefined });
