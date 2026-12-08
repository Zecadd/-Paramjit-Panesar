import { SELF_PAY_STEPS } from '@/data/visit-guidance';
import { ContentPage } from '@/components/page/ContentPage';
import { OfficePhoneLink } from '@/components/page/OfficePhoneLink';
import { Section } from '@/components/ui/Section';
import { SELF_PAY, SELF_PAY_DIRECT_ANSWER } from '@/data/content';
import { PAGE_META } from '@/data/pages';
import { assertLive } from '@/lib/page-guard';
import { buildMetadata } from '@/lib/seo';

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
        If you are not using insurance, federal rules let you ask for a written Good Faith Estimate of expected charges
        before your visit.{' '}
        <a href={GOOD_FAITH_ESTIMATE_URL} target="_blank" rel="noopener noreferrer" className="font-semibold text-teal-800 underline">
          How Good Faith Estimates work (CMS)
        </a>
      </p>
    </Section>
  );
}

export default function DoctorWithoutInsurancePage() {
  assertLive('selfPay');
  return <ContentPage pageKey="selfPay" content={SELF_PAY} directAnswer={SELF_PAY_DIRECT_ANSWER} before={<EstimateChecklist />} />;
}
