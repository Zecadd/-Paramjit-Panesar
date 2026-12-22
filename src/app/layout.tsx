import type { Metadata, Viewport } from 'next';
import type { ReactNode } from 'react';
import { Analytics } from '@/components/layout/Analytics';
import { ClickTracker } from '@/components/layout/ClickTracker';
import { Footer } from '@/components/layout/Footer';
import { Header } from '@/components/layout/Header';
import { MobileCallBar } from '@/components/layout/MobileCallBar';
import { EmergencyNote } from '@/components/page/EmergencyNote';
import { TransitionNotice } from '@/components/layout/TransitionNotice';
import { MAIN_NAV } from '@/data/navigation';
import { PAGE_META } from '@/data/pages';
import { BRAND, OFFICE, SITE_URL } from '@/data/site';
import './globals.css';

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: {
    default: `${BRAND.name} | Sacramento`,
    template: '%s',
  },
  description: `${BRAND.name}, family medicine at ${OFFICE.line}.`,
  applicationName: BRAND.name,
  // No formatDetection: Next.js prints "telephone=no" for any value given, which switches off tap-to-call detection.
  openGraph: {
    siteName: BRAND.name,
    type: 'website',
    locale: 'en_US',
  },
};

export const viewport: Viewport = {
  width: 'device-width',
  initialScale: 1,
  themeColor: '#0b1f33',
};

const KNOWN_PATHS = Object.values(PAGE_META).map((page) => page.path);

/**
 * Deploy-skew recovery. HTML saved before a deploy (by Google's renderer, a CDN or a browser tab) names JS chunks that
 * the new deploy no longer serves (404), which made Next show "Application error" instead of the page. On the first
 * failed /_next/static script, reload once per path to fetch HTML that matches the live chunks. The sessionStorage
 * guard stops a reload loop; without sessionStorage it does nothing.
 */
const CHUNK_RECOVERY = `addEventListener('error',function(e){var t=e.target;if(!t||t.tagName!=='SCRIPT'||(t.src||'').indexOf('/_next/static/')<0)return;try{var k='chunk-reload:'+location.pathname;if(sessionStorage.getItem(k))return;sessionStorage.setItem(k,'1');location.reload()}catch(_){}},true);`;

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en">
      <head>
        <script dangerouslySetInnerHTML={{ __html: CHUNK_RECOVERY }} />
      </head>
      <body className="flex min-h-dvh flex-col pb-[4.5rem] md:pb-0">
        <a
          href="#main-content"
          className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-[70] focus:rounded-md focus:bg-white focus:px-4 focus:py-3 focus:font-semibold focus:text-navy-900 focus:shadow-card"
        >
          Skip to main content
        </a>
        <TransitionNotice />
        <Header nav={MAIN_NAV} />
        <main id="main-content" tabIndex={-1} className="flex-1 focus:outline-none">
          {children}
          <EmergencyNote />
        </main>
        <Footer />
        <MobileCallBar />
        <ClickTracker knownPaths={KNOWN_PATHS} />
        <Analytics knownPaths={KNOWN_PATHS} />
      </body>
    </html>
  );
}
