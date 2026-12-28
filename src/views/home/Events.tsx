import { type FC, useState } from 'react';

import * as TabsPrimitive from '@radix-ui/react-tabs';

import { KitLink } from '@contexts';
import { useAppTranslation } from '@hooks/shared';

import { EVENTS } from '@constants';
import { Stripes } from '@assets/icons';
import { FULL_ROUTES_PATH } from '@routes';
import { dineButton, Picture, Reveal } from '@views/site';

/** Three kinds of evening. The names are tabs; the picture and the words answer them. */
export const Events: FC = () => {
  const { t, currentLanguage } = useAppTranslation('dine');
  const [event, setEvent] = useState<(typeof EVENTS)[number]>(EVENTS[0]);
  const handleEvent = (next: string) => setEvent(EVENTS.find((name) => name === next) ?? EVENTS[0]);

  return (
    <section aria-label={t('home.events')} className="desktop:h-230 tablet:h-255.25 tablet:pt-30 desktop:pt-40 relative pt-20 pb-23.75">
      <div aria-hidden className="max-tablet:hidden bg-mist rounded-se-plate desktop:w-half absolute start-0 top-0 h-80 w-1/2" />
      <TabsPrimitive.Root
        value={event}
        onValueChange={handleEvent}
        dir={currentLanguage === 'ar' ? 'rtl' : 'ltr'}
        className="column desktop:flex relative justify-between"
      >
        <Reveal as="plain" className="relative">
          <Reveal as="picture" className="desktop:h-150 desktop:w-135 tablet:h-90 bg-mist shadow-plate h-100">
            <div key={event} className="uncover-in size-full">
              <Picture name={`home/${event}`} alt="" className="settle size-full object-cover" />
            </div>
          </Reveal>
          <Stripes className="text-clay max-tablet:hidden desktop:-start-10 tablet:-start-14.5 absolute -top-9.5" />
        </Reveal>
        <div className="desktop:mt-18.25 desktop:w-111.25 flex flex-col">
          <TabsPrimitive.List
            aria-label={t('home.events')}
            className="desktop:order-2 desktop:mt-20 desktop:flex-col desktop:gap-6 tablet:flex-row tablet:mt-14.25 tablet:-mx-14.25 tablet:justify-between desktop:mx-0 mt-12 flex flex-col gap-6"
          >
            {EVENTS.map((name) => (
              <TabsPrimitive.Trigger
                key={name}
                value={name}
                className="type-caps focus-ring text-smoke/85 hover:text-smoke data-[state=active]:text-smoke glide-quick group desktop:w-fit desktop:text-start max-desktop:data-[state=active]:pb-2.75 max-desktop:min-w-55 relative cursor-pointer transition-colors"
              >
                {t(`event.${name}.name`)}
                <span
                  aria-hidden
                  className="grow-line bg-clay desktop:inset-x-auto desktop:-start-32 desktop:top-2 desktop:bottom-auto desktop:mx-0 desktop:w-24 max-tablet:bottom-0 absolute inset-x-0 bottom-0 mx-auto hidden h-px w-12 group-data-[state=active]:block"
                />
              </TabsPrimitive.Trigger>
            ))}
          </TabsPrimitive.List>
          {EVENTS.map((name) => (
            <TabsPrimitive.Content
              key={name}
              value={name}
              className="desktop:text-start desktop:mt-0 tablet:mt-12 desktop:min-h-69.5 mt-10 text-center outline-none"
            >
              <h2 className="type-heading text-ink rise-in">{t(`event.${name}.name`)}</h2>
              <p className="type-body text-ink rise-in tablet:mt-5 mt-3 [--step:1]">{t(`event.${name}.text`)}</p>
              <KitLink href={FULL_ROUTES_PATH.DINE.BOOKING} className={dineButton({ tone: 'dark', className: 'tablet:mt-14 mt-7.5' })}>
                {t('book')}
              </KitLink>
            </TabsPrimitive.Content>
          ))}
        </div>
      </TabsPrimitive.Root>
    </section>
  );
};
