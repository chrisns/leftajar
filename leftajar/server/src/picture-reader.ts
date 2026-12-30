import { request } from 'node:http';
import type { PictureWords } from '@leftajar/contract';
import { tooBigToRead } from '@leftajar/find/ocr';
import type { Reader } from './control/reading.ts';

const pause = (ms: number): Promise<void> => new Promise((resolve) => { setTimeout(resolve, ms); });
/** It is started after us, and again a second after it stops. */
const [tries, betweenMs] = [30, 2000];

/**
 * Asks reader-main.ts, over a socket in a folder that only we and it can open. It holds no key and keeps nothing, and we seal what comes back.
 * A picture that cannot be read is marked, and so is one that has stopped the program twice, or it would be tried for ever.
 * Anything else throws, and the picture waits.
 */
export function openReader(socket: string, onProblem: (message: string) => void, { slowMs = 120_000 } = {}): Reader {
  let stoppedIt: Uint8Array | null = null;
  let slow = false;
  const ask = (method: 'GET' | 'POST', body: Uint8Array | null): Promise<unknown> => new Promise((resolve, reject) => {
    const asking = request({ socketPath: socket, path: '/', method, agent: false, timeout: slowMs, ...(body && { headers: { 'content-length': body.byteLength } }) }, (reply) => {
      const parts: Buffer[] = [];
      reply.on('data', (part: Buffer) => { parts.push(part); });
      reply.on('error', reject);
      reply.on('end', () => { try { resolve(JSON.parse(Buffer.concat(parts).toString())); } catch { reject(new Error('the reader did not answer in full')); } });
    });
    asking.on('timeout', () => { asking.destroy(new DOMException('The reader took too long', 'TimeoutError')); });
    asking.on('error', reject);
    asking.end(body);
  });
  /** Until it answers. One that is still busy with a slow picture answers when that is done. */
  async function ready(): Promise<void> {
    for (let left = tries; ; left -= 1) {
      try { await ask('GET', null); return; } catch (error) {
        if (left <= 1 || !notThere(error)) throw error;
        await pause(betweenMs);
      }
    }
  }
  return {
    async read(picture) {
      if (tooBigToRead(picture)) return { state: 'could-not-read' };
      await ready();
      if (slow) { slow = false; onProblem('The reader of pictures answers again'); }
      try {
        const words = await ask('POST', picture) as PictureWords;
        stoppedIt = null;
        return words;
      } catch (error) {
        if (error instanceof DOMException && error.name === 'TimeoutError') {
          slow = true;
          onProblem('A picture took too long to read, so it is marked as not read');
          return { state: 'could-not-read' };
        }
        if (stoppedIt && Buffer.compare(stoppedIt, picture) === 0) { stoppedIt = null; return { state: 'could-not-read' }; }
        stoppedIt = picture;
        throw error;
      }
    },
  };
}
const notThere = (error: unknown): boolean => ['ENOENT', 'ECONNREFUSED', 'ECONNRESET'].includes((error as NodeJS.ErrnoException).code ?? '');
