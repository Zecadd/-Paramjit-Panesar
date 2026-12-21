/**
 * Source record for every distance and drive-time claim the site may publish (SEO_PLAN.md section 5, rule 9).
 * src/__tests__/seo-sprint.test.ts fails when an indexable page shows a figure that is not in `figures` here.
 * To add a figure, read it in a map first and fill in every field. Never estimate.
 */
export interface LocalFact {
  /** The exact figures this record supports, as printed on the pages. */
  figures: readonly string[];
  origin: string;
  destination: string;
  mode: 'car' | 'walk';
  timeOfDay: string;
  source: string;
  /** YYYY-MM-DD. */
  date: string;
}

const CLINIC = 'Apollo Physicians office, South Sacramento';

export const LOCAL_FACTS: readonly LocalFact[] = [
  {
    figures: ['12 minutes', '6.6 miles'],
    origin: 'Elk Grove, CA 95758, via Laguna Blvd and Franklin Blvd',
    destination: CLINIC,
    mode: 'car',
    timeOfDay: 'Not recorded; read as "leave now", usual traffic',
    source: 'Google Maps (docs/seo/client-confirmations.md, item 20)',
    date: '2026-11-06',
  },
  {
    figures: ['12 minutes', '6.8 miles'],
    origin: 'Elk Grove, CA 95624, via Bond Rd and CA-99 North',
    destination: CLINIC,
    mode: 'car',
    timeOfDay: 'Not recorded; read as "leave now", usual traffic',
    source: 'Google Maps (docs/seo/client-confirmations.md, item 20)',
    date: '2026-11-06',
  },
  {
    figures: ['0.4 mile', '9-minute'],
    origin: CLINIC,
    destination: 'Methodist Hospital of Sacramento, 7500 Hospital Dr',
    mode: 'walk',
    timeOfDay: 'Not applicable (distance on foot)',
    source: 'Owner-supplied; also read in Google Maps (docs/seo/client-confirmations.md, item 19)',
    date: '2026-11-06',
  },
];
