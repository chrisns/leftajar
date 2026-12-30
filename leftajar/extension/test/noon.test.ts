import { expect, test } from 'vitest';
import { laptopZone, noonZone } from './noon.ts';

const hourIn = (timeZone: string, at: number): number => Number(new Intl.DateTimeFormat('en-GB', { hour: '2-digit', hourCycle: 'h23', timeZone }).format(at));

test.each(['2026-12-30', '2026-07-01', '2026-03-29', '2026-11-01'])('every minute of %s, it is about noon for the pretend family, and never the hour that the laptop shows', (date) => {
  for (let at = Date.parse(date + 'T00:00:00Z'), end = at + 86_400_000; at < end; at += 60_000) {
    const [family, laptop] = [hourIn(noonZone(at), at), hourIn(laptopZone, at)];
    if (![12, 13].includes(family) || family === laptop) expect.fail(`at ${new Date(at).toISOString()} it is ${family} for the family and ${laptop} on the laptop`);
  }
});
