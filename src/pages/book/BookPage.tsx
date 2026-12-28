import { useState } from 'react';

import { Spinner } from '@components/ui';
import { Conditional } from '@components/utils';

import { Toaster } from '@components/shared';

import type { ReservationStatus } from '@app-types';

import { KitLink } from '@contexts';
import { useSetStatusMutation } from '@hooks/mutations';
import { useBookDayQuery, useIsStaffQuery } from '@hooks/queries';
import { useAppTranslation, useAuth, useNow, useToast } from '@hooks/shared';

import { OPENS } from '@constants';
import { addDays, cn, dayOf, formatDay, formatTime, instantOf, minuteOf } from '@utils';
import { FULL_ROUTES_PATH } from '@routes';

import { ChevronLeft, ChevronRight } from 'lucide-react';

const STATUSES: readonly ReservationStatus[] = ['booked', 'seated', 'missed', 'cancelled'];
const HOURS = Array.from({ length: 14 }, (_, index) => OPENS + index * 60);
/** A table is kept for two hours, and the room seats sixty. */
const STAY = 120;
const SEATS = 60;
const STEP = 'focus-ring border-border hover:border-coal flex size-11 cursor-pointer items-center justify-center border bg-white';

/** The restaurant's book, a day to a page. Visitors turn it on made-up guests. */
function BookPage() {
  const { t, currentLanguage: language } = useAppTranslation('dine');
  const { toast } = useToast();
  const { isAuthed } = useAuth();
  const today = dayOf(useNow());
  const [picked, setPicked] = useState<string | null>(null);
  const day = picked ?? today;
  const { data: isStaff = false } = useIsStaffQuery(isAuthed);
  const mode = isStaff ? 'live' : 'demo';
  const { data: reservations = [], isPending } = useBookDayQuery(mode, day);
  const setStatus = useSetStatusMutation(mode);

  const coming = reservations.filter(({ status }) => status === 'booked' || status === 'seated');
  const guests = coming.reduce((sum, { people }) => sum + people, 0);
  const guestsAt = (minute: number) =>
    coming.reduce((sum, { startsAt, people }) => {
      const start = minuteOf(startsAt);
      return start < minute + 60 && start + STAY > minute ? sum + people : sum;
    }, 0);

  const handleStatus = (id: string, value: string) =>
    setStatus.mutate(
      { id, status: STATUSES.find((status) => status === value) ?? 'booked' },
      { onError: () => toast({ title: t('desk.failed'), tone: 'danger' }) },
    );

  return (
    <div className="bg-mist min-h-dvh">
      <Toaster />
      <header className="bg-coal text-white">
        <div className="column flex min-h-18 flex-wrap items-center justify-between gap-4 py-3">
          <h1 className="type-name">{t('desk.title')}</h1>
          <KitLink href={FULL_ROUTES_PATH.HOME.INDEX} className="focus-ring underline underline-offset-4">
            {t('desk.site')}
          </KitLink>
        </div>
      </header>
      <main id="main" className="column py-8">
        <Conditional.If condition={mode === 'demo'}>
          <p className="border-clay border-s-4 bg-white px-5 py-4">{t('desk.demo')}</p>
        </Conditional.If>

        <div className="mt-8 flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-2">
            <button type="button" aria-label={t('desk.previous')} onClick={() => setPicked(addDays(day, -1))} className={STEP}>
              <ChevronLeft aria-hidden className="rtl:-scale-x-100" />
            </button>
            <button type="button" aria-label={t('desk.next')} onClick={() => setPicked(addDays(day, 1))} className={STEP}>
              <ChevronRight aria-hidden className="rtl:-scale-x-100" />
            </button>
            <button
              type="button"
              onClick={() => setPicked(null)}
              disabled={day === today}
              className={cn(STEP, 'w-auto px-4 disabled:opacity-50')}
            >
              {t('desk.today')}
            </button>
          </div>
          <div className="text-end">
            <h2 className="type-name text-ink" aria-live="polite">
              {formatDay(day, language, { weekday: 'long', day: 'numeric', month: 'long' })}
            </h2>
            <p className="text-fg-muted">
              {t('desk.guests', { count: guests })} · {t('desk.tables', { count: coming.length })}
            </p>
          </div>
        </div>

        <figure className="mt-6 bg-white p-5" aria-label={t('desk.busy')}>
          <ol className="flex h-24 items-end gap-1">
            {HOURS.map((minute) => {
              const count = guestsAt(minute);
              const time = formatTime(instantOf(day, minute), language);
              return (
                <li key={minute} className="flex h-full grow basis-0 flex-col justify-end" aria-label={t('desk.at', { time, count })}>
                  <span aria-hidden className="text-ink text-center text-xs tabular-nums">
                    {count || ''}
                  </span>
                  <span aria-hidden className="bg-clay block min-h-0.5" style={{ height: `${Math.min(count / (SEATS / 2), 1) * 100}%` }} />
                </li>
              );
            })}
          </ol>
          <ol aria-hidden className="text-fg-muted mt-2 flex gap-1 text-center text-xs tabular-nums">
            {HOURS.map((minute) => (
              <li key={minute} className="grow basis-0">
                {(minute / 60) % 12 || 12}
              </li>
            ))}
          </ol>
        </figure>

        <Conditional>
          <Conditional.If condition={isPending}>
            <Spinner size="lg" className="mx-auto my-20" />
          </Conditional.If>
          <Conditional.If condition={reservations.length === 0}>
            <p className="mt-6 bg-white p-8">{t('desk.none')}</p>
          </Conditional.If>
          <Conditional.Else>
            <ul className="divide-border mt-6 divide-y bg-white px-5">
              {reservations.map(({ id, number, startsAt, people, name, email, status }) => (
                <li key={id} className={cn('flex flex-wrap items-center gap-x-6 gap-y-2 py-4', status === 'cancelled' && 'text-fg-muted')}>
                  <time dateTime={startsAt} className="type-name w-24 tabular-nums">
                    {formatTime(startsAt, language)}
                  </time>
                  <span className="w-24">{t('form.people', { count: people })}</span>
                  <div className="grow basis-48">
                    <p className="font-bold">
                      <bdi>{name}</bdi>
                    </p>
                    <p className="text-fg-muted text-sm">
                      <a href={`mailto:${email}`} className="focus-ring underline underline-offset-4">
                        {email}
                      </a>{' '}
                      <span className="ms-2">{t('mine.number', { number })}</span>
                    </p>
                  </div>
                  <select
                    aria-label={t('desk.statusOf', { name })}
                    value={status}
                    onChange={(event) => handleStatus(id, event.target.value)}
                    className="focus-ring border-line h-11 cursor-pointer border bg-white px-3"
                  >
                    {STATUSES.map((option) => (
                      <option key={option} value={option}>
                        {t(`status.${option}`)}
                      </option>
                    ))}
                  </select>
                </li>
              ))}
            </ul>
          </Conditional.Else>
        </Conditional>
      </main>
    </div>
  );
}

export default BookPage;
