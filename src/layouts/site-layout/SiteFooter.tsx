import type { FC } from 'react';

import { KitLink } from '@contexts';
import { useAppTranslation } from '@hooks/shared';

import { PHONE } from '@constants';
import { DineLogo } from '@assets/icons';
import { FULL_ROUTES_PATH } from '@routes';

export const SiteFooter: FC = () => {
  const { t } = useAppTranslation('dine');

  return (
    <footer className="bg-coal text-white">
      <div className="tablet:ps-10 tablet:max-desktop:w-full desktop:h-60 desktop:ps-0 desktop:pt-19.5 tablet:h-82 tablet:pt-16 tablet:text-start tablet:flex column h-110 pt-20 text-center">
        <KitLink
          href={FULL_ROUTES_PATH.HOME.INDEX}
          aria-label={t('nav.home')}
          className="focus-ring tablet:mx-0 desktop:me-48.25 tablet:me-32.5 mx-auto block w-fit"
        >
          <DineLogo />
        </KitLink>
        <div className="desktop:flex-row tablet:mt-0 desktop:gap-31 mt-10 flex flex-col gap-8">
          <address className="type-footer desktop:w-61 not-italic">
            {t('footer.line1')}
            <br />
            {t('footer.line2')}
            <br />
            <a href={`tel:${PHONE.replaceAll(' ', '')}`} className="focus-ring glide-quick hover:text-clay transition-colors">
              <bdi>{PHONE}</bdi>
            </a>
          </address>
          <p className="type-footer">
            {t('footer.open')}
            <br />
            {t('footer.weekdays')}
            <br />
            {t('footer.weekend')}
          </p>
        </div>
      </div>
      <p className="column flex flex-wrap justify-center gap-x-6 gap-y-1 border-t border-white/15 py-5 text-center text-sm text-white/70">
        <span>{t('nav.demo')}</span>
        <KitLink href={FULL_ROUTES_PATH.DINE.BOOK} className="focus-ring underline underline-offset-4 hover:text-white">
          {t('nav.book')}
        </KitLink>
        <span lang="en" dir="ltr">
          Made with love by Sherif Fouad
        </span>
      </p>
    </footer>
  );
};
