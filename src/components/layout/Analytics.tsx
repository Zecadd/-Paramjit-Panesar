'use client';

import { usePathname } from 'next/navigation';
import { useReportWebVitals } from 'next/web-vitals';
import { useCallback, useEffect, useRef } from 'react';
import { registerAnalyticsSink, visitorOptedOut } from '@/lib/analytics';
import { GA4_CONFIG, ga4ClickSink, sendVital, type Gtag, type Vital } from '@/lib/ga4';

const GA_ID = process.env.NEXT_PUBLIC_GA_ID;

/** Loads nothing until NEXT_PUBLIC_GA_ID is set (see DEPLOY_CHECKLIST.md: the privacy policy comes first). */
export function Analytics({ knownPaths }: { knownPaths: readonly string[] }) {
  return GA_ID ? <Ga4 id={GA_ID} knownPaths={knownPaths} /> : null;
}

/** Queues a call for Google's script, which reads window.dataLayer once it has loaded. It needs the `arguments` object. */
const gtag: Gtag = function () {
  const w = window as Window & { dataLayer?: unknown[] };
  // eslint-disable-next-line prefer-rest-params
  (w.dataLayer ??= []).push(arguments);
};

const optedOut = () => visitorOptedOut(navigator as Navigator & { globalPrivacyControl?: boolean });

function Ga4({ id, knownPaths }: { id: string; knownPaths: readonly string[] }) {
  const pathname = usePathname();
  const path = knownPaths.includes(pathname) ? pathname : 'other';

  useEffect(() => {
    if (optedOut()) return;
    gtag('js', new Date());
    gtag('config', id, GA4_CONFIG);
    const script = document.createElement('script');
    script.async = true;
    script.src = `https://www.googletagmanager.com/gtag/js?id=${encodeURIComponent(id)}`;
    document.head.appendChild(script);
    return registerAnalyticsSink(ga4ClickSink(gtag));
  }, [id]);

  useEffect(() => {
    if (!optedOut()) gtag('event', 'page_view', { page_path: path, page_location: `${window.location.origin}${path === 'other' ? '/other' : path}` });
  }, [path]);

  // Stable on purpose: useReportWebVitals registers its observers again each time the callback changes.
  const landingPath = useRef(path);
  useReportWebVitals(
    useCallback((metric: Vital) => {
      if (!optedOut()) sendVital(gtag, metric, landingPath.current);
    }, []),
  );

  return null;
}
