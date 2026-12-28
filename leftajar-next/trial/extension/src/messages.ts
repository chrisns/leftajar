/** From our own setup page to the worker, which alone may change what is saved. */
export type JoinMessage = { kind: 'join'; address: string | null; code: string; laptopName: string };
export type JoinReply = { ok: true } | { ok: false; message: string };
