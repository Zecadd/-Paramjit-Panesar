import Link from 'next/link';
import { ContentPage } from '@/components/page/ContentPage';
import { Section } from '@/components/ui/Section';
import { NEW_PATIENTS, NEW_PATIENTS_DIRECT_ANSWER } from '@/data/content';
import { PAGE_META } from '@/data/pages';
import { assertLive } from '@/lib/page-guard';
import { buildMetadata } from '@/lib/seo';

export const metadata = buildMetadata({
  title: PAGE_META.newPatients.title,
  description: PAGE_META.newPatients.description,
  path: PAGE_META.newPatients.path,
});

export default function NewPatientsPage() {
  assertLive('newPatients');
  return (
    <ContentPage
      pageKey="newPatients"
      content={NEW_PATIENTS}
      directAnswer={NEW_PATIENTS_DIRECT_ANSWER}
      before={(
        <Section id="first-visit-options" headingId="new-patients-options-heading" title="Plan your first visit">
          <ul className="space-y-3 text-navy-800">
            <li>
              <Link href={PAGE_META.selfPay.path} className="font-semibold text-teal-800 underline">How to arrange a self-pay visit</Link>{' '}
              if you plan to pay without insurance.
            </li>
            <li>
              <Link href={PAGE_META.faq.path} className="font-semibold text-teal-800 underline">Questions about your first visit</Link>{' '}
              covers what to bring and how to get here.
            </li>
          </ul>
        </Section>
      )}
    />
  );
}
