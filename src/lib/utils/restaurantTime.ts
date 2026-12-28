/** The restaurant is in Cumbria, and so are its times, wherever the guest is reading from. A day is 'YYYY-MM-DD'. */
const ZONE = 'Europe/London';

const localeOf = (language: string) => (language === 'ar' ? 'ar-EG-u-nu-latn' : 'en-GB');

const DAY = new Intl.DateTimeFormat('en-CA', { timeZone: ZONE, year: 'numeric', month: '2-digit', day: '2-digit' });
const CLOCK = new Intl.DateTimeFormat('en-GB', { timeZone: ZONE, hour: '2-digit', minute: '2-digit', hourCycle: 'h23' });
const HOUR = 3_600_000;

const noonOf = (day: string) => new Date(`${day}T12:00:00Z`);

export const dayOf = (at: string | Date): string => DAY.format(new Date(at));

export const addDays = (day: string, count: number): string => {
  const date = noonOf(day);
  date.setUTCDate(date.getUTCDate() + count);
  return date.toISOString().slice(0, 10);
};

/** Minutes since midnight at the restaurant. */
export const minuteOf = (at: string | Date): number => {
  const [hour, minute] = CLOCK.format(new Date(at)).split(':').map(Number);
  return hour * 60 + minute;
};

/** The instant it is this minute of this day at the restaurant. British clocks are an hour ahead of UTC in summer. */
export const instantOf = (day: string, minute: number): string => {
  const asUtc = Date.parse(`${day}T00:00:00Z`) + minute * 60_000;
  const early = new Date(asUtc - HOUR);
  return (dayOf(early) === day && minuteOf(early) === minute ? early : new Date(asUtc)).toISOString();
};

export const startOf = (day: string): string => instantOf(day, 0);

export const isWeekend = (day: string): boolean => [0, 6].includes(noonOf(day).getUTCDay());

export const formatTime = (at: string | Date, language: string): string =>
  new Intl.DateTimeFormat(localeOf(language), { timeZone: ZONE, hour: 'numeric', minute: '2-digit', hour12: true })
    .format(new Date(at))
    .toUpperCase();

export const formatDay = (day: string, language: string, options: Intl.DateTimeFormatOptions): string =>
  new Intl.DateTimeFormat(localeOf(language), { timeZone: 'UTC', ...options }).format(noonOf(day));
