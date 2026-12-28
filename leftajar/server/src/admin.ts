import { existsSync } from 'node:fs';
import { join } from 'node:path';
import { createInterface } from 'node:readline';
import { Writable } from 'node:stream';
import { longRecordDays, recordDays } from './clean-up.ts';
import { hourMinuteBounds } from './days.ts';
import { all, databaseFile, openDatabase, type Db } from './db.ts';
import { forget } from './forget.ts';
import { readHousehold } from './household.ts';
import { removeLaptop } from './laptops.ts';
import { allLocks, deleteLocked } from './locks.ts';
import { newPictureKey } from './seal.ts';
import { hashPassphrase } from './secrets.ts';
import { need } from './settings.ts';

/** What no page does, and removing a laptop for when the page is down. Being able to run this on the server is what proves you may. */
const usage = `node admin.mjs new-key                  a new picture key
node admin.mjs passphrase               type one, get the passphraseHash for the household file
node admin.mjs laptops                  every laptop, removed ones too
node admin.mjs remove-laptop <id>       a lost laptop: its token stops at once, its pictures stay until their days are up
node admin.mjs forget <childId> <from> <to>   deletes a child's pictures early, up to but not including <to>. It cannot be undone.
                                        Times as the page shows them, such as 2026-12-08T17:05
node admin.mjs record [days]            who looked at what, newest last (kept ${recordDays} days, and ${longRecordDays} for what was kept, locked or forgotten)
node admin.mjs locked                   what is locked away, and when it was on screen. Never the pictures or their page
node admin.mjs delete-locked <id> <who> <reference> <date>
                                        for good, everywhere here. ONLY once the police have said to delete it: who said so, their
                                        reference, and the date, such as "PC Example" CAD123 2026-12-08`;

const [command, argument, ...more] = process.argv.slice(2);
switch (command) {
  case 'new-key': console.log(newPictureKey()); break;
  case 'passphrase': console.log(await hashPassphrase(await askQuietly('Passphrase: '))); break;
  case 'laptops': withDatabase((db) => {
    for (const row of all<Record<string, string | number | null>>(db, 'SELECT * FROM laptops ORDER BY child_id, paired_at')) {
      console.log([row['id'], row['child_id'], row['name'], row['version'], 'heard ' + when(row['last_heard_at']), row['removed_at'] === null ? '' : 'REMOVED'].join('  '));
    }
  }); break;
  case 'remove-laptop': withDatabase((db) => {
    removeLaptop({ db, now: Date.now }, { kind: 'server', name: 'admin.mjs' }, argument ?? '');
    console.log('Removed. It can only come back with a new pairing code.');
  }); break;
  case 'forget': await forgetPictures(argument ?? '', more[0] ?? '', more[1] ?? ''); break;
  case 'locked': withDatabase((db) => {
    for (const row of allLocks({ db })) console.log([row.id, row.child_id, 'laptop ' + row.laptop_id, when(row.from_at) + ' to ' + when(row.to_at), row.pictures + ' pictures', `locked by ${row.locked_by} ${when(row.locked_at)}`].join('  '));
  }); break;
  case 'delete-locked': {
    const db = theDatabase();
    try {
      const pictures = await deleteLocked({ db, now: Date.now, pictureDir: join(need(process.env, 'LEFTAJAR_DATA_DIR'), 'pictures') }, argument ?? '', { who: more[0] ?? '', reference: more[1] ?? '', date: more[2] ?? '' });
      console.log(`Deleted ${pictures} locked pictures. Their page is still not pictured, until a parent presses "Picture it again".`);
    } finally { db.close(); }
    break;
  }
  case 'record': withDatabase((db) => {
    const days = Number(argument ?? longRecordDays);
    if (!(days > 0)) throw new Error('days must be a number');
    for (const row of all<Record<string, string | number | null>>(db, 'SELECT * FROM record WHERE at > ? ORDER BY seq', Date.now() - days * 86_400_000)) {
      console.log([when(row['at']), row['who_kind'], row['who'], row['did'], row['child_id'] ?? '', row['detail'] ?? ''].join('  '));
    }
  }); break;
  default: console.error(usage); process.exitCode = 2;
}

function when(at: string | number | null | undefined): string { return typeof at === 'number' ? new Date(at).toISOString() : 'never'; }
async function forgetPictures(childId: string, fromText: string, toText: string): Promise<void> {
  const { children, timeZone } = readHousehold(need(process.env, 'LEFTAJAR_HOUSEHOLD'));
  if (!children.some((c) => c.childId === childId)) throw new Error('No such child. Use the childId from the household file');
  const [from, to] = [hourMinuteBounds(fromText, timeZone)?.first, hourMinuteBounds(toText, timeZone)?.last];
  if (from === undefined || to === undefined) throw new Error('Give both times as the page shows them, such as 2026-12-08T17:05');
  if (to <= from) throw new Error('The end must come after the start');
  if (to - from > 25 * 3_600_000) throw new Error('A slip in the date could delete a week, so one day at most');
  const db = theDatabase();
  try {
    const core = { db, now: Date.now, pictureDir: join(need(process.env, 'LEFTAJAR_DATA_DIR'), 'pictures') };
    const gone = await forget(core, { kind: 'server', name: 'admin.mjs' }, childId, from, to);
    if (gone === 0) throw new Error('No pictures between those times');
    console.log(`Gone for good: ${gone} ${gone === 1 ? 'minute' : 'minutes'}. Pictures still waiting on the laptop are not. Run this again when "Still to arrive" is gone.`);
  } finally { db.close(); }
}
function withDatabase(work: (db: Db) => void): void {
  const db = theDatabase();
  try { work(db); } finally { db.close(); }
}
function theDatabase(): Db {
  const path = join(need(process.env, 'LEFTAJAR_DATA_DIR'), databaseFile);
  if (!existsSync(path)) throw new Error('There is no database there yet');
  return openDatabase(path);
}
/** Nothing typed is shown. Also takes a line from a pipe. */
function askQuietly(question: string): Promise<string> {
  process.stderr.write(question);
  const silent = new Writable({ write: (_chunk, _encoding, done) => { done(); } });
  const lines = createInterface({ input: process.stdin, output: silent, terminal: process.stdin.isTTY === true });
  return new Promise((resolve, reject) => {
    let answered = false;
    lines.once('line', (line) => { answered = true; lines.close(); process.stderr.write('\n'); resolve(line); });
    lines.once('close', () => { if (!answered) reject(new Error('Nothing was typed')); });
  });
}
