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

function EstimateChecklist() {
  // Self-pay fee and payment-terms client gate is pending. Ask the office for a visit-specific estimate.
  return (
    <Section id="self-pay-estimate" headingId="self-pay-estimate-heading" title="What to ask for a self-pay estimate">
      <ol className="max-w-3xl list-decimal space-y-3 pl-5 text-navy-800 marker:font-semibold">
        <li>Call <OfficePhoneLink />{SELF_PAY_STEPS[0]}</li>
        <li>{SELF_PAY_STEPS[1]}</li>
        <li>{SELF_PAY_STEPS[2]}</li>
      </ol>
    </Section>
  );
}

export default function DoctorWithoutInsurancePage() {
  assertLive('selfPay');
  return <ContentPage pageKey="selfPay" content={SELF_PAY} directAnswer={SELF_PAY_DIRECT_ANSWER} before={<EstimateChecklist />} />;
}
