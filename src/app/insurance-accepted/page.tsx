import { Phone } from 'lucide-react';
import { ContentPage } from '@/components/page/ContentPage';
import { InsuranceLookup } from '@/components/page/InsuranceLookup';
import { PlanVerificationTable } from '@/components/page/PlanVerificationTable';
import { ButtonLink } from '@/components/ui/Button';
import { BookOnlineButton } from '@/components/ui/BookOnlineButton';
import { Section } from '@/components/ui/Section';
import { INSURANCE, INSURANCE_LOOKUP } from '@/data/content';
import { PAGE_META } from '@/data/pages';
import { INSURANCE_LIST_DATE } from '@/data/practice';
import { SEARCH_SNIPPETS } from '@/data/search-snippets';
import { PHONES } from '@/data/site';
import { assertLive } from '@/lib/page-guard';
import { buildMetadata } from '@/lib/seo';
import { telHref } from '@/lib/utils';

export const metadata = buildMetadata({
  title: PAGE_META.insurance.title,
  description: PAGE_META.insurance.description,
  searchDescription: SEARCH_SNIPPETS.insurance.description,
  path: PAGE_META.insurance.path,
});

function PlanVerification() {
  return (
    <section id="verify-plan" aria-labelledby="verify-plan-heading" className="mt-4 max-w-3xl rounded-lg border border-teal-200 bg-white p-3 text-sm text-navy-900 sm:p-4">
      <h2 id="verify-plan-heading" className="font-bold">Verify your plan before booking</h2>
      <ol className="mt-2 list-decimal space-y-1.5 pl-5 leading-snug marker:font-semibold">
        <li>Check the exact plan name and medical group or network on your insurance card.</li>
        <li>
          Check eligibility separately for <strong>Original Medicare</strong>, <strong>Medicare Advantage</strong>,{' '}
          <strong>Medi-Cal managed-care plans</strong>, and <strong>IPA assignment</strong> (such as the Nivano Physicians network).
        </li>
        <li>
          Call <a href={telHref(PHONES.main.tel)} className="whitespace-nowrap font-semibold text-teal-800 underline">{PHONES.main.display}</a>{' '}
          before booking to confirm your specific plan or ask how visits without insurance are handled.
        </li>
      </ol>
    </section>
  );
}

/** The accepted plans by coverage type, each with its next step (filterable). Last-provided date and a confirm note sit around it. */
function PlansTable() {
  return (
    <Section id="plans" headingId="insurance-plans-heading" title="Look up your plan" description={`Provided by the practice on ${INSURANCE_LIST_DATE}.`}>
      <InsuranceLookup rows={INSURANCE_LOOKUP} />
      <p className="mt-4 max-w-3xl text-navy-800">
        Accepted plans vary by provider. Please call {PHONES.main.display} to confirm coverage and provider availability before your visit.
      </p>
      <div className="mt-6 flex flex-wrap gap-3">
        <ButtonLink href={telHref(PHONES.main.tel)} variant="primary">
          <Phone className="h-5 w-5" aria-hidden="true" />
          Call {PHONES.main.display}
        </ButtonLink>
        <BookOnlineButton />
      </div>
    </Section>
  );
}

export default function InsurancePage() {
  assertLive('insurance');
  return (
    <ContentPage
      pageKey="insurance"
      content={INSURANCE}
      directAnswer={SEARCH_SNIPPETS.insurance.opening}
      afterOpening={<PlanVerification />}
      before={<><PlanVerificationTable plan="insurance" /><PlansTable /></>}
    />
  );
}
