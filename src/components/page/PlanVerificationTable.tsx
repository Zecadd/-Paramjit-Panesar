import { PLAN_CHECKS } from '@/data/visit-guidance';
import Link from 'next/link';
import { OfficePhoneLink } from '@/components/page/OfficePhoneLink';
import { Section } from '@/components/ui/Section';
import { PAGE_META } from '@/data/pages';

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
