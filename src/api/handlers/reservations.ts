import type { ReservationForCreateDto, ReservationForReadDto, ReservationStatus } from '@app-types';
import { addDays, dayOf, getPersistentData, persistData, startOf } from '@utils';

// Loaded when a table is booked or looked up, so reading the site never downloads Supabase.
const client = async () => (await import('@api/config/SupabaseClient')).supabase;

/** Booked in this browser without an account. They join the account on the next sign-in. */
const HELD_KEY = 'dine-reservations';

const held = (): string[] => {
  const ids: unknown = getPersistentData(HELD_KEY);
  return Array.isArray(ids) ? ids.filter((id): id is string => typeof id === 'string') : [];
};
const hold = (ids: string[]) => {
  try {
    persistData(HELD_KEY, ids);
  } catch {
    // Storage blocked: the reservation stands, it just can't join an account later.
  }
};

/** The times on a day that still have room for this many. */
async function getFreeTimes(day: string, people: number): Promise<string[]> {
  const { data, error } = await (await client()).rpc('free_times', { day, people });
  if (error) throw error;
  return data.map((row) => row.starts_at);
}

/** Answers with the reservation's number. `full`: the room has filled up at that time. */
async function book({ id, startsAt, ...details }: ReservationForCreateDto): Promise<number> {
  const supabase = await client();
  const { data, error } = await supabase.rpc('book_table', { reservation_id: id, at: startsAt, ...details });
  if (error) throw error;
  const { data: auth } = await supabase.auth.getSession();
  if (!auth.session) hold([...held().filter((other) => other !== id), id].slice(-20));
  return (data as { number: number }).number;
}

const COLUMNS = 'id, number, starts_at, people, name, email, status';
type Row = { id: string; number: number; starts_at: string; people: number; name: string; email: string; status: string };
const toReservation = ({ starts_at: startsAt, status, ...row }: Row): ReservationForReadDto => ({
  ...row,
  startsAt,
  status: status as ReservationStatus,
});

/** The signed-in guest's own, latest first, with what they booked before signing in. */
async function getMine(userId: string): Promise<ReservationForReadDto[]> {
  const supabase = await client();
  const ids = held();
  if (ids.length) {
    const { error } = await supabase.rpc('claim', { ids });
    if (!error) hold([]);
  }
  const { data, error } = await supabase
    .from('reservations')
    .select(COLUMNS)
    // Staff can read everyone's; this page is only ever about one's own.
    .eq('user_id', userId)
    .order('starts_at', { ascending: false })
    .range(0, 49);
  if (error) throw error;
  return data.map(toReservation);
}

async function cancel(id: string): Promise<void> {
  const { error } = await (await client()).rpc('cancel_reservation', { reservation_id: id });
  if (error) throw error;
}

async function getIsStaff(): Promise<boolean> {
  const { data, error } = await (await client()).rpc('is_staff');
  if (error) throw error;
  return data;
}

export type StatusChange = { id: string; status: ReservationStatus };

/** The restaurant's real book. The database refuses anyone who isn't listed in `dine.staff`. */
const live = {
  async getDay(day: string): Promise<ReservationForReadDto[]> {
    const { data, error } = await (
      await client()
    )
      .from('reservations')
      .select(COLUMNS)
      .gte('starts_at', startOf(day))
      .lt('starts_at', startOf(addDays(day, 1)))
      .order('starts_at')
      .range(0, 499);
    if (error) throw error;
    return data.map(toReservation);
  },
  async setStatus({ id, status }: StatusChange): Promise<void> {
    const { error } = await (await client()).rpc('set_status', { reservation_id: id, next_status: status });
    if (error) throw error;
  },
};

/** Made-up guests for a visitor to try the book on. Nothing here is a real person, and nothing is kept. */
const GUESTS: [name: string, minute: number, people: number, status: ReservationStatus][] = [
  ['Omar Farid', 12 * 60, 2, 'seated'],
  ['Daniel Hart', 12 * 60 + 30, 4, 'booked'],
  ['Karim Adel', 13 * 60, 6, 'booked'],
  ['Thomas Reed', 18 * 60, 2, 'booked'],
  ['Youssef Nabil', 18 * 60 + 30, 8, 'booked'],
  ['James Porter', 19 * 60, 3, 'booked'],
  ['Hassan Samir', 19 * 60 + 15, 5, 'booked'],
  ['Adam Clarke', 20 * 60, 2, 'cancelled'],
];
const MINUTE = 60_000;
const changed = new Map<string, ReservationStatus>();

const demo: typeof live = {
  async getDay(day) {
    const start = Date.parse(startOf(day));
    // A different few each day, so turning the page shows something new.
    const shift = Number(day.slice(8));
    return GUESTS.filter((_, index) => day === dayOf(new Date()) || (index + shift) % 3 !== 0).map(
      ([name, minute, people, status], index) => {
        const id = `demo-${day}-${index}`;
        const usual = day === dayOf(new Date()) ? status : 'booked';
        return {
          id,
          number: 300 + shift * 10 + index,
          startsAt: new Date(start + minute * MINUTE).toISOString(),
          people,
          name,
          email: `${name.split(' ')[0].toLowerCase()}@example.com`,
          status: changed.get(id) ?? usual,
        };
      },
    );
  },
  async setStatus({ id, status }) {
    changed.set(id, status);
  },
};

export const reservationsHandler = { getFreeTimes, book, getMine, cancel, getIsStaff, live, demo } as const;
export type BookMode = 'live' | 'demo';
