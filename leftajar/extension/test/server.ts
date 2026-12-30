import { added, ApiError, createFetchHandler, localDate, mayPicture, type AddedHandlers, type CallRules, type CallSeen, type DayView, type Gap, type Handlers, type Input, type MinuteUpload, type PageWords } from '@leftajar/contract';

/** What 0.2 added is tested against the real server, in enforce/. This one answers it as a 0.1 server does. */
const unknown = Object.fromEntries(Object.keys(added).map((name) => [name, async () => { throw new ApiError('not-found', 'No such call'); }])) as unknown as AddedHandlers;
const nobody = async (): Promise<never> => { throw new Error('A laptop never calls this'); };

/** Just enough of a server, over the real contract. In process for the fake Chrome, on a local port for the real one. */
export class TestServer {
  newestVersion: string | null = null;
  keptDays = 7;
  timeZone = 'Europe/London';
  codes = new Map([['ABCD2345', 'juniper'], ['WXYZ6789', 'rowan']]);
  /** Each place: a laptop belonging to one child. */
  places: { installId: string; childId: string; deviceId: string; token: string }[] = [];
  pairs: Input<'pair'>[] = [];
  heartbeats: Input<'heartbeat'>[] = [];
  minutes: (MinuteUpload & { deviceId: string; arrived: number })[] = [];
  gaps = new Map<string, Gap & { deviceId: string }>();
  /** Has it the call for them? */
  takesWords = true;
  /** What a parent has set. undefined: a server from before there was a choice. */
  copyMessages: boolean | undefined = undefined;
  words: PageWords[] = [];
  batches: number[] = [];
  refuseWords: (pages: PageWords[]) => ApiError | null = () => null;
  calls = new Map<string, CallSeen & { deviceId: string }>();
  tells = new Map<string, { at: string; deviceId: string }>();
  /** undefined: a server from before calls were told of. */
  callRules: CallRules | null | undefined = null;
  problems: unknown[] = [];
  /** Every body that left the laptop, as text. */
  sent: string[] = [];
  refuse: (minute: MinuteUpload) => ApiError | null = () => null;
  readonly now: () => number;
  constructor(now: () => number) { this.now = now; }

  #knowsCalls(): void { if (this.callRules === undefined) throw new ApiError('not-found', 'No such call'); }
  readonly fetch = async (request: Request): Promise<Response> => {
    if (request.method === 'POST') this.sent.push(await request.clone().text());
    return this.#handle(request);
  };
  readonly #handle = createFetchHandler({
    identify: async (request) => {
      const place = this.places.find((p) => 'Bearer ' + p.token === request.headers.get('authorization'));
      return place ? { kind: 'laptop', deviceId: place.deviceId, childId: place.childId } : null;
    },
    onInternalError: (error) => { this.problems.push(error); },
    picture: async (id, size) => {
      const found = this.minutes.flatMap((m) => m.windows).flatMap((w) => (w.pictured && w.picture.id === id ? [w.picture] : []))[0];
      const text = found?.[size];
      if (!text) throw new ApiError('not-found', 'No such picture');
      return new Uint8Array(Buffer.from(text, 'base64'));
    },
    handlers: {
      pair: async (input) => {
        this.pairs.push(input);
        const childId = this.codes.get(input.code);
        if (!childId) throw new ApiError('not-found', 'No such code');
        this.codes.delete(input.code);
        let place = this.places.find((p) => p.installId === input.installId && p.childId === childId);
        if (!place) { place = { installId: input.installId, childId, deviceId: 'laptop-' + (this.places.length + 1), token: '' }; this.places.push(place); }
        place.token = crypto.randomUUID() + crypto.randomUUID();
        return { deviceId: place.deviceId, token: place.token, childName: childId === 'juniper' ? 'Juniper' : 'Rowan', childId, keptDays: this.keptDays, serverTime: new Date(this.now()).toISOString(), timeZone: this.timeZone };
      },
      heartbeat: async (input) => {
        this.heartbeats.push(input);
        return { serverTime: new Date(this.now()).toISOString(), newestVersion: this.newestVersion, keptDays: this.keptDays, timeZone: this.timeZone, ...(this.callRules !== undefined && { callRules: this.callRules }), ...(this.copyMessages !== undefined && { copyMessages: this.copyMessages }) };
      },
      sendCalls: async ({ calls }, { caller }) => { this.#knowsCalls(); for (const c of calls) this.calls.set(c.id, { ...c, deviceId: caller.deviceId }); return {}; },
      tell: async ({ id, at }, { caller }) => { this.#knowsCalls(); this.tells.set(id, { at, deviceId: caller.deviceId }); return {}; },
      saveCallRules: nobody, sawCalls: nobody,
      sendMinute: async (input, { caller }) => {
        const refused = this.refuse(input);
        if (refused) throw refused;
        // The real server's rule.
        if (Date.parse(input.at) > this.now() + 10 * 60_000) throw new ApiError('conflict', 'That minute has not happened yet');
        for (const w of input.windows) if (w.pictured && !mayPicture(w.page.url, [])) this.problems.push('A page that must never be pictured arrived');
        if (!this.minutes.some((m) => m.id === input.id)) this.minutes.push({ ...input, deviceId: caller.deviceId, arrived: Date.now() });
        return {};
      },
      sendGaps: async ({ gaps }, { caller }) => { for (const g of gaps) this.gaps.set(g.id, { ...g, deviceId: caller.deviceId }); return {}; },
      myDay: async (_input, { caller }): Promise<DayView> => {
        const today = localDate(new Date(this.now()).toISOString(), this.timeZone);
        const mine = <T extends { deviceId: string }>(all: Iterable<T>): T[] => [...all].filter((x) => x.deviceId === caller.deviceId);
        return {
          childName: 'Juniper', localDate: today, today, days: [today], timeZone: this.timeZone, keptDays: this.keptDays,
          laptops: [{
            deviceId: caller.deviceId, name: 'Blue laptop', gaps: mine(this.gaps.values()),
            minutes: mine(this.minutes).toSorted((a, b) => Date.parse(a.at) - Date.parse(b.at)).map((m) => ({
              ...m, windows: m.windows.map((w) => (w.pictured ? { ...w, picture: { id: w.picture.id, takenAt: w.picture.takenAt, hasSmall: w.picture.small !== null } } : w)),
            })),
          }],
        };
      },
      signIn: nobody, overview: nobody, makePairingCode: nobody, removeLaptop: nobody, day: nobody, signOut: nobody, keepPicture: nobody, keepLonger: nobody, letGo: nobody, lockPictures: nobody, lockOthers: nobody, pictureAgain: nobody, ...unknown,
      sendPageWords: async ({ pages }) => {
        if (!this.takesWords) throw new ApiError('not-found', 'No such call');
        this.batches.push(pages.length);
        const refused = this.refuseWords(pages);
        if (refused) throw refused;
        for (const p of pages) if (!this.minutes.some((m) => m.windows.some((w) => w.pictured && w.picture.id === p.pictureId))) this.problems.push('Words came before their picture');
        this.words.push(...pages);
        return {};
      },
    } satisfies Handlers,
  });
}
