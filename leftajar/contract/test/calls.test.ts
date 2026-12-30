import { expect, test } from 'vitest';
import { callKinds, callService, callSites, CallRules, isForHelp, isCallSite, isStreamedGame, mayCall, mayPicture, sayCallRules } from '../src/index.ts';

const london = 'Europe/London';
const ms = (at: string): number => Date.parse(at);

test('no call site is ever pictured, and none is a help site', () => {
  for (const site of callSites) for (const host of [site, 'x.' + site]) {
    expect(mayPicture(`https://${host}/anything`, []), host).toBe(false);
    expect(isForHelp(`https://${host}/`), host).toBe(false);
  }
  expect(isCallSite('https://zoom.us.example/')).toBe(false);
  expect(isStreamedGame('https://www.xbox.com/en-GB/play/launch/x')).toBe(true);
});

test('an address that is a call, or the door to one', () => {
  for (const [url, id] of [['https://meet.google.com/abc-defg-hij', 'meet'], ['https://meet.google.com/lookup/class', 'meet'], ['https://teams.microsoft.com/l/meetup-join/x/0', 'teams'],
    ['https://teams.live.com/meet/93', 'teams'], ['https://us02web.zoom.us/j/123', 'zoom'], ['https://app.zoom.us/wc/123/join', 'zoom']] as const) expect(callService(url), url).toMatchObject({ id, joining: true });
  // The front page of a service, or its chat, is not a call.
  for (const url of ['https://meet.google.com/', 'https://meet.google.com/landing', 'https://teams.microsoft.com/v2/', 'https://zoom.us/', 'https://zoom.us/pricing', 'https://app.zoom.us/wc/home', 'https://app.zoom.us/wc/join', 'https://web.whatsapp.com/', 'https://discord.com/channels/@me']) {
    expect(callService(url)?.joining, url).toBe(false);
  }
  for (const url of ['https://www.childline.org.uk/get-support/1-2-1-counsellor-chat/', 'https://docs.google.com/', 'https://notzoom.us/j/123', 'nonsense', 'chrome://newtab/']) expect(callService(url), url).toBeNull();
});

test('limits go by the clock at home, summer and winter, and the week', () => {
  const rules: CallRules = { allowed: ['meet'], weekdays: { from: '16:00', to: '18:00' }, weekend: 'none' };
  const at = (when: string): boolean => mayCall(rules, 'meet', ms(when), london);
  expect(['2026-12-08T15:59:59Z', '2026-12-08T16:00:00Z', '2026-12-08T17:59:59Z', '2026-12-08T18:00:00Z'].map(at)).toEqual([false, true, true, false]);
  expect(['2026-07-07T14:59:59Z', '2026-07-07T15:00:00Z', '2026-07-07T17:00:00Z'].map(at)).toEqual([false, true, false]);
  expect(at('2026-12-12T17:00:00Z')).toBe(false); // a Saturday
  expect(mayCall(rules, 'zoom', ms('2026-12-08T17:00:00Z'), london)).toBe(false);
  for (const kind of callKinds) expect(mayCall(null, kind, 0, london)).toBe(true);
});

test('a rule that ends before it starts, or crosses midnight, is refused', () => {
  for (const weekdays of [{ from: '18:00', to: '16:00' }, { from: '16:00', to: '16:00' }, { from: '24:00', to: '25:00' }, 'sometimes']) {
    expect(CallRules.safeParse({ allowed: [], weekdays, weekend: 'any' }).success, JSON.stringify(weekdays)).toBe(false);
  }
});

test('the limits in words', () => {
  expect(sayCallRules(null).join(' ')).toMatch(/Nobody has set a limit/);
  expect(sayCallRules({ allowed: [], weekdays: 'any', weekend: 'any' })).toEqual(['No calls on this laptop.']);
  expect(sayCallRules({ allowed: ['zoom', 'meet'], weekdays: { from: '16:00', to: '18:00' }, weekend: 'none' })).toEqual(['Allowed: Google Meet, Zoom.', 'Monday to Friday: 16:00 to 18:00.', 'Saturday and Sunday: no calls.']);
});
