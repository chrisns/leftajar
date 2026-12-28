import * as z from 'zod';

const Settings = z.object({
  server: z.url({ protocol: /^https?$/ }).transform((url) => url.replace(/\/+$/, '')),
  laptopKey: z.string().min(20),
  /** Off unless a parent turns it on. See page-text.ts for how much of it is proven. */
  copyPageText: z.boolean().default(false),
});
export type Settings = z.infer<typeof Settings>;

/** Set only by the test build. In a real build this is null and settings come from the family's Chrome policy. */
declare const TEST_SETTINGS: unknown;

/** Null means the laptop was never set up: no pictures, and the sign says "not working". */
export async function readSettings(): Promise<Settings | null> {
  const given: unknown = typeof TEST_SETTINGS !== 'undefined' && TEST_SETTINGS !== null ? TEST_SETTINGS : await chrome.storage.managed.get(null);
  const read = Settings.safeParse(given);
  return read.success ? read.data : null;
}
