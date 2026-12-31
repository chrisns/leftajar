// 0.1's own server, as it was: see keep-old-server.ts.
import type { Db } from '../../src/db.ts';
import type { Family, openFamily as openOurs } from '../../src/family.ts';
import type { Household } from '../../src/household.ts';

type Ours = Omit<Parameters<typeof openOurs>[0], 'findInDay' | 'readPictures' | 'reader' | 'inside' | 'household'>;
export function openFamily(options: Ours & { parentDir: null; household: Omit<Household, 'parents'> & { parents: { name: string; passphraseHash: string }[] } }): Promise<Family>;
export function openDatabase(path: string): Db;
