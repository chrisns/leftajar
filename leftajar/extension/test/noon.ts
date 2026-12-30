/** The zone the pretend laptop is set to. What people see must be the household's time all the same. */
export const laptopZone = 'America/Los_Angeles';

/**
 * A zone where it is just past noon now, for a pretend family. Fun is shut at night in any rules, and a day ends at midnight,
 * so with a real family's zone the browser checks would say other things late at night.
 * Just past one instead while it is noon where the laptop is: the two must differ, or a page showing the laptop's own time would pass.
 */
export function noonZone(now: number): string {
  const onLaptop = Number(new Intl.DateTimeFormat('en-GB', { hour: '2-digit', hourCycle: 'h23', timeZone: laptopZone }).format(now));
  const ahead = (onLaptop === 12 ? 13 : 12) - new Date(now).getUTCHours();
  return ahead === 0 ? 'Etc/GMT' : 'Etc/GMT' + (ahead > 0 ? '-' : '+') + Math.abs(ahead); // The signs of these names are the wrong way round.
}
