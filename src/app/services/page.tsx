import Link from 'next/link';
import { ContentPage } from '@/components/page/ContentPage';
import { OfficePhoneLink } from '@/components/page/OfficePhoneLink';
import { Section } from '@/components/ui/Section';
import { SERVICES, SERVICES_DIRECT_ANSWER } from '@/data/content';
import { isLive, PAGE_META, type PageKey } from '@/data/pages';
import { PROVIDER, TELEMEDICINE } from '@/data/practice';
import { OFFICE } from '@/data/site';
import { assertLive } from '@/lib/page-guard';
import { buildMetadata } from '@/lib/seo';

export const metadata = buildMetadata({
  title: PAGE_META.services.title,
  description: PAGE_META.services.description,
  path: PAGE_META.services.path,
});

const SERVICES_SUMMARY: readonly { title: string; scope: string; detail?: PageKey }[] = [
  { title: 'Annual physicals and preventive care', scope: 'A preventive visit to review your health history, do a physical exam, and discuss screenings or vaccines.', detail: 'annualPhysical' },
  { title: 'School and sports physicals', scope: 'Bring the school, team, or league form. Ask whether the office can see your child’s age group when you book.', detail: 'sportsPhysical' },
  { title: 'Vaccinations', scope: 'Ask which vaccinations the office can provide for your visit and bring your vaccine record if available.' },
  { title: 'Ongoing care for diabetes and high blood pressure', scope: 'Follow-up visits let you review how you are doing and discuss your care plan with your physician.' },
  { title: 'California telemedicine', scope: `${TELEMEDICINE} Ask whether your visit can be done remotely.` },
];

function ServiceSummary() {
  return (
    <Section id="service-summary" headingId="service-summary-heading" title="Services and how to book">
      <dl className="grid gap-4 sm:grid-cols-2">
        {SERVICES_SUMMARY.map(({ title, scope, detail }) => (
          <div key={title} className="card">
            <dt className="font-semibold text-navy-900">{title}</dt>
            <dd className="mt-2 space-y-2 text-navy-800">
              <p>{scope}</p>
              <p>{PROVIDER.name} sees patients through the South Sacramento office at {OFFICE.line}. Call <OfficePhoneLink /> to book.</p>
              {detail && isLive(PAGE_META[detail]) && (
                <p><Link href={PAGE_META[detail].path} className="font-semibold text-teal-800 underline">What to expect at your {detail === 'annualPhysical' ? 'annual physical' : 'school or sports physical'}</Link>.</p>
              )}
            </dd>
          </div>
        ))}
      </dl>
      <p className="mt-4 max-w-3xl text-navy-800">
        <Link href={PAGE_META.panesar.path} className="font-semibold text-teal-800 underline">Meet Dr. Paramjit Panesar</Link>{' '}
        and see his credentials and visit languages. If you plan to pay without insurance, see{' '}
        <Link href={PAGE_META.selfPay.path} className="font-semibold text-teal-800 underline">How to arrange a self-pay visit</Link>.
      </p>
    </Section>
  );
}

export default function ServicesPage() {
  assertLive('services');
  return <ContentPage pageKey="services" content={SERVICES} directAnswer={SERVICES_DIRECT_ANSWER} before={<ServiceSummary />} />;
}
