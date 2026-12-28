import type { DayPlan, Window } from '@prototype/contract';

export const planWord = (name: string): string =>
  name === 'school' ? 'School day' : name === 'weekend' ? 'Weekend day' : (name[0] ?? '').toUpperCase() + name.slice(1).replaceAll('-', ' ');

export const allDay = (windows: Window[]): boolean => windows.length === 1 && windows[0]?.from === '00:00' && windows[0].to === '24:00';
const hours = (windows: Window[]): string =>
  allDay(windows) ? 'any time' : windows.map((w) => `${w.from} to ${w.to === '24:00' ? 'midnight' : w.to}`).join(' and ');
export const describePlan = ({ leisureMinutes: minutes, leisureWindows: windows }: DayPlan): string =>
  minutes === 0 ? 'No play' : windows.length ? `${minutes} min play, ${hours(windows)}` : minutes + ' min play, but no hours to use it in';

/** What is wrong with a plan, in words a parent can act on. */
export function planProblem(name: string, plan: DayPlan): string | null {
  const { leisureMinutes: minutes } = plan;
  if (!Number.isInteger(minutes) || minutes < 0 || minutes > 1440) return planWord(name) + ': play minutes must be a whole number from 0 to 1440.';
  for (const [word, windows] of [['play', plan.leisureWindows], ['homework', plan.homeworkWindows]] as const) {
    if (windows.some((w) => !w.from || !w.to)) return `${planWord(name)}: fill in both times for ${word}.`;
    if (windows.some((w) => w.from >= w.to)) return `${planWord(name)}: ${word} hours must end after they start.`;
  }
  return null;
}
