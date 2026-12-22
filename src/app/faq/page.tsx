import { FIRST_VISIT_STEPS } from '@/data/visit-guidance';
import Link from 'next/link';
import type { ReactNode } from 'react';
import { ContentPage } from '@/components/page/ContentPage';
import { OfficePhoneLink } from '@/components/page/OfficePhoneLink';
import { Section } from '@/components/ui/Section';
import { FAQ_DIRECT_ANSWER, FAQ_HUB } from '@/data/content';
import { PAGE_META } from '@/data/pages';
import { BOOKING_URL } from '@/data/site';
import { assertLive } from '@/lib/page-guard';
import { buildMetadata } from '@/lib/seo';
import type { FaqItem, NavLink } from '@/types';

export const metadata = buildMetadata({
  title: PAGE_META.faq.title,
  description: PAGE_META.faq.description,
  path: PAGE_META.faq.path,
});

const FAQ_LINKS: Readonly<Partial<Record<string, readonly NavLink[]>>> = {
  'Does Apollo Physicians offer telemedicine visits?': [
    { label: 'telemedicine visits', href: PAGE_META.services.path },
  ],
  'Does Apollo Physicians have more than one office?': [
    { label: 'contact page', href: PAGE_META.contact.path },
  ],
  'How do I find out if Apollo Physicians accepts my insurance?': [
    { label: 'Apollo Physicians insurance page', href: PAGE_META.insurance.path },
    { label: 'self-pay visit', href: PAGE_META.selfPay.path },
  ],
};

function renderLinkedAnswer({ question, answer }: FaqItem): ReactNode {
  const links = FAQ_LINKS[question];
  if (!links) return answer;

  const parts: ReactNode[] = [];
  let remaining = answer;
  for (const { label, href } of links) {
    const start = remaining.indexOf(label);
    if (start < 0) continue;
    parts.push(remaining.slice(0, start), <Link key={href} href={href} className="font-semibold text-teal-800 underline">{label}</Link>);
    remaining = remaining.slice(start + label.length);
  }
  return <>{parts}{remaining}</>;
}

function FirstVisitChecklist() {
  return (
    <Section id="first-visit-checklist" headingId="first-visit-checklist-heading" title="First-visit checklist">
      <ul className="max-w-3xl list-disc space-y-3 pl-5 text-navy-800">
        <li>{FIRST_VISIT_STEPS[0]}</li>
        <li>{FIRST_VISIT_STEPS[1]}</li>
        <li>{FIRST_VISIT_STEPS[2]}{' '}<Link href={PAGE_META.contact.path} className="font-semibold text-teal-800 underline">See directions</Link>.</li>
        <li>
          Call <OfficePhoneLink /> to reach the office
          {BOOKING_URL && <> or <a href={BOOKING_URL} target="_blank" rel="noopener noreferrer" className="font-semibold text-teal-800 underline">book online<span className="sr-only"> (opens in a new tab)</span></a></>}.
        </li>
      </ul>
    </Section>
  );
}

export default function FaqPage() {
  assertLive('faq');
  return <ContentPage pageKey="faq" content={FAQ_HUB} directAnswer={FAQ_DIRECT_ANSWER} before={<FirstVisitChecklist />} renderFaqAnswer={renderLinkedAnswer} />;
}
