import * as z from 'zod';

/** What Chrome accepts in a manifest: one to four whole numbers up to 65535, no leading zeros, not all zero. */
export const Version = z.string()
  .regex(/^(0|[1-9]\d{0,4})(\.(0|[1-9]\d{0,4})){0,3}$/, 'Use a version such as 0.1.0')
  .refine((v) => v.split('.').every((part) => Number(part) <= 65_535), 'No part may be over 65535')
  .refine((v) => v.split('.').some((part) => part !== '0'), 'Chrome refuses a version of all zeros');

/** By number, so 0.10.0 is newer than 0.9.0. A missing part counts as 0, as it does in Chrome. */
export function isNewer(candidate: string, than: string): boolean {
  const [a, b] = [candidate, than].map((v) => v.split('.').map(Number)) as [number[], number[]];
  for (let i = 0; i < 4; i += 1) {
    const difference = (a[i] ?? 0) - (b[i] ?? 0);
    if (difference !== 0) return difference > 0;
  }
  return false;
}

/**
 * release.json, written last by the release package beside the signed file. The server reads it for the newest version
 * and builds update.xml from it, so the two cannot disagree and no release holds the server's address.
 */
/** A whole Git commit. */
export const Commit = z.string().regex(/^[0-9a-f]{40}$/);

export const Release = z.object({
  extensionId: z.string().regex(/^[a-p]{32}$/),
  version: Version,
  /** A name in the same directory, never a path. */
  file: z.string().regex(/^leftajar-[0-9.]+\.crx$/),
  sha256: z.string().regex(/^[0-9a-f]{64}$/),
  minimumChrome: Version,
});
export type Release = z.infer<typeof Release>;

/** Public, because Chrome fetches these itself and cannot sign in. A folder of releases comes next: /update/child-1/update.xml. */
export const updatePaths = { packages: '/update/' } as const;
