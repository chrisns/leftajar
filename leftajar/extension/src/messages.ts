/** From our own setup page to the worker, which alone may change what is saved. */
export type JoinMessage = { kind: 'join'; address: string | null; code: string; laptopName: string };
export type TellMessage = { kind: 'tell' };
/** home: a grown-up can see it now. waiting: it is saved here, and goes when home answers. */
export type TellReply = { ok: true; reached: 'home' | 'waiting' } | { ok: false };
export type JoinReply = { ok: true } | { ok: false; message: string };
