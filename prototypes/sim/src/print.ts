import { localNow } from '@prototype/contract';
import type { Result } from './run.ts';

const weekdayNames = { mon: 'Monday', tue: 'Tuesday', wed: 'Wednesday', thu: 'Thursday', fri: 'Friday', sat: 'Saturday', sun: 'Sunday' };
const spent = (minutes: number): string => {
  const whole = Math.round(minutes);
  return whole < 60 ? `${whole}m` : `${Math.floor(whole / 60)}h ${String(whole % 60).padStart(2, '0')}m`;
};

/** The story, a day at a time, with who spent what at the foot of each day. */
export function printLog({ scenario, timeZone, lines, days }: Result): string {
  const out = [`=== ${scenario.name}: ${scenario.about}`];
  let day = '';
  const total = (): void => {
    for (const [who, m] of days.get(day) ?? []) {
      out.push(`   total   ${who.padEnd(17)} leisure ${spent(m.leisure)}, homework ${spent(m.homework)}, always ${spent(m.always)}`);
    }
  };
  for (const line of lines) {
    const instant = new Date(line.at).toISOString();
    const local = localNow(instant, timeZone);
    if (local.localDate !== day) {
      total();
      day = local.localDate;
      out.push('', `${weekdayNames[local.weekday]} ${day}`);
    }
    out.push(`  ${local.time}:${instant.slice(17, 19)} ${line.who.padEnd(17)} ${line.text}`);
  }
  total();
  return out.join('\n');
}

export function printVerdict(result: Result): string {
  const failed = result.checks.filter((c) => !c.ok);
  const { scenario, checks, virtualHours, realMs } = result;
  return [
    `${failed.length === 0 ? 'PASS' : 'FAIL'} ${scenario.name.padEnd(20)} ${checks.length - failed.length}/${checks.length} checks, ${virtualHours.toFixed(1)} virtual hours in ${(realMs / 1000).toFixed(2)} s`,
    ...failed.map((c) => `     FAILED ${c.label}: ${c.detail}`),
    ...result.observations.map((o) => `     no rule: ${o}`),
  ].join('\n');
}
