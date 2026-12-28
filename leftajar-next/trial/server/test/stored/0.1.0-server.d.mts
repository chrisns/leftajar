import type { openDatabase as open } from '../../src/db.ts';
import type { openFamily as family } from '../../src/family.ts';

/** A 0.1 server takes no more than these. */
export declare const openFamily: (options: Omit<Parameters<typeof family>[0], 'findInDay' | 'readPictures' | 'reader' | 'maySearch'>) => ReturnType<typeof family>;
export declare const openDatabase: typeof open;
