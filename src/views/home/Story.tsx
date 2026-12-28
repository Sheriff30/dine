import type { FC, ReactNode } from 'react';

import { cn } from '@utils';
import { Divider } from '@assets/icons';
import { Picture, Reveal } from '@views/site';

type StoryProps = { id: string; picture: string; title: string; text: string; isTurned?: boolean; children?: ReactNode };

/** A picture with a pale plate behind it, and what it has to say beside it. */
export const Story: FC<StoryProps> = ({ id, picture, title, text, isTurned = false, children }) => (
  <section aria-labelledby={id} className="relative">
    <div
      aria-hidden
      className={cn(
        'max-tablet:hidden bg-mist desktop:top-80 absolute h-80',
        isTurned
          ? 'rounded-ss-plate tablet:top-118.25 desktop:start-half start-1/2 end-0'
          : 'rounded-se-plate tablet:top-49 desktop:end-half start-0 end-1/2',
      )}
    />
    <div className={cn('column desktop:flex relative justify-between', isTurned && 'flex-row-reverse')}>
      <Reveal as="plain" className="relative shrink-0">
        <Reveal as="picture" className="desktop:h-180 desktop:w-135 tablet:h-90 h-100">
          <Picture name={`home/${picture}`} alt="" className="settle size-full object-cover" />
        </Reveal>
        {children}
      </Reveal>
      <Reveal
        className={cn(
          'desktop:w-111.25 desktop:text-start tablet:w-114.25 desktop:mx-0 tablet:mt-14 mx-auto mt-12 text-center',
          isTurned ? 'desktop:mt-50' : 'desktop:mt-61.75',
        )}
      >
        <Divider className="text-clay desktop:mx-0 mx-auto" />
        <h2 id={id} className="type-heading text-ink desktop:mt-12 tablet:mt-10 mt-8 whitespace-pre-line">
          {title}
        </h2>
        <p className="type-body text-ink tablet:mt-6 mt-3">{text}</p>
      </Reveal>
    </div>
  </section>
);
