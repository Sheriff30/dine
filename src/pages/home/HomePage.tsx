import { KitLink } from '@contexts';
import { useAppTranslation } from '@hooks/shared';

import { DISHES } from '@constants';
import { DineLogo, Divider, Stripes } from '@assets/icons';
import { FULL_ROUTES_PATH } from '@routes';
import { Events, Story } from '@views/home';
import { dineButton, Picture, Reveal } from '@views/site';

function HomePage() {
  const { t } = useAppTranslation('dine');

  return (
    <>
      <section className="bg-coal tablet:h-248 desktop:h-205 relative h-187 overflow-hidden text-white">
        <Picture name="home/hero-bg" alt="" isFirst className="hero-in absolute inset-0 size-full object-cover rtl:-scale-x-100" />
        <div className="column desktop:pt-16.25 desktop:text-start tablet:max-desktop:w-full tablet:max-desktop:px-10 tablet:pt-93.5 relative pt-58 text-center">
          <KitLink
            href={FULL_ROUTES_PATH.HOME.INDEX}
            aria-label={t('nav.home')}
            className="focus-ring desktop:mx-0 desktop:ms-0.5 mx-auto block w-fit"
          >
            <DineLogo className="tablet:h-10 tablet:w-25.75 h-8 w-20.5" />
          </KitLink>
          <h1 className="type-hero rise-in desktop:mt-38.25 mt-10 whitespace-pre-line">{t('home.title')}</h1>
          <p className="type-body rise-in desktop:mt-2.5 desktop:mx-0 desktop:max-w-111.25 tablet:max-w-140 mx-auto mt-5 [--step:1]">
            {t('home.text')}
          </p>
          <KitLink
            href={FULL_ROUTES_PATH.DINE.BOOKING}
            className={dineButton({ className: 'rise-in desktop:mt-10 tablet:mt-14 mt-12 [--step:2]' })}
          >
            {t('book')}
          </KitLink>
        </div>
      </section>

      <div className="desktop:-mt-17.5 tablet:-mt-24 desktop:gap-30 tablet:gap-30 desktop:pb-0 tablet:pb-30 -mt-18 flex flex-col gap-26.5 pb-26.5">
        <Story id="place" picture="enjoyable-place" title={t('home.place')} text={t('home.placeText')} />
        <Story id="food" picture="locally-sourced" title={t('home.food')} text={t('home.foodText')} isTurned>
          <Stripes className="text-clay max-tablet:hidden desktop:-end-28.5 desktop:top-70.5 tablet:-end-14.25 tablet:top-57 absolute z-10" />
        </Story>
      </div>

      <section
        aria-labelledby="menu"
        className="bg-coal desktop:-mt-20 desktop:pt-50 desktop:pb-30 tablet:pt-24.25 tablet:pb-24.25 py-21.75 text-white"
      >
        <div className="column desktop:flex justify-between">
          <Reveal className="desktop:text-start desktop:mx-0 desktop:w-111.25 tablet:w-111.25 mx-auto text-center">
            <Divider className="text-clay desktop:mx-0 mx-auto" />
            <h2 id="menu" className="type-heading desktop:mt-12 mt-10">
              {t('home.menu')}
            </h2>
            <p className="type-body tablet:mt-6 mt-3">{t('home.menuText')}</p>
          </Reveal>
          <ul className="desktop:mt-13.75 desktop:w-135 tablet:mt-12 mt-20 divide-y divide-white/15">
            {DISHES.map((dish, index) => (
              <li key={dish} className="tablet:py-6 pt-6 pb-5 first:pt-0 last:pb-0">
                <Reveal step={index} className="tablet:flex tablet:text-start relative text-center">
                  <Picture name={`home/${dish}`} alt="" className="tablet:h-24 tablet:w-32 tablet:shrink-0 h-61.25 w-full object-cover" />
                  <div className="tablet:ps-15.5 tablet:mt-1.75 relative mt-10">
                    <span aria-hidden className="bg-clay max-tablet:hidden absolute start-0 top-3 h-px w-8" />
                    <h3 className="type-name">{t(`dish.${dish}.name`)}</h3>
                    <p className="type-small tablet:mt-1.5 tablet:max-w-87.5 mt-2">{t(`dish.${dish}.text`)}</p>
                  </div>
                </Reveal>
              </li>
            ))}
          </ul>
        </div>
      </section>

      <Events />

      <section className="bg-coal desktop:h-60 tablet:h-68 relative flex h-82 items-center overflow-hidden text-white">
        <Picture name="home/ready-bg" alt="" className="absolute inset-0 size-full object-cover" />
        <div className="column desktop:flex-row desktop:justify-between tablet:gap-6 tablet:max-desktop:w-full relative flex flex-col items-center gap-5 text-center">
          <h2 className="type-heading">{t('home.ready')}</h2>
          <KitLink href={FULL_ROUTES_PATH.DINE.BOOKING} className={dineButton()}>
            {t('book')}
          </KitLink>
        </div>
      </section>
    </>
  );
}

export default HomePage;
