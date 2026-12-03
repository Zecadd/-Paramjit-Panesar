'use client';

import RouteError from './error';
import './globals.css';

/** Replaces the root layout when the layout itself fails, so even then the page shows the phone and address. */
export default function GlobalError(props: { error: Error & { digest?: string }; reset: () => void }) {
  return (
    <html lang="en">
      <body>
        <RouteError {...props} />
      </body>
    </html>
  );
}
