import type { FC } from 'react';
import { useLocation } from 'react-router';

import { Avatar, DropdownMenu } from '@components/ui';
import { Conditional } from '@components/utils';

import { KitLink, useSetLanguage } from '@contexts';
import { useMyReservationsQuery } from '@hooks/queries';
import { useAppTranslation, useAuth, useNow } from '@hooks/shared';

import { cn } from '@utils';
import { FULL_ROUTES_PATH } from '@routes';

import { CalendarDays, LogIn, LogOut, UserPlus, UserRound } from 'lucide-react';

const ITEM = 'h-10 gap-3 px-3 font-medium';

/** The header's corner: the other language, signing up and in for a guest, and the guest's own menu once signed in. */
export const AccountCorner: FC<{ className?: string }> = ({ className }) => {
  const { t, currentLanguage } = useAppTranslation('dine');
  const setLanguage = useSetLanguage();
  const { currentUser, isAuthed, signOut } = useAuth();
  const { pathname } = useLocation();
  const now = useNow();
  const { data: reservations = [] } = useMyReservationsQuery(currentUser?.userId ?? '');

  const coming = reservations.filter(({ status, startsAt }) => status === 'booked' && Date.parse(startsAt) > now.getTime()).length;
  const name = currentUser?.name.trim() || currentUser?.email || '';
  const [initial] = name;
  /** Back to the page they were on, once they are in. */
  const next = `?next=${encodeURIComponent(pathname)}`;
  const other = currentLanguage === 'ar' ? 'en' : 'ar';
  const handleLanguage = () => setLanguage(other);

  return (
    <div className={cn('flex items-center gap-5 text-white', className)}>
      <button
        type="button"
        lang={other}
        onClick={handleLanguage}
        className="focus-ring glide-quick text-sm transition-colors hover:text-white/70"
      >
        {t('nav.language')}
      </button>
      <DropdownMenu modal={false}>
        <DropdownMenu.Trigger
          aria-label={isAuthed ? t('account.open', { name }) : t('account.title')}
          className="glide-quick relative cursor-pointer rounded-full transition-colors hover:text-white/70"
        >
          <Conditional>
            <Conditional.If condition={isAuthed}>
              <Avatar size="md">
                <Avatar.Image src={currentUser?.picture} alt="" />
                <Avatar.Fallback className="bg-clay text-coal text-sm font-bold uppercase">{initial}</Avatar.Fallback>
              </Avatar>
              <Conditional.If condition={coming > 0}>
                <span
                  key={coming}
                  aria-hidden
                  className="count-in text-2xs text-coal absolute -end-1.5 -top-1.5 flex size-4.5 items-center justify-center rounded-full bg-white font-bold"
                >
                  {coming}
                </span>
              </Conditional.If>
            </Conditional.If>
            <Conditional.Else>
              <span className="flex size-8 items-center justify-center">
                <UserRound aria-hidden className="size-6" />
              </span>
            </Conditional.Else>
          </Conditional>
        </DropdownMenu.Trigger>

        <DropdownMenu.Content align="end" sideOffset={12} className="w-60">
          <Conditional>
            <Conditional.If condition={isAuthed}>
              <DropdownMenu.Label className="px-3 py-2">
                <bdi className="text-fg block truncate text-sm font-bold">{name}</bdi>
                <bdi className="text-fg-muted block truncate text-xs font-normal">{currentUser?.email}</bdi>
              </DropdownMenu.Label>
              <DropdownMenu.Separator />
              <DropdownMenu.Item asChild className={ITEM}>
                <KitLink href={FULL_ROUTES_PATH.DINE.MINE}>
                  <CalendarDays aria-hidden />
                  <span className="grow">{t('account.mine')}</span>
                  <Conditional.If condition={coming > 0}>
                    <span className="text-fg-muted">{coming}</span>
                  </Conditional.If>
                </KitLink>
              </DropdownMenu.Item>
              <DropdownMenu.Item onSelect={signOut} className={ITEM}>
                <LogOut aria-hidden className="rtl:-scale-x-100" />
                {t('account.signOut')}
              </DropdownMenu.Item>
            </Conditional.If>
            <Conditional.Else>
              <DropdownMenu.Item asChild className={ITEM}>
                <KitLink href={`${FULL_ROUTES_PATH.AUTH.SIGN_UP}${next}`}>
                  <UserPlus aria-hidden />
                  {t('account.signUp')}
                </KitLink>
              </DropdownMenu.Item>
              <DropdownMenu.Item asChild className={ITEM}>
                <KitLink href={`${FULL_ROUTES_PATH.AUTH.LOGIN}${next}`}>
                  <LogIn aria-hidden className="rtl:-scale-x-100" />
                  {t('account.signIn')}
                </KitLink>
              </DropdownMenu.Item>
            </Conditional.Else>
          </Conditional>
        </DropdownMenu.Content>
      </DropdownMenu>
    </div>
  );
};
