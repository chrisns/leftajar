import { createHmac } from 'node:crypto';
import type { Allow, GuardSees, PictureAsk, Socket } from '../../src/enforce/guard.ts';

export const code = 'ABCDEFGHJKLMNPQR';
/** The guard app's end of the line, written from guard-app/README.md and not from guard.ts, and with a screen: what it covers by what it was told. */
export class FakeGuard {
  key = code;
  /** false: the app is not running. */
  running = true;
  state: GuardSees = { kind: 'state', version: '1', sees: true, covers: true, open: [], sounding: null, apps: [] };
  told: Allow[] = [];
  /** What its picture is. null: it cannot take one just now. */
  jpeg: string | null = Buffer.from('a picture').toString('base64');
  /** What came over the line in the order it came. */
  raw: string[] = [];
  said: { id: string; text: string }[] = [];
  lines = 0;
  #now: () => number;
  #send: ((text: string) => void) | null = null;
  #heardAt = 0;
  #gone: (() => void) | null = null;
  constructor(now: () => number) { this.#now = now; }

  readonly open = (): Socket => {
    const nonce = 'ab'.repeat(16);
    let [into, out] = [0, 0];
    let session: string | null = null;
    const mac = (key: string, text: string): string => createHmac('sha256', key).update(text).digest('hex');
    this.lines += 1;
    const socket: Socket = {
      onmessage: null, onclose: null, onerror: null,
      close: () => { this.#send = null; },
      send: (text) => {
        const words = String(text);
        if (!session) {
          session = mac(this.key, `leftajar-guard-1 ${nonce} ${(JSON.parse(words) as { extension: string }).extension}`);
          this.#send = (body) => { socket.onmessage?.call(socket as WebSocket, { data: mac(session!, `guard ${out++} ${body}`) + body } as MessageEvent); };
          this.#send('{"kind":"hello"}');
          return;
        }
        const body = words.slice(64);
        if (words.slice(0, 64) !== mac(session, `extension ${into++} ${body}`)) throw new Error('Not the extension');
        if (into === 1) this.#send?.(JSON.stringify(this.state));
        this.raw.push(words);
        const allow = JSON.parse(body) as Allow | PictureAsk;
        if (allow.kind === 'picture') { this.#send?.(JSON.stringify({ kind: 'picture', id: allow.id, app: allow.app, jpeg: this.jpeg, at: [0, 0, 1000, 1000] })); return; }
        this.told.push(allow);
        for (const s of allow.say) if (!this.said.some((x) => x.id === s.id)) this.said.push(s);
        this.#heardAt = this.#now();
      },
    };
    this.#gone = () => { this.#send = null; socket.onclose?.call(socket as WebSocket, {} as CloseEvent); };
    queueMicrotask(() => { if (this.running) socket.onmessage?.call(socket as WebSocket, { data: JSON.stringify({ guard: nonce }) } as MessageEvent); else this.#gone!(); });
    return socket;
  };
  /** Something changed in Android. */
  show(change: Partial<GuardSees>): void { this.state = { ...this.state, ...change }; this.#send?.(JSON.stringify(this.state)); }
  ask(what: 'time' | 'site', app: string): void { this.#send?.(JSON.stringify({ kind: 'ask', for: what, app })); }
  stop(): void { this.running = false; this.#gone?.(); }
  /** The title over an app now, or null if it is open. */
  cover(app: string): string | null {
    const last = this.told.at(-1);
    const passed = this.#now() - this.#heardAt;
    const one = last?.apps[app];
    if (one && (passed < one.ms || passed < (one.stay ?? 0))) return null;
    return one?.cover === undefined ? 'Not heard' : last!.covers[one.cover]!.title;
  }
}
