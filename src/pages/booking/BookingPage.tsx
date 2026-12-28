import { KitLink } from '@contexts';
import { useAppTranslation } from '@hooks/shared';

import { DineLogo, Stripes } from '@assets/icons';
import { FULL_ROUTES_PATH } from '@routes';
import { BookingForm } from '@views/booking';
import { Picture, Reveal } from '@views/site';

function BookingPage() {
  const { t } = useAppTranslation('dine');

  return (
    <div className="desktop:pb-29 tablet:pb-30 relative pb-21.5">
      <div className="bg-coal absolute inset-x-0 top-0 h-150 overflow-hidden">
        <Picture name="booking/hero-bg" alt="" isFirst className="hero-in size-full object-cover" />
      </div>
      <div aria-hidden className="max-desktop:hidden bg-mist rounded-ee-plate w-booking absolute start-0 top-150 bottom-0" />
      <Reveal as="plain" className="max-desktop:hidden start-stripes absolute bottom-19.5">
        <Stripes className="text-clay" />
      </Reveal>

      <div className="column desktop:flex relative justify-between">
        <div className="desktop:pt-16.25 desktop:text-start tablet:pt-14 pt-14 text-center text-white">
          <KitLink
            href={FULL_ROUTES_PATH.HOME.INDEX}
            aria-label={t('nav.home')}
            className="focus-ring desktop:mx-0 desktop:ms-0.5 tablet:mx-0 tablet:-ms-14.75 mx-auto block w-fit"
          >
            <DineLogo className="tablet:h-10 tablet:w-25.75 h-8 w-20.5" />
          </KitLink>
          <h1 className="type-hero rise-in desktop:mt-38.25 tablet:mt-17.5 mt-22.25">{t('form.title')}</h1>
          <p className="type-body rise-in desktop:mt-5 desktop:mx-0 desktop:max-w-111.25 max-tablet:max-w-67.5 mx-auto mt-3 [--step:1]">
            {t('form.text')}
          </p>
        </div>
        <BookingForm />
      </div>
    </div>
  );
}

export default BookingPage;
