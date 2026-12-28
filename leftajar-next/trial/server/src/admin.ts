import { existsSync } from 'node:fs';
import { join } from 'node:path';
import { createInterface } from 'node:readline';
import { Writable } from 'node:stream';
import { recordDays } from './clean-up.ts';
import { all, databaseFile, openDatabase, run, type Db } from './db.ts';
import { newPictureKey } from './seal.ts';
import { hashPassphrase } from './secrets.ts';
import { need } from './settings.ts';

/** What the contract has no call for yet. Being able to run this on the server is what proves you may. */
const usage = `node admin.mjs new-key                  a new picture key
node admin.mjs passphrase               type one, get the passphraseHash for the household file
node admin.mjs laptops                  every laptop, removed ones too
node admin.mjs remove-laptop <id>       a lost laptop: its token stops at once, its pictures stay until their days are up
node admin.mjs record [days]            who looked at what, newest last (kept ${recordDays} days)`;

const [command, argument] = process.argv.slice(2);
switch (command) {
  case 'new-key': console.log(newPictureKey()); break;
  case 'passphrase': console.log(await hashPassphrase(await askQuietly('Passphrase: '))); break;
  case 'laptops': withDatabase((db) => {
    for (const row of all<Record<string, string | number | null>>(db, 'SELECT * FROM laptops ORDER BY child_id, paired_at')) {
      console.log([row['id'], row['child_id'], row['name'], row['version'], 'heard ' + when(row['last_heard_at']), row['removed_at'] === null ? '' : 'REMOVED'].join('  '));
    }
  }); break;
  case 'remove-laptop': withDatabase((db) => {
    if (run(db, 'UPDATE laptops SET token_hash = NULL, removed_at = ? WHERE id = ? AND removed_at IS NULL', Date.now(), argument ?? '') === 0) {
      throw new Error('No such laptop, or it is already removed');
    }
    console.log('Removed. It can only come back with a new pairing code.');
  }); break;
  case 'record': withDatabase((db) => {
    const days = Number(argument ?? recordDays);
    if (!(days > 0)) throw new Error('days must be a number');
    for (const row of all<Record<string, string | number | null>>(db, 'SELECT * FROM record WHERE at > ? ORDER BY seq', Date.now() - days * 86_400_000)) {
      console.log([when(row['at']), row['who_kind'], row['who'], row['did'], row['child_id'] ?? '', row['detail'] ?? ''].join('  '));
    }
  }); break;
  default: console.error(usage); process.exitCode = 2;
}

function when(at: string | number | null | undefined): string { return typeof at === 'number' ? new Date(at).toISOString() : 'never'; }
function withDatabase(work: (db: Db) => void): void {
  const path = join(need(process.env, 'LEFTAJAR_DATA_DIR'), databaseFile);
  if (!existsSync(path)) throw new Error('There is no database there yet');
  const db = openDatabase(path);
  try { work(db); } finally { db.close(); }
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
