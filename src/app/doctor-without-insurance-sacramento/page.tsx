import { Phone } from 'lucide-react';
import { SELF_PAY_STEPS } from '@/data/visit-guidance';
import { ContentPage } from '@/components/page/ContentPage';
import { OfficePhoneLink } from '@/components/page/OfficePhoneLink';
import { BookOnlineButton } from '@/components/ui/BookOnlineButton';
import { ButtonLink } from '@/components/ui/Button';
import { Section } from '@/components/ui/Section';
import { SELF_PAY, SELF_PAY_DIRECT_ANSWER } from '@/data/content';
import { PAGE_META } from '@/data/pages';
import { PHONES } from '@/data/site';
import { assertLive } from '@/lib/page-guard';
import { buildMetadata } from '@/lib/seo';
import { telHref } from '@/lib/utils';

export const metadata = buildMetadata({
  title: PAGE_META.selfPay.title,
  description: PAGE_META.selfPay.description,
  path: PAGE_META.selfPay.path,
});

const GOOD_FAITH_ESTIMATE_URL = 'https://www.cms.gov/initiatives/your-patient-rights/medical-bill-rights/get-help/guides-resources/what-good-faith-estimate';

function EstimateChecklist() {
  // Self-pay fee and payment-terms client gate is pending. Ask the office for a visit-specific estimate.
  return (
    <Section id="self-pay-estimate" headingId="self-pay-estimate-heading" title="What to ask for a self-pay estimate">
      <ol className="max-w-3xl list-decimal space-y-3 pl-5 text-navy-800 marker:font-semibold">
        <li>Call <OfficePhoneLink />{SELF_PAY_STEPS[0]}</li>
        <li>{SELF_PAY_STEPS[1]}</li>
        <li>{SELF_PAY_STEPS[2]}</li>
      </ol>
      {/* Federal patient right (No Surprises Act), not a practice fee claim; the office's estimate workflow still needs billing sign-off. */}
      <p className="mt-4 max-w-3xl text-navy-800">
        If you are not using insurance, federal rules give you the right to a written Good Faith Estimate of expected
        charges. You can ask for one before you schedule, and you should get one without asking when you book at least 3 business
        days ahead.{' '}
        <a href={GOOD_FAITH_ESTIMATE_URL} target="_blank" rel="noopener noreferrer" className="font-semibold text-teal-800 underline">
          How Good Faith Estimates work (CMS)
        </a>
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

export default function DoctorWithoutInsurancePage() {
  assertLive('selfPay');
  return <ContentPage pageKey="selfPay" content={SELF_PAY} directAnswer={SELF_PAY_DIRECT_ANSWER} before={<EstimateChecklist />} />;
}
