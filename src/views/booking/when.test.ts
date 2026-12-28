import { describe, expect, it } from 'vite-plus/test';

import { nearest, readWhen, type Typed } from './when';

const now = new Date('2027-01-04T12:00:00Z');
const typed = (changes: Partial<Typed> = {}): Typed => ({
  month: '01',
  day: '11',
  year: '2027',
  hour: '07',
  minute: '30',
  half: 'pm',
  ...changes,
});

describe('readWhen', () => {
  it('reads a good time in the restaurant\u2019s own zone', () => {
    expect(readWhen(typed(), now)).toEqual({ kind: 'ok', day: '2027-01-11', at: '2027-01-11T19:30:00.000Z' });
  });

  it('says what is missing', () => {
    expect(readWhen(typed({ year: '20' }), now)).toEqual({ kind: 'incomplete', field: 'date' });
    expect(readWhen(typed({ hour: '' }), now)).toEqual({ kind: 'incomplete', field: 'time' });
    expect(readWhen(typed({ day: '', minute: '' }), now)).toEqual({ kind: 'incomplete', field: 'both' });
  });

  it('refuses days and times that don\u2019t exist, before asking for the rest', () => {
    expect(readWhen(typed({ month: '02', day: '30', hour: '' }), now)).toEqual({ kind: 'wrong', field: 'date' });
    expect(readWhen(typed({ hour: '13' }), now)).toEqual({ kind: 'wrong', field: 'time' });
  });

  it('knows noon from midnight', () => {
    expect(readWhen(typed({ hour: '12', minute: '00', half: 'pm' }), now).kind).toBe('ok');
    expect(readWhen(typed({ hour: '12', minute: '00', half: 'am' }), now).kind).toBe('closed');
  });

  it('keeps later hours at the weekend', () => {
    expect(readWhen(typed({ hour: '09' }), now).kind).toBe('closed');
    expect(readWhen(typed({ day: '09', hour: '09' }), now).kind).toBe('ok');
  });

  it('refuses the past, the far future, and odd minutes', () => {
    expect(readWhen(typed({ day: '03' }), now).kind).toBe('past');
    expect(readWhen(typed({ month: '06' }), now).kind).toBe('far');
    expect(readWhen(typed({ minute: '10' }), now).kind).toBe('quarter');
  });
});

describe('nearest', () => {
  it('offers the closest times, in order', () => {
    const times = ['17:00', '18:00', '19:00', '21:00'].map((time) => `2027-01-11T${time}:00Z`);
    expect(nearest(times, '2027-01-11T19:30:00Z', 2)).toEqual([times[2], times[1]].toSorted());
  });
});
