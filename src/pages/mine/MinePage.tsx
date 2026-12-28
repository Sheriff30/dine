import { Spinner } from '@components/ui';
import { Conditional } from '@components/utils';

import { KitLink } from '@contexts';
import { useCancelReservationMutation } from '@hooks/mutations';
import { useMyReservationsQuery } from '@hooks/queries';
import { useAppTranslation, useAuth, useNow, useToast } from '@hooks/shared';

import { PHONE } from '@constants';
import { cn, dayOf, formatDay, formatTime } from '@utils';
import { DineLogo } from '@assets/icons';
import { FULL_ROUTES_PATH } from '@routes';
import { dineButton, Picture } from '@views/site';

/** What the signed-in guest has booked, latest first. */
function MinePage() {
  const { t, currentLanguage: language } = useAppTranslation('dine');
  const { currentUser } = useAuth();
  const { toast } = useToast();
  const now = useNow();
  const { data: reservations, isPending, isError } = useMyReservationsQuery(currentUser?.userId ?? '');
  const cancel = useCancelReservationMutation();

  const handleCancel = (id: string) =>
    cancel.mutate(id, {
      onSuccess: () => toast({ title: t('mine.cancelled'), tone: 'success' }),
      onError: () => toast({ title: t('mine.cancelFailed', { phone: PHONE }), tone: 'danger' }),
    });

  return (
    <>
      <div className="bg-coal relative overflow-hidden text-white">
        <Picture name="home/ready-bg" alt="" isFirst className="absolute inset-0 size-full object-cover" />
        <div className="column relative flex flex-col gap-14 pt-16.25 pb-14">
          <KitLink href={FULL_ROUTES_PATH.HOME.INDEX} aria-label={t('nav.home')} className="focus-ring w-fit">
            <DineLogo />
          </KitLink>
          <h1 className="type-heading">{t('mine.title')}</h1>
        </div>
      </div>
      <div className="column min-h-100 py-12">
        <Conditional>
          <Conditional.If condition={isPending}>
            <Spinner size="lg" className="mx-auto my-20" />
          </Conditional.If>
          <Conditional.If condition={isError}>
            <p role="alert" className="type-body text-danger">
              {t('mine.failed')}
            </p>
          </Conditional.If>
          <Conditional.If condition={!reservations?.length}>
            <p className="type-body text-ink">{t('mine.empty')}</p>
          </Conditional.If>
          <Conditional.Else>
            <ul className="divide-border divide-y">
              {reservations?.map(({ id, number, startsAt, people, status }) => {
                const day = formatDay(dayOf(startsAt), language, { weekday: 'long', day: 'numeric', month: 'long' });
                const isComing = status === 'booked' && Date.parse(startsAt) > now.getTime();
                return (
                  <li
                    key={id}
                    className={cn('flex flex-wrap items-center justify-between gap-x-8 gap-y-3 py-6', !isComing && 'text-fg-muted')}
                  >
                    <div>
                      <h2 className="type-name">
                        {day}
                        {language === 'ar' ? '، ' : ', '}
                        {formatTime(startsAt, language)}
                      </h2>
                      <p className="type-small">
                        {t('form.people', { count: people })} <span className="ms-3">{t('mine.number', { number })}</span>
                      </p>
                    </div>
                    <div className="flex items-center gap-6">
                      <span className="type-small">{t(`status.${status}`)}</span>
                      <Conditional.If condition={isComing}>
                        <button
                          type="button"
                          disabled={cancel.isPending}
                          aria-label={t('mine.cancelOf', { day })}
                          onClick={() => handleCancel(id)}
                          className="type-small focus-ring text-danger min-h-11 cursor-pointer underline underline-offset-4 disabled:opacity-50"
                        >
                          {t('mine.cancel')}
                        </button>
                      </Conditional.If>
                    </div>
                  </li>
                );
              })}
            </ul>
          </Conditional.Else>
        </Conditional>
        <KitLink href={FULL_ROUTES_PATH.DINE.BOOKING} className={dineButton({ tone: 'dark', className: 'mt-10' })}>
          {t('book')}
        </KitLink>
      </div>
    </>
  );
}

export default MinePage;
