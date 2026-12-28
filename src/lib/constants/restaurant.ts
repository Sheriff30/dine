export const PHONE = '+00 44 123 4567';

/** What the menu shows off, with its pictures in `public/assets/home`. */
export const DISHES = ['salmon', 'beef', 'chocolate'] as const;
export const EVENTS = ['family-gathering', 'special-events', 'social-events'] as const;

/** Minutes since midnight. The database keeps the same hours, and has the last word. */
export const OPENS = 9 * 60;
export const LAST_TABLE = { weekday: 20 * 60 + 30, weekend: 22 * 60 } as const;

export const MOST_PEOPLE = 12;
/** Tables are given every quarter of an hour, up to two months ahead. */
export const EVERY = 15;
export const DAYS_AHEAD = 60;
