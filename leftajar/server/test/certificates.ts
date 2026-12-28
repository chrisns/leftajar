import { execFileSync } from 'node:child_process';
import { mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';

const day = 86_400_000;
/** YYYYMMDDHHMMSSZ, as "openssl ca" wants it. */
const stamp = (ms: number): string => new Date(ms).toISOString().replace(/[-:T]|\.\d+/g, '');

export type Certificate = { key: string; cert: string };
/**
 * A made-up certificate authority and certificates for localhost under it, made on the spot, so none is ever in the
 * repository and none goes stale. "daysLeft" below nought has run out. Nothing outside the test trusts them.
 */
export function makeCertificates<T extends Record<string, number>>(daysLeft: T): { ca: string; caFile: string; named: Record<keyof T, Certificate>; remove: () => void } {
  const directory = mkdtempSync(join(tmpdir(), 'leftajar-certificates-'));
  const at = (name: string): string => join(directory, name);
  const openssl = (...args: string[]): void => { execFileSync('openssl', args, { cwd: directory, stdio: 'ignore' }); };
  openssl('req', '-x509', '-newkey', 'rsa:2048', '-nodes', '-keyout', 'ca.key', '-out', 'ca.pem', '-days', '30', '-subj', '/CN=Made-up authority',
    '-addext', 'basicConstraints=critical,CA:TRUE', '-addext', 'keyUsage=critical,keyCertSign');
  writeFileSync(at('ca.cnf'), [
    '[ca]', 'default_ca = test', '[test]', 'database = index.txt', 'new_certs_dir = .', 'serial = serial', 'default_md = sha256',
    'policy = any', 'x509_extensions = leaf', 'unique_subject = no', '[any]', 'commonName = supplied',
    '[leaf]', 'subjectAltName = DNS:localhost', 'basicConstraints = CA:FALSE', 'extendedKeyUsage = serverAuth', '',
  ].join('\n'));
  writeFileSync(at('index.txt'), '');
  writeFileSync(at('serial'), '01\n');
  const named = Object.fromEntries(Object.entries(daysLeft).map(([name, left]) => {
    openssl('req', '-newkey', 'rsa:2048', '-nodes', '-keyout', name + '.key', '-out', name + '.csr', '-subj', '/CN=localhost');
    // A certificate lasts 90 days, so its start is that long before its end.
    const end = Date.now() + left * day;
    openssl('ca', '-batch', '-notext', '-config', 'ca.cnf', '-cert', 'ca.pem', '-keyfile', 'ca.key', '-in', name + '.csr', '-out', name + '.pem',
      '-startdate', stamp(end - 90 * day), '-enddate', stamp(end));
    return [name, { key: readFileSync(at(name + '.key'), 'utf8'), cert: readFileSync(at(name + '.pem'), 'utf8') }];
  })) as Record<keyof T, Certificate>;
  return { ca: readFileSync(at('ca.pem'), 'utf8'), caFile: at('ca.pem'), named, remove: () => { rmSync(directory, { recursive: true, force: true }); } };
}
