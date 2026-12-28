// node store/main.ts init    <data>                      makes the key and prints the passphrase, once
// node store/main.ts secret  <data> parent <name>        prints a new sign-in secret (also: laptop <id>). Stop the server first
// node store/main.ts serve   <data> <household.json> [--pictures-only]     PORT, HOST and BACKUPS from the environment
// node store/main.ts restore <backup> <data>             asks for the passphrase on standard input
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { createInterface } from 'node:readline/promises';
import { DATABASE, restore } from './backup.ts';
import { openDatabase } from './db.ts';
import { Household } from './household.ts';
import { issueSecret } from './people.ts';
import { openStore } from './server.ts';
import { createKeys } from './vault.ts';
import { picturesOnly } from './without-find.ts';

/** No message text unless it is ours: an error from a parser can quote the page it choked on. */
function logFault(error: unknown): void {
  const known = error instanceof Error ? error : new Error('unknown');
  const frames = (known.stack ?? '').split('\n').filter((line) => /^\s+at /.test(line)).slice(0, 6).join('\n');
  console.error(`${new Date().toISOString()} fault: ${known.name} ${(known as NodeJS.ErrnoException).code ?? ''}\n${frames}`);
}

const usage = 'Usage: main.ts init <data> | secret <data> parent|laptop <who> | serve <data> <household.json> [--pictures-only] | restore <backup> <data>';
const [command, first, second, third] = process.argv.slice(2);
if (!command || !first) throw new Error(usage);

if (command === 'init') {
  console.log('Passphrase for the pictures. Put it in both parents\' password managers. It is never shown again, and without it every picture is lost:');
  console.log(await createKeys(first));
} else if (command === 'secret' && (second === 'parent' || second === 'laptop') && third) {
  const db = openDatabase(join(first, DATABASE));
  console.log(`Secret for ${second} ${third}. It replaces any older one and is not shown again:`);
  console.log(issueSecret(db, second, third));
  db.close();
} else if (command === 'restore' && second) {
  const terminal = createInterface({ input: process.stdin, output: process.stderr });
  const passphrase = await terminal.question('Passphrase: ');
  terminal.close();
  const { locks } = await restore(first, second, passphrase.trim());
  console.log('Restored. Kept pictures only: ordinary ones are never backed up.');
  if (locks === null) console.warn('No list of locks was found beside that backup. If any picture was locked away after it was made, IT CAN BE OPENED AGAIN. Lock it again before anybody looks.');
} else if (command === 'serve' && second) {
  await serve(first, second, process.argv.includes('--pictures-only'));
} else {
  throw new Error(usage);
}

async function serve(dataDir: string, householdFile: string, withoutFind: boolean): Promise<void> {
  const backups = process.env['BACKUPS'];
  console.warn(withoutFind ? 'PICTURES ONLY: no messages, highlights or suggestions. Every page with text is shown as not read.'
    : 'The find part is not connected, so opening a day will fail. Use --pictures-only to show pictures without it.');
  console.warn('The clock is not connected, so correcting minutes will fail.');
  console.warn('Nobody is told when a child asks for help: no notifier exists. Parents must look at the status call.');
  console.warn('Sign-in is a long secret, not a passkey, and this speaks plain HTTP. Not for a real child yet.');
  if (!backups) console.warn('NO BACKUPS: kept pictures would be lost with this disk. Set BACKUPS to a folder on another one.');

  const store = await openStore({
    dataDir, household: Household.parse(JSON.parse(readFileSync(householdFile, 'utf8'))),
    finder: withoutFind ? picturesOnly : null, ledger: null, onFault: logFault,
  });
  const hourly = async (): Promise<void> => {
    await store.tidy();
    // A backup that fails must not stop a child's pictures or a call for help.
    if (backups) await store.nightlyBackup(backups).catch((error: unknown) => { console.error('BACKUP FAILED. Kept pictures are only on this disk.'); logFault(error); });
  };
  await hourly();
  const timer = setInterval(() => { hourly().catch(logFault); }, 3_600_000);

  // This speaks plain HTTP. Something in front of it must provide HTTPS before a laptop outside the house uses it.
  const host = process.env['HOST'] ?? '127.0.0.1';
  const port = Number(process.env['PORT'] ?? 8787);
  store.http.listen(port, host, () => console.log(`Listening on http://${host}:${port}. Pictures are locked until a parent types the passphrase.`));

  let stopping = false;
  for (const signal of ['SIGTERM', 'SIGINT'] as const) {
    process.on(signal, () => {
      if (stopping) return;
      stopping = true;
      clearInterval(timer);
      store.http.close();
      store.http.closeIdleConnections();
      store.close().catch((error: unknown) => { logFault(error); process.exitCode = 1; }).finally(() => store.http.closeAllConnections());
    });
  }
}
