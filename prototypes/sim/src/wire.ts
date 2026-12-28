import type { FetchHandler } from '@prototype/contract';
import type { World } from './world.ts';

/** The network failed. The only error a laptop is allowed to shrug off. */
export class Unreachable extends Error {}
/** replies-lost: the server hears the laptop, but the laptop never hears back. The nastiest case for resends. */
export type Link = 'up' | 'down' | 'replies-lost';
export type Sent = { at: number; from: string; route: string; body: string };

/** Everything that reached the server, as text, so privacy is judged on what really left the laptop. */
export class Wire {
  serverUp = true;
  readonly sent: Sent[] = [];
  readonly #world: World;
  readonly #server: FetchHandler;
  constructor(world: World, server: FetchHandler) { this.#world = world; this.#server = server; }

  connect(from: string, link: () => Link): FetchHandler {
    return async (request) => {
      if (!this.serverUp || link() === 'down') throw new Unreachable('No route to the server');
      this.sent.push({ at: this.#world.now, from, route: new URL(request.url).pathname.slice(5), body: await request.clone().text() });
      const response = await this.#server(request);
      if (link() === 'replies-lost') throw new Unreachable('The reply was lost');
      return response;
    };
  }
}
