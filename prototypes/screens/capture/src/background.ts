import { looksAlike } from './likeness.ts';
import { openShelf } from './shelf-db.ts';
import { start } from './worker.ts';

start({ openShelf, alike: looksAlike });
