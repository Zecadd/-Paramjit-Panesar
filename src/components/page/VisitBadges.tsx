import Link from 'next/link';
import { PAGE_META } from '@/data/pages';
import { ACCEPTING_NEW_PATIENTS, LANGUAGES_SENTENCE } from '@/data/practice';
import { OFFICE_HOURS } from '@/data/site';
import { formatHoursRow } from '@/lib/content-utils';

/**
 * The facts searchers compare before they click, under the buttons of every inner-page hero: new patients, the late
 * Wednesday hours, the doctor's languages and the first-visit checklist. Each links to the page that proves it. All
 * values come from the shared data, so a change to the hours or languages reaches every page at once.
 */
export function VisitBadges() {
  const wednesday = OFFICE_HOURS?.find((row) => row.days.includes('Wednesday'));
  const items = [
    ...(ACCEPTING_NEW_PATIENTS ? [{ label: 'Accepting new patients', href: PAGE_META.newPatients.path }] : []),
    ...(wednesday ? [{ label: `Open ${formatHoursRow(wednesday)}`, href: PAGE_META.contact.path }] : []),
    { label: `Doctor speaks ${LANGUAGES_SENTENCE}`, href: PAGE_META.languages.path },
    { label: 'First-visit checklist', href: `${PAGE_META.newPatients.path}#what-to-bring` },
  ];
  return (
    <ul aria-label="Visit facts" className="mt-6 flex flex-wrap gap-2 text-sm">
      {items.map((item) => (
        <li key={item.label}>
          <Link href={item.href} className="inline-flex min-h-[44px] items-center rounded-full border border-white/40 px-4 font-semibold text-white hover:bg-white/10">
            {item.label}
          </Link>
        </li>
      ))}
    </ul>
  );
}
