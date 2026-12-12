import type { AnalyticsSink, EventName } from '@/lib/analytics';

/**
 * Google Analytics 4 adapter. Every call sends a fixed event name, a known site path and, for clicks, the place on the
 * page. No query string, link text or form value can reach it (see analytics.ts), and the advertising features are off.
 */

export type Gtag = (...args: unknown[]) => void;

/** GA4 event names for the site's own events. */
const GA4_NAME: Record<EventName, string> = {
  call_click: 'click_call',
  booking_click: 'click_book',
  directions_click: 'click_directions',
};

/** Advertising features stay off, and page views are sent by hand so the address never carries a query string. */
export const GA4_CONFIG = {
  send_page_view: false,
  allow_google_signals: false,
  allow_ad_personalization_signals: false,
} as const;

export function ga4ClickSink(gtag: Gtag): AnalyticsSink {
  return ({ name, path, placement }) => gtag('event', GA4_NAME[name], { page_path: path, placement });
}

export interface Vital {
  name: string;
  value: number;
  rating?: string;
}

/** LCP, INP, CLS and the rest, for field data that Lighthouse cannot measure. CLS is scaled because GA4 wants integers. */
export function sendVital(gtag: Gtag, metric: Vital, path: string): void {
  gtag('event', metric.name, {
    page_path: path,
    value: Math.round(metric.name === 'CLS' ? metric.value * 1000 : metric.value),
    metric_rating: metric.rating,
    non_interaction: true,
  });
}
