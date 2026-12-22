import { isLive, PAGE_META, type PageKey } from '@/data/pages';
import { ELK_GROVE_NOTE, LANGUAGES_SENTENCE, PROVIDER } from '@/data/practice';
import { SEARCH_SNIPPETS } from '@/data/search-snippets';
import { BOOKING_URL, OFFICE, PHONES, absoluteUrl } from '@/data/site';
import { ELK_GROVE_ROUTES, ELK_GROVE_ROUTE_QUALIFICATION, FIRST_VISIT_STEPS, LANGUAGE_STEPS, PLAN_CHECKS, SELF_PAY_STEPS, SERVICES_SUMMARY } from '@/data/visit-guidance';

export const searchOpening = (key: PageKey) => SEARCH_SNIPPETS[key as keyof typeof SEARCH_SNIPPETS]?.opening;

const call = `Call ${PHONES.main.display}`;
const lines = (heading: string, entries: readonly string[]) => [heading, ...entries.map((entry) => `- ${entry}`)].join('\n');

export function visitGuidance(key: PageKey): string | undefined {
  switch (key) {
    case 'services':
      return lines('Services and how to book', SERVICES_SUMMARY.map(({ title, scope, detail }) => {
        const guide = detail && isLive(PAGE_META[detail]) ? ` ${absoluteUrl(PAGE_META[detail].path)}` : '';
        return `${title}. ${scope} ${PROVIDER.name} sees patients through the South Sacramento office at ${OFFICE.line}. ${call} to book.${guide}`;
      }));
    case 'elkGrove':
      return lines('Getting here from Elk Grove', [ELK_GROVE_NOTE, ELK_GROVE_ROUTE_QUALIFICATION, ...ELK_GROVE_ROUTES.map(({ zip, route }) => `${zip}: ${route} Destination: ${OFFICE.line}`)]);
    case 'insurance':
    case 'medicare':
    case 'mediCal':
    case 'nivano':
      return lines('Plan verification before your visit (What to check | Whom to contact | What to bring)', PLAN_CHECKS[key].map((row) => {
        const guide = 'guide' in row && row.guide;
        const liveGuide = guide && Object.values(PAGE_META).some((page) => page.path === guide.href && isLive(page));
        return `${row.label}: ${row.check} | ${row.contact} | ${row.bring}${liveGuide ? ` ${guide.label}: ${absoluteUrl(guide.href)}` : ''}`;
      }));
    case 'selfPay':
      return lines('What to ask for a self-pay estimate', [`${call}${SELF_PAY_STEPS[0]}`, ...SELF_PAY_STEPS.slice(1), 'People who do not use insurance have a federal right to a written Good Faith Estimate of expected charges.']);
    case 'languages':
      return lines('Request your preferred visit language', [PROVIDER.name, LANGUAGES_SENTENCE, OFFICE.line, `Call Apollo Physicians at ${PHONES.main.display}.`, ...LANGUAGE_STEPS]);
    case 'faq':
      return lines('First-visit checklist', [...FIRST_VISIT_STEPS, `${call} to reach the office${BOOKING_URL ? ` or book online: ${BOOKING_URL}` : '.'}`]);
    default:
      return undefined;
  }
}
