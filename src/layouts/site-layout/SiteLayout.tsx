import { Suspense } from 'react';
import { Outlet, ScrollRestoration, useLocation } from 'react-router';

import { Spinner } from '@components/ui';

import { Toaster } from '@components/shared';

import { useAppTranslation } from '@hooks/shared';

import { AccountCorner } from './AccountCorner';
import { SiteFooter } from './SiteFooter';

/** The site's frame. Each page brings its own opening picture, with the logo on it. */
export default function SiteLayout() {
  const { pathname } = useLocation();
  const { t } = useAppTranslation('dine');

  return (
    <>
      <Toaster />
      <a
        href="#main"
        className="bg-coal focus-ring type-caps sr-only z-50 px-4 py-4 text-white focus:not-sr-only focus:fixed focus:start-4 focus:top-4"
      >
        {t('nav.skip')}
      </a>
      <div className="relative flex min-h-dvh flex-col overflow-x-clip bg-white">
        <header className="column tablet:max-desktop:w-full tablet:max-desktop:px-10 tablet:h-28 desktop:h-32 desktop:pt-10 pointer-events-none absolute inset-x-0 top-0 z-20 flex h-16 items-center justify-end">
          <AccountCorner className="pointer-events-auto" />
        </header>
        <main id="main" tabIndex={-1} className="grow outline-none">
          <Suspense
            fallback={
              <div className="bg-coal flex h-dvh items-center justify-center text-white">
                <Spinner size="lg" />
              </div>
            }
          >
            <div key={pathname} className="page-in">
              <Outlet />
            </div>
          </Suspense>
        </main>
        <SiteFooter />
      </div>
      <ScrollRestoration />
    </>
  );
}
