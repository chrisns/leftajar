import { spawn } from 'node:child_process';
import { once } from 'node:events';
import { mkdtempSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { expect, test } from 'vitest';

// AppArmor on a home server let nothing in the container send a signal, so Home Assistant could neither stop nor reload it.
test('a server stops tidily when its pipe closes, on a machine that allows no signals', async () => {
  const script = join(mkdtempSync(join(tmpdir(), 'leftajar-run-')), 'server.mjs');
  writeFileSync(script, `
    process.kill = () => { throw Object.assign(new Error('kill EACCES'), { code: 'EACCES' }); };
    const busy = setInterval(() => {}, 1000);
    process.on('SIGTERM', () => { clearInterval(busy); console.log('finished what was under way'); });
    console.log('up');`);
  const server = spawn(process.execPath, [join(import.meta.dirname, '../leftajar/run.mjs'), script], { stdio: ['pipe', 'pipe', 'inherit'] });
  let said = '';
  server.stdout.on('data', (part: Buffer) => { said += part.toString(); });
  await once(server.stdout, 'data');
  server.stdin.end();
  const [code] = await once(server, 'close');
  expect([code, said.trim().split('\n')]).toEqual([0, ['up', 'finished what was under way']]);
});
