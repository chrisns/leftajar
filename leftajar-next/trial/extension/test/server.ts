import { added, ApiError, createFetchHandler, mayPicture, type AddedHandlers, type DayView, type Gap, type Handlers, type Input, type MinuteUpload, type PageWords } from '@leftajar/contract';

/** What 0.2 added is tested against the real server, in enforce/. This one answers it as a 0.1 server does. */
const unknown = Object.fromEntries(Object.keys(added).map((name) => [name, async () => { throw new ApiError('not-found', 'No such call'); }])) as unknown as AddedHandlers;
const nobody = async (): Promise<never> => { throw new Error('A laptop never calls this'); };

/** Just enough of a server, over the real contract. In process for the fake Chrome, on a local port for the real one. */
export class TestServer {
  newestVersion: string | null = null;
  keptDays = 7;
  codes = new Map([['ABCD2345', 'juniper'], ['WXYZ6789', 'rowan']]);
  /** Each place: a laptop belonging to one child. */
  places: { installId: string; childId: string; deviceId: string; token: string }[] = [];
  pairs: Input<'pair'>[] = [];
  heartbeats: Input<'heartbeat'>[] = [];
  minutes: (MinuteUpload & { deviceId: string; arrived: number })[] = [];
  gaps = new Map<string, Gap & { deviceId: string }>();
  /** false is a 0.1 server. */
  takesWords = false;
  words: PageWords[] = [];
  batches: number[] = [];
  refuseWords: (pages: PageWords[]) => ApiError | null = () => null;
  problems: unknown[] = [];
  /** Every body that left the laptop, as text. */
  sent: string[] = [];
  refuse: (minute: MinuteUpload) => ApiError | null = () => null;
  readonly now: () => number;
  constructor(now: () => number) { this.now = now; }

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
        return { deviceId: place.deviceId, token: place.token, childName: childId === 'juniper' ? 'Juniper' : 'Rowan', keptDays: this.keptDays };
      },
      heartbeat: async (input) => {
        this.heartbeats.push(input);
        return { serverTime: new Date(this.now()).toISOString(), newestVersion: this.newestVersion, keptDays: this.keptDays };
      },
      sendMinute: async (input, { caller }) => {
        const refused = this.refuse(input);
        if (refused) throw refused;
        for (const w of input.windows) if (w.pictured && !mayPicture(w.page.url, [])) this.problems.push('A page that must never be pictured arrived');
        if (!this.minutes.some((m) => m.id === input.id)) this.minutes.push({ ...input, deviceId: caller.deviceId, arrived: Date.now() });
        return {};
      },
      sendGaps: async ({ gaps }, { caller }) => { for (const g of gaps) this.gaps.set(g.id, { ...g, deviceId: caller.deviceId }); return {}; },
      myDay: async (_input, { caller }): Promise<DayView> => {
        const today = new Date(this.now()).toISOString().slice(0, 10);
        const mine = <T extends { deviceId: string }>(all: Iterable<T>): T[] => [...all].filter((x) => x.deviceId === caller.deviceId);
        return {
          childName: 'Juniper', localDate: today, today, days: [today], timeZone: 'Europe/London', keptDays: this.keptDays,
          laptops: [{
            deviceId: caller.deviceId, name: 'Blue laptop', gaps: mine(this.gaps.values()),
            minutes: mine(this.minutes).toSorted((a, b) => Date.parse(a.at) - Date.parse(b.at)).map((m) => ({
              ...m, windows: m.windows.map((w) => (w.pictured ? { ...w, picture: { id: w.picture.id, takenAt: w.picture.takenAt, hasSmall: w.picture.small !== null } } : w)),
            })),
          }],
        };
      },
      signIn: nobody, overview: nobody, makePairingCode: nobody, day: nobody, signOut: nobody, ...unknown,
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
