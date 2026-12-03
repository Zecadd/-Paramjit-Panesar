'use client';

import { useEffect } from 'react';
import { BRAND, OFFICE, PHONES } from '@/data/site';
import { telHref } from '@/lib/utils';

/**
 * Error boundary for every route. Instead of Next's bare "Application error" text (which Google indexed for
 * /punjabi-hindi-speaking-doctor-sacramento), it shows how to reach the office. A chunk that failed to load
 * (HTML from an older deploy) is retried once with a full reload, which fetches HTML that matches the live chunks.
 */
export default function RouteError({ error, reset }: { error: Error & { digest?: string }; reset: () => void }) {
  useEffect(() => {
    if (error.name !== 'ChunkLoadError' && !/Loading (CSS )?chunk/i.test(error.message)) return;
    try {
      const key = `chunk-reload:${location.pathname}`;
      if (sessionStorage.getItem(key)) return;
      sessionStorage.setItem(key, '1');
      location.reload();
    } catch {
      // No sessionStorage: show the fallback rather than risk a reload loop.
    }
  }, [error]);

  return (
    <div role="alert" className="mx-auto max-w-3xl px-4 py-16 text-navy-900 sm:px-6">
      <p className="text-2xl font-bold">This page did not load completely.</p>
      <p className="mt-4 text-lg">
        Reload the page, or contact {BRAND.name} directly: call{' '}
        <a href={telHref(PHONES.main.tel)} className="font-semibold text-teal-800 underline">
          {PHONES.main.display}
        </a>{' '}
        or visit {OFFICE.line}.
      </p>
      <button type="button" onClick={() => reset()} className="btn btn-primary mt-6">
        Try again
      </button>
    </div>
  );
}
