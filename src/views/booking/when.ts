import { DAYS_AHEAD, EVERY, LAST_TABLE, OPENS } from '@constants';
import { addDays, dayOf, instantOf, isWeekend } from '@utils';

export type Typed = { month: string; day: string; year: string; hour: string; minute: string; half: 'am' | 'pm' };

export type When =
  | { kind: 'incomplete'; field: 'date' | 'time' | 'both' }
  | { kind: 'wrong'; field: 'date' | 'time' }
  | { kind: 'past' | 'far' }
  | { kind: 'closed'; day: string }
  | { kind: 'quarter'; day: string; at: string }
  | { kind: 'ok'; day: string; at: string };

const two = (value: number) => String(value).padStart(2, '0');

/** The typed date as 'YYYY-MM-DD', or null when there is no such day. */
export const toDay = ({ month, day, year }: Typed): string | null => {
  if (!month || !day || year.length !== 4) return null;
  const text = `${year}-${two(Number(month))}-${two(Number(day))}`;
  const date = new Date(`${text}T12:00:00Z`);
  // "30 February" would roll over into March.
  return !Number.isNaN(date.getTime()) && date.toISOString().startsWith(text) ? text : null;
};

/** The typed time in minutes since midnight. 12 AM is midnight and 12 PM is noon. */
const toMinute = ({ hour, minute, half }: Typed): number | null => {
  const hours = Number(hour);
  const minutes = Number(minute);
  if (hours < 1 || hours > 12 || minutes > 59) return null;
  return ((hours % 12) + (half === 'pm' ? 12 : 0)) * 60 + minutes;
};

export const lastTableOf = (day: string) => (isWeekend(day) ? LAST_TABLE.weekend : LAST_TABLE.weekday);

/** What the typed date and time come to, as far as the browser can tell. Whether there is room, only the database knows. */
export const readWhen = (typed: Typed, now: Date): When => {
  const lacksDate = !typed.month || !typed.day || typed.year.length !== 4;
  const lacksTime = !typed.hour || !typed.minute;
  const day = toDay(typed);
  const minute = toMinute(typed);
  // What can't be right is worth saying before what isn't there yet.
  if (!lacksDate && !day) return { kind: 'wrong', field: 'date' };
  if (!lacksTime && minute === null) return { kind: 'wrong', field: 'time' };
  if (!day || minute === null || lacksTime) return { kind: 'incomplete', field: day ? 'time' : lacksTime ? 'both' : 'date' };

  const at = instantOf(day, minute);
  if (Date.parse(at) <= now.getTime()) return { kind: 'past' };
  if (day > addDays(dayOf(now), DAYS_AHEAD)) return { kind: 'far' };
  if (minute < OPENS || minute > lastTableOf(day)) return { kind: 'closed', day };
  return { kind: minute % EVERY ? 'quarter' : 'ok', day, at };
};

/** The few free times nearest to the one that was asked for, in order. */
export const nearest = (times: string[], at: string, count = 4): string[] =>
  times
    .toSorted((a, b) => Math.abs(Date.parse(a) - Date.parse(at)) - Math.abs(Date.parse(b) - Date.parse(at)))
    .slice(0, count)
    .toSorted();
