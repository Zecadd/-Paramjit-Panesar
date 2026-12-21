import { PAGE_META, type PageKey } from '@/data/pages';
import { PROVIDER, TELEMEDICINE } from '@/data/practice';
import { ELK_GROVE_DRIVE, OFFICE } from '@/data/site';

export const PLAN_CHECKS = {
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
      label: 'IPA assignment (Nivano Physicians network)',
      check: 'Ask whether your plan assigns your PCP through the Nivano Physicians network and which doctor is assigned.',
      contact: 'Ask your health plan about the medical group and assignment.',
      bring: 'Insurance card and photo ID.',
      guide: { href: PAGE_META.nivano.path, label: 'Choosing a PCP through the Nivano Physicians network' },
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
      label: 'IPA assignment (Nivano Physicians network)',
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

export const SERVICES_SUMMARY: readonly { title: string; scope: string; detail?: PageKey }[] = [
  { title: 'Annual physicals and preventive care', scope: 'A preventive visit to review your health history, do a physical exam, and discuss screenings or vaccines.', detail: 'annualPhysical' },
  { title: 'School and sports physicals', scope: 'Bring the school, team, or league form. Ask whether the office can see your child’s age group when you book.', detail: 'sportsPhysical' },
  { title: 'Vaccinations', scope: 'Ask which vaccinations the office can provide for your visit and bring your vaccine record if available.' },
  { title: 'Ongoing care for diabetes and high blood pressure', scope: 'Follow-up visits let you review how you are doing and discuss your care plan with your physician.' },
  { title: 'California telemedicine', scope: `${TELEMEDICINE} Ask whether your visit can be done remotely.` },
];

export const ELK_GROVE_ROUTES = [
  { zip: '95624', route: `About ${ELK_GROVE_DRIVE.minutes} minutes via ${ELK_GROVE_DRIVE.routeFrom95624} (6.8 miles).` },
  { zip: '95757', route: 'Use the directions link for an estimate from your starting address.' },
  { zip: '95758', route: `About ${ELK_GROVE_DRIVE.minutes} minutes via ${ELK_GROVE_DRIVE.routeFrom95758} (${ELK_GROVE_DRIVE.milesFrom95758} miles), or via ${ELK_GROVE_DRIVE.altRouteFrom95758}.` },
] as const;

export const ELK_GROVE_ROUTE_QUALIFICATION = `Route estimates from Google Maps in usual traffic, checked ${ELK_GROVE_DRIVE.checked}. Actual drive time depends on your starting point and traffic.`;

export const SELF_PAY_STEPS = [
  ', say you will pay without insurance (self-pay, also called cash pay), and ask for an estimate of what a standard visit includes.',
  'Ask whether anything may be charged separately, such as labs, vaccines, or tests ordered through an outside provider.',
  'Confirm when payment is due, what you should expect to pay at the visit, and which payment methods the office accepts.',
] as const;

export const LANGUAGE_STEPS = [
  'Ask for a visit with Dr. Panesar and say whether you prefer English, Punjabi, or Hindi.',
  'Ask the office to note your language preference when confirming the appointment.',
] as const;

export const FIRST_VISIT_STEPS = [
  'Confirm your exact insurance plan and network, or ask how to arrange a self-pay visit.',
  'Bring a photo ID and your insurance card if you are using insurance.',
  `Go to the South Sacramento office at ${OFFICE.line}.`,
] as const;
