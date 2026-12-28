// node app/main.ts <data> <family.json>       PORT, HOST and BACKUPS from the environment
// First: node store/main.ts init <data>, then "secret" for each parent and laptop. See README.md.
import { readFileSync } from 'node:fs';
import { openPictureReader } from '../find/ocr.ts';
import { Family } from './family.ts';
import { openHome } from './server.ts';

/** No message text unless it is ours: an error from a parser can quote the page it choked on. */
function logFault(error: unknown): void {
  const known = error instanceof Error ? error : new Error('unknown');
  const frames = (known.stack ?? '').split('\n').filter((line) => /^\s+at /.test(line)).slice(0, 6).join('\n');
  console.error(`${new Date().toISOString()} fault: ${known.name} ${(known as NodeJS.ErrnoException).code ?? ''}\n${frames}`);
}

const [dataDir, familyFile] = process.argv.slice(2);
if (!dataDir || !familyFile) throw new Error('Usage: main.ts <data> <family.json>');
const backups = process.env['BACKUPS'];
console.warn('Play minutes are not joined, so no page offers to move them.');
console.warn('Nobody is told when a child asks for help: no notifier exists. Parents must open the page.');
console.warn('Sign-in is a long secret, not a passkey, and this speaks plain HTTP. Not for a real child yet.');
if (!backups) console.warn('NO BACKUPS: kept pictures would be lost with this disk. Set BACKUPS to a folder on another one.');

const family = Family.parse(JSON.parse(readFileSync(familyFile, 'utf8')));
const home = await openHome({ dataDir, family, reader: family.readPictures ? await openPictureReader() : null, onFault: logFault });
const hourly = async (): Promise<void> => {
  await home.store.tidy();
  // A backup that fails must not stop a child's pictures or a call for help.
  if (backups) await home.store.nightlyBackup(backups).catch((error: unknown) => { console.error('BACKUP FAILED. Kept pictures are only on this disk.'); logFault(error); });
};
await hourly();
const timer = setInterval(() => { hourly().catch(logFault); }, 3_600_000);
if (family.readPictures) home.keepReading();

const host = process.env['HOST'] ?? '127.0.0.1', port = Number(process.env['PORT'] ?? 8787);
home.http.listen(port, host, () => console.log(`Listening on http://${host}:${port}. Pictures are locked until a parent types the passphrase.`));

let stopping = false;
for (const signal of ['SIGTERM', 'SIGINT'] as const) process.on(signal, () => {
  if (stopping) return;
  stopping = true;
  clearInterval(timer);
  home.close().catch((error: unknown) => { logFault(error); process.exitCode = 1; });
});
