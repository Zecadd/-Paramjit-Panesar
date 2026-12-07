import Link from 'next/link';
import { OfficePhoneLink } from '@/components/page/OfficePhoneLink';
import { Section } from '@/components/ui/Section';
import { PAGE_META } from '@/data/pages';
import { PROVIDER } from '@/data/practice';

const PLAN_CHECKS = {
  insurance: [
    {
      label: 'Original Medicare',
      check: 'Confirm how Original Medicare applies to the family medicine visit.',
      contact: 'Ask Apollo Physicians about the visit.',
      bring: 'Medicare card, any supplement card, and photo ID.',
      guide: { href: PAGE_META.medicare.path, label: 'Original Medicare visits' },
    },
    {
      label: 'Medicare Advantage',
      check: 'Confirm the exact Advantage plan and network before booking.',
      contact: 'Check with the plan and confirm with Apollo Physicians.',
      bring: 'Medicare Advantage plan card and photo ID.',
    },
    {
      label: 'Medi-Cal managed-care plans',
      check: 'Check your managed-care plan, network, and assigned primary care physician (PCP).',
      contact: 'Call member services using your plan card.',
      bring: 'Medi-Cal Benefits Identification Card, plan card, and photo ID.',
      guide: { href: PAGE_META.mediCal.path, label: 'Medi-Cal PCP assignment' },
    },
    {
      label: 'IPA assignment (Nivano Physicians)',
      check: 'Ask whether your plan assigns your PCP through Nivano Physicians and which doctor is assigned.',
      contact: 'Ask your health plan about the medical group and assignment.',
      bring: 'Insurance card and photo ID.',
      guide: { href: PAGE_META.nivano.path, label: 'Choosing a PCP through Nivano Physicians' },
    },
  ],
  medicare: [
    {
      label: 'Original Medicare',
      check: 'Ask how your coverage applies to your first visit and mention any supplement.',
      contact: 'Ask Apollo Physicians about the visit. Use Medicare.gov for general benefit questions.',
      bring: 'Medicare card, any Medigap card, and photo ID.',
    },
    {
      label: 'Medicare Advantage',
      check: `Ask if your specific plan covers a visit with ${PROVIDER.name} at Apollo Physicians.`,
      contact: 'Use your plan card to reach member services, then confirm the plan with the office.',
      bring: 'Medicare card, Medicare Advantage card, and photo ID.',
    },
  ],
  mediCal: [
    {
      label: 'Medi-Cal managed-care plans',
      check: `Ask whether your plan can assign ${PROVIDER.name} as your PCP at Apollo Physicians and when an assignment change takes effect.`,
      contact: 'Call your managed-care plan or use its member website. Confirm with the practice before booking.',
      bring: 'Your Medi-Cal Benefits Identification Card, your managed-care plan card, and photo ID.',
    },
  ],
  nivano: [
    {
      label: 'IPA assignment (Nivano Physicians)',
      check: `Confirm that your coverage uses the Nivano Physicians network and whether you can choose ${PROVIDER.name} as your PCP.`,
      contact: 'Ask your health plan to confirm the medical group, assigned PCP, and effective date. Then call Apollo Physicians to book.',
      bring: 'The insurance card for the plan that assigns your PCP and photo ID.',
    },
  ],
} satisfies Record<string, readonly {
  label: string;
  check: string;
  contact: string;
  bring: string;
  guide?: { href: string; label: string };
}[]>;

const CELL = 'border-b border-warm-300 px-3 py-3 align-top';

export function PlanVerificationTable({ plan }: { plan: keyof typeof PLAN_CHECKS }) {
  const rows = PLAN_CHECKS[plan];
  return (
    <Section id="plan-verification" headingId="plan-verification-heading" title="Plan verification before your visit">
      <div className="max-w-full overflow-x-auto" role="region" aria-labelledby="plan-verification-heading" tabIndex={0}>
        <table className="w-full min-w-[28rem] border-collapse text-left text-navy-800">
          <caption className="sr-only">What to verify and bring to Apollo Physicians by coverage type</caption>
          <thead>
            <tr>
              {['What to check', 'Whom to contact', 'What to bring'].map((heading) => (
                <th key={heading} scope="col" className="border-b-2 border-navy-700 px-3 py-2 font-semibold text-navy-900">{heading}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {rows.map((row) => (
              <tr key={row.label}>
                <th scope="row" className={`${CELL} font-normal`}>
                  <strong className="block text-navy-900">{row.label}</strong>
                  {row.check}
                  {'guide' in row && row.guide && (
                    <Link href={row.guide.href} className="mt-1 block font-semibold text-teal-800 underline">{row.guide.label}</Link>
                  )}
                </th>
                <td className={CELL}>{row.contact}</td>
                <td className={CELL}>{row.bring}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <p className="mt-4 text-navy-800">
        {plan !== 'insurance' && (
          <>
            <Link href={PAGE_META.insurance.path} className="font-semibold text-teal-800 underline">Check your exact plan and network</Link>{' '}
            before you book.{' '}
          </>
        )}
        Call Apollo Physicians at <OfficePhoneLink /> to confirm your coverage before the visit.
      </p>
    </Section>
  );
}
