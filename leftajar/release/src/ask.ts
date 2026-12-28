import { createInterface } from 'node:readline';
import { Writable } from 'node:stream';

export type Ask = (question: string) => Promise<string>;

/** Only from a person at a keyboard: other programs can read an argument or the environment, and could answer through a pipe. */
export function needsAPerson(): void {
  if (process.stdin.isTTY !== true) throw new Error('This has to be run by a person, in a terminal window: it asks for the passphrase of the signing key');
}

/** Nothing typed is shown. */
export const askQuietly: Ask = (question) => askWith(question, new Writable({ write: (_chunk, _encoding, done) => { done(); } }));
export const ask: Ask = (question) => askWith(question, process.stderr);

function askWith(question: string, output: NodeJS.WritableStream): Promise<string> {
  needsAPerson();
  const lines = createInterface({ input: process.stdin, output, terminal: true });
  process.stderr.write(question);
  return new Promise((resolve, reject) => {
    let answered = false;
    lines.once('line', (line) => { answered = true; lines.close(); if (output !== process.stderr) process.stderr.write('\n'); resolve(line); });
    lines.once('close', () => { if (!answered) reject(new Error('Nothing was typed')); }); // Ctrl+C too
  });
}
