/** Kept vague on purpose: it may show on a locked phone, or pass through someone else's servers. */
export type Notice =
  | { kind: 'request'; childName: string; wants: 'time' | 'site' }
  | { kind: 'laptop-enrolled'; childName: string; deviceName: string }
  | { kind: 'enrolment-guessing' };

/** Throw if it was not delivered. The server logs that and carries on. */
export interface Notifier { send(notice: Notice): Promise<void> }

export function wording(notice: Notice): string {
  switch (notice.kind) {
    case 'request': return `${notice.childName} is asking for ${notice.wants === 'time' ? 'more time' : 'a site'}`;
    case 'laptop-enrolled': return `${notice.deviceName} was added for ${notice.childName}`;
    case 'enrolment-guessing': return 'Someone is trying wrong enrolment codes';
  }
}

/** A REST call to a home automation system, if a household has one. Written from its documentation; never run against a real one, and main.ts does not use it. */
export function homeAutomationNotifier(options: {
  origin: string; token: string;
  /** The name of the notify service to call. */
  service: string;
  fetch: (url: string, init: RequestInit) => Promise<Response>;
}): Notifier {
  if (!/^[a-z0-9_]+$/.test(options.service)) throw new Error('Not a notify service name');
  return {
    async send(notice) {
      const response = await options.fetch(`${options.origin}/api/services/notify/${options.service}`, {
        method: 'POST',
        headers: { authorization: 'Bearer ' + options.token, 'content-type': 'application/json' },
        body: JSON.stringify({ title: 'Leftajar', message: wording(notice) }),
        signal: AbortSignal.timeout(10_000),
      });
      if (!response.ok) throw new Error('The home automation system answered ' + response.status);
    },
  };
}

export function webPushNotifier(): Notifier {
  throw new Error('Web push is not built: it needs VAPID keys, saved subscriptions and message encryption');
}
