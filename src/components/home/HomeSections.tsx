import Link from 'next/link';
import { CheckCircle2, MapPin, Phone, Stethoscope } from 'lucide-react';
import { ReviewButton, ReviewsSection } from '@/components/home/Reviews';
import { DataTable } from '@/components/page/DataTable';
import { FaqList } from '@/components/page/FaqList';
import { VerificationStrip } from '@/components/page/VerificationStrip';
import { ButtonLink } from '@/components/ui/Button';
import { BookOnlineButton } from '@/components/ui/BookOnlineButton';
import { MapEmbed } from '@/components/ui/MapEmbed';
import { Section } from '@/components/ui/Section';
import { CORRIDORS } from '@/data/local-facts';
import { livePages, PAGE_META, type PageKey } from '@/data/pages';
import {
  CONFIRM_PLAN_LINE,
  CREDENTIALS,
  FAMILY_MEDICINE_SERVICES,
  HOME_FAQS,
  INSURANCE_ACCEPTED,
  LANGUAGES_SENTENCE,
  MEDICAL_GROUPS_SENTENCE,
  OTHER_PROVIDERS,
  PROVIDER,
  SPECIALTY,
  TELEMEDICINE,
  WHY_FAMILIES_CHOOSE,
} from '@/data/practice';
import { AREAS_SERVED, DIRECTIONS_URL, LOCATION, OFFICE, PHONES } from '@/data/site';
import { telHref } from '@/lib/utils';

/** Cards that point visitors to the right next page. A card appears only when its page is live. */
const HELP_CARDS: readonly { key: PageKey; title: string; text: string }[] = [
  { key: 'newPatients', title: 'New patients', text: 'Apollo Physicians is accepting new patients. See how to book and what to bring.' },
  { key: 'primaryCare', title: 'Primary care doctor in Sacramento', text: 'What to book, and how to name Dr. Panesar as your primary care doctor.' },
  { key: 'annualPhysical', title: 'Annual physical', text: 'A yearly preventive visit with a physical exam. See what to expect and bring.' },
  { key: 'insurance', title: 'Insurance accepted', text: 'Medicare, Medi-Cal and dual-eligible plans, with a sliding-fee discount for uninsured patients.' },
  { key: 'elkGrove', title: 'Family physician near Elk Grove, CA', text: 'About 12 minutes from Elk Grove by car, with drive times and routes.' },
  { key: 'contact', title: 'Contact and directions', text: 'Address, phone, a map and directions to the South Sacramento office.' },
];

/** Payment pages linked from the insurance section, so each is one click from the home page. */
const PAYMENT_LINKS: readonly { key: PageKey; label: string }[] = [
  { key: 'insurance', label: 'See insurance and payment options' },
  { key: 'medicare', label: 'Seeing a doctor with Medicare' },
  { key: 'mediCal', label: 'Seeing a doctor with Medi-Cal' },
  { key: 'nivano', label: 'Nivano Physicians network patients' },
  { key: 'selfPay', label: 'Seeing a doctor without insurance' },
];

const LINK = 'font-semibold text-teal-800 hover:underline';

/** Everything below the hero and Quick Facts on the home page. Each block uses only facts from the data files. */
export function HomeSections() {
  const live = new Set(livePages().map((page) => page.path));
  const cards = HELP_CARDS.filter((card) => live.has(PAGE_META[card.key].path));
  const neighborhoods = AREAS_SERVED.neighborhoods;

  return (
    <>
      <Section id="how-we-help" headingId="home-help-heading" title="Family doctor and primary care in South Sacramento" eyebrow="Family medicine in Sacramento">
        <div className="grid gap-6 lg:grid-cols-2">
          <div className="space-y-4">
            <p className="text-lg leading-relaxed text-navy-800">
              Family medicine is a primary care specialty, and {PROVIDER.name}, practices it here at a single office on {OFFICE.streetName}. Visits can be
              booked online or by phone.
            </p>
            <p className="text-lg leading-relaxed text-navy-800">
              A family physician cares for people of all ages and is often the first doctor you call. If you are still comparing offices, read{' '}
              <Link href={PAGE_META.chooseDoctor.path} className="font-semibold text-teal-800 hover:underline">
                how to choose a family physician in Sacramento
              </Link>
              , check that the office accepts your insurance, then call {PHONES.main.display} to book.
            </p>
          </div>
          <ul className="grid gap-3 sm:grid-cols-2">
            {cards.map((card) => (
              <li key={card.key} className="card !p-4">
                <h3 className="text-lg font-bold text-navy-900">
                  <Link href={PAGE_META[card.key].path} className="inline-flex min-h-[44px] items-center hover:underline">
                    {card.title}
                  </Link>
                </h3>
                <p className="text-sm text-navy-800">{card.text}</p>
              </li>
            ))}
          </ul>
        </div>
      </Section>

      <Section id="why-families-choose" headingId="home-why-heading" title="Why families choose Apollo Physicians">
        <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {WHY_FAMILIES_CHOOSE.map((reason) => (
            <li key={reason.title} className="card flex flex-col gap-2">
              <h3 className="text-lg font-bold text-navy-900">{reason.title}</h3>
              <p className="text-navy-800">{reason.text}</p>
              {live.has(reason.link.href) ? (
                <Link href={reason.link.href} className={`mt-auto inline-flex min-h-[44px] items-center ${LINK}`}>
                  {reason.link.label}
                </Link>
              ) : null}
            </li>
          ))}
        </ul>
      </Section>

      {live.has(PAGE_META.services.path) && (
        <Section
          id="services"
          headingId="home-services-heading"
          title="Family medicine and primary care services"
          description={`Care with ${PROVIDER.name}, at the South Sacramento office on ${OFFICE.streetName}.`}
          tone="muted"
        >
          <div className="grid gap-6 lg:grid-cols-2">
            <ul className="grid gap-3">
              {FAMILY_MEDICINE_SERVICES.map((service) => (
                <li key={service} className="card flex items-start gap-2 !p-4 font-semibold text-navy-900">
                  <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0 text-teal-700" aria-hidden="true" />
                  {service}
                </li>
              ))}
            </ul>
            <div className="space-y-4 text-navy-800">
              <p className="text-lg leading-relaxed">
                {TELEMEDICINE} Ask when you book whether your visit can be done by telemedicine.
              </p>
              <p>
                Read about all{' '}
                <Link href={PAGE_META.services.path} className={LINK}>
                  family medicine services in Sacramento
                </Link>
                {live.has(PAGE_META.annualPhysical.path) ? (
                  <>
                    , or what happens at an{' '}
                    <Link href={PAGE_META.annualPhysical.path} className={LINK}>
                      annual physical
                    </Link>
                    .
                  </>
                ) : (
                  '.'
                )}
              </p>
            </div>
          </div>
        </Section>
      )}

      <Section headingId="home-provider-heading" title="Your family physician in Sacramento">
        <article className="card flex max-w-3xl flex-col gap-4 sm:flex-row sm:items-start">
          <div className="flex h-20 w-20 shrink-0 items-center justify-center rounded-full bg-teal-50 text-teal-800" aria-hidden="true">
            <Stethoscope className="h-9 w-9" />
          </div>
          <div className="space-y-2">
            <h3 className="text-xl font-bold text-navy-900">
              <Link href={PAGE_META.panesar.path} className="inline-flex min-h-[44px] items-center hover:underline">
                {PROVIDER.name}
              </Link>
            </h3>
            <p className="text-navy-800">
              {SPECIALTY} at Apollo Physicians. Board certified by the {CREDENTIALS.boardBody}. Medical degree from {CREDENTIALS.medicalSchool}, {CREDENTIALS.medicalSchoolYear};
              residency at UAMS, {CREDENTIALS.residencyYears}. Speaks {LANGUAGES_SENTENCE} with patients.
            </p>
            <p className="font-semibold text-navy-900">Check it yourself:</p>
            <VerificationStrip />
            <p className="text-sm text-navy-700">{OTHER_PROVIDERS}</p>
          </div>
        </article>
      </Section>

      <Section
        id="insurance"
        headingId="home-insurance-heading"
        title="Insurance we accept"
        description={`Medicare, Medi-Cal and dual-eligible plans. Call ${PHONES.main.display} to confirm your plan before your visit.`}
        tone="muted"
      >
        <ul className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {INSURANCE_ACCEPTED.map((plan) => (
            <li key={plan} className="card flex items-center gap-2 font-semibold text-navy-900">
              <CheckCircle2 className="h-5 w-5 text-teal-700" aria-hidden="true" />
              {plan}
            </li>
          ))}
        </ul>
        <p className="mt-6 max-w-3xl text-navy-800">
          {MEDICAL_GROUPS_SENTENCE} {CONFIRM_PLAN_LINE}
        </p>
        <ul className="mt-4 flex flex-wrap gap-x-6">
          {PAYMENT_LINKS.filter((link) => live.has(PAGE_META[link.key].path)).map((link) => (
            <li key={link.key}>
              <Link href={PAGE_META[link.key].path} className={`inline-flex min-h-[44px] items-center ${LINK}`}>
                {link.label}
              </Link>
            </li>
          ))}
        </ul>
      </Section>

      <Section id="areas" headingId="home-areas-heading" title="Areas we serve">
        <div className="card max-w-3xl space-y-3">
          <p className="text-navy-800">
            Apollo Physicians has one office, in South Sacramento. Patients come from {neighborhoods.slice(0, -1).join(', ')} and {neighborhoods[neighborhoods.length - 1]}, and from Elk Grove,
            about 12 minutes away by car. Patients are also welcome from {AREAS_SERVED.nearby.slice(0, -1).join(', ')} and {AREAS_SERVED.nearby[AREAS_SERVED.nearby.length - 1]}.
          </p>
          <DataTable
            table={{
              caption: 'Sacramento-Area Highway Corridors & Communities',
              head: ['Community', 'ZIP codes'],
              rows: CORRIDORS.map(({ area, zips }) => [area, zips]),
            }}
          />
          <p className="text-navy-800">
            <Link href={`${PAGE_META.contact.path}#areas-served`} className={LINK}>
              Highway routes to the office from each area
            </Link>
          </p>
          <p className="text-navy-800">
            Coming from Elk Grove? The page for a{' '}
            <Link href={PAGE_META.elkGrove.path} className={LINK}>
              family doctor near Elk Grove
            </Link>{' '}
            has drive times and routes from each ZIP code.
          </p>
        </div>
      </Section>

      <Section id="location" headingId="home-location-heading" title="Find the office" tone="muted">
        <div className="grid gap-8 lg:grid-cols-2">
          <div className="space-y-4">
            <address className="text-lg not-italic leading-relaxed text-navy-800">{OFFICE.line}</address>
            <p className="text-navy-800">
              The office is next to {LOCATION.highway} and about {LOCATION.hospitalDistance} from {LOCATION.nearHospital}. It is the only Apollo Physicians location.
            </p>
            <div className="flex flex-wrap gap-3">
              <ButtonLink href={DIRECTIONS_URL} variant="outline" external>
                <MapPin className="h-5 w-5" aria-hidden="true" />
                Get directions
              </ButtonLink>
              <ButtonLink href={telHref(PHONES.main.tel)} variant="primary">
                <Phone className="h-5 w-5" aria-hidden="true" />
                Call {PHONES.main.display}
              </ButtonLink>
              <BookOnlineButton />
              <ReviewButton />
            </div>
          </div>
          <MapEmbed query={OFFICE.line} title={`Map of the Apollo Physicians office at ${OFFICE.line}`} />
        </div>
      </Section>

      <ReviewsSection />

      <FaqList idPrefix="home" faqs={HOME_FAQS} tone="muted" />

      <Section headingId="home-more-heading" title="More answers" className="!py-10 md:!py-12">
        <p className="text-navy-800">
          See{' '}
          <Link href={PAGE_META.faq.path} className={LINK}>
            all questions and answers about the practice
          </Link>
          .
        </p>
      </Section>
    </>
  );
}
