// Node only. Reads the words in a picture with the tesseract program, on an ordinary processor. Nothing is written to disk.
// What it finds is everything on the screen: seal it, and delete it with its picture.
import { spawn } from 'node:child_process';
import { constants, setPriority } from 'node:os';
import type { PictureWords } from '@leftajar-next/contract';
import { namesHelp } from './text.ts';

type Line = Extract<PictureWords, { state: 'read' }>['lines'][number];

export type PictureReader = { version: string; read(picture: Uint8Array): Promise<PictureWords> };

type Ran = { code: number | null; out: string };
function run(program: string, args: string[], input: Uint8Array | null, timeout: number): Promise<Ran> {
  return new Promise((resolve, reject) => {
    // One thread: a family's server may have other jobs to do.
    const child = spawn(program, args, { env: { ...process.env, OMP_THREAD_LIMIT: '1' }, timeout, stdio: ['pipe', 'pipe', 'ignore'] });
    // It must never slow down a laptop that is sending, or anything else on the server.
    try { if (child.pid) setPriority(child.pid, constants.priority.PRIORITY_LOW); } catch { /* already finished */ }
    let out = '';
    child.stdout.setEncoding('utf8').on('data', (text: string) => { out += text; });
    child.on('error', reject);
    child.on('close', (code) => { resolve({ code, out }); });
    child.stdin.on('error', () => { /* it stopped reading early; the exit code says so */ });
    child.stdin.end(input ?? undefined);
  });
}

/** Throws if the program or its English data is missing, so a server cannot quietly run without reading. */
export async function openPictureReader({ program = 'tesseract', timeoutMs = 30_000 } = {}): Promise<PictureReader> {
  let found: Ran;
  try { found = await run(program, ['--list-langs'], null, timeoutMs); } catch (error) {
    throw new Error('Cannot read pictures: the program "' + program + '" is not installed or will not start', { cause: error });
  }
  if (found.code !== 0 || !/^eng$/m.test(found.out)) throw new Error('Cannot read pictures: "' + program + '" has no English data');
  const version = (await run(program, ['--version'], null, timeoutMs)).out.split('\n')[0]!.trim();
  return {
    version,
    async read(picture) {
      // psm 11, "sparse text", keeps a side panel apart from the page beside it.
      const { code, out } = await run(program, ['stdin', 'stdout', '-l', 'eng', '--psm', '11', 'tsv'], picture, timeoutMs);
      return code === 0 && out.startsWith('level\t') ? { state: 'read', lines: linesFromTsv(out) } : { state: 'could-not-read' };
    },
  };
}

/** One at a time, in the order given. A picture that fails is marked, not skipped in silence. */
export async function readPictures(
  reader: PictureReader, pictureIds: readonly string[], load: (pictureId: string) => Promise<Uint8Array>,
  done: (pictureId: string, words: PictureWords) => Promise<void>,
): Promise<void> {
  for (const id of pictureIds) await done(id, await reader.read(await load(id)));
}

export function linesFromTsv(tsv: string): Line[] {
  const groups = new Map<string, { text: string; sure: number; x: number; y: number; right: number; bottom: number }[]>();
  for (const row of tsv.split('\n').slice(1)) {
    const cells = row.split('\t');
    if (cells[0] !== '5' || cells.length < 12) continue;
    // A lone upright bar is nearly always the word "I".
    const text = cells.slice(11).join(' ').trim().replace(/^\|$/, 'I');
    if (text === '') continue;
    const [x, y, width, height] = cells.slice(6, 10).map(Number) as [number, number, number, number];
    const key = cells.slice(1, 5).join('.');
    groups.set(key, [...(groups.get(key) ?? []), { text, sure: Number(cells[10]), x, y, right: x + width, bottom: y + height }]);
  }
  const lines: Line[] = [];
  for (const words of groups.values()) {
    // Drawings come out as short scraps the program is unsure of. A line goes only if it has no real word in it.
    if (!words.some((w) => w.sure >= 50 && /[\p{L}\p{N}]{2}|^[IiUu]$/u.test(w.text))) continue;
    const text = words.map((w) => w.text).join(' ');
    if (namesHelp(text)) continue; // never kept, so it cannot be found later
    const x = Math.min(...words.map((w) => w.x)); const y = Math.min(...words.map((w) => w.y));
    lines.push({
      text, x, y,
      width: Math.max(...words.map((w) => w.right)) - x, height: Math.max(...words.map((w) => w.bottom)) - y,
    });
  }
  return lines.sort((a, b) => a.y - b.y || a.x - b.x);
}
