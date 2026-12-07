import Link from 'next/link';
import { MapPin, Phone } from 'lucide-react';
import { FaqList } from '@/components/page/FaqList';
import { Breadcrumbs } from '@/components/ui/Breadcrumbs';
import { ButtonLink } from '@/components/ui/Button';
import { BookOnlineButton } from '@/components/ui/BookOnlineButton';
import { JsonLd } from '@/components/ui/JsonLd';
import { PageHero } from '@/components/ui/PageHero';
import { Section } from '@/components/ui/Section';
import { BREADCRUMBS } from '@/data/navigation';
import { PAGE_META } from '@/data/pages';
import { CREDENTIALS, LANGUAGES_SENTENCE, OTHER_CLINICIANS, OTHER_PROVIDERS, PANESAR_FAQS, PROVIDER, SPECIALTY, VERIFY_LINKS, type Clinician } from '@/data/practice';
import { SEARCH_SNIPPETS } from '@/data/search-snippets';
import { OFFICE, PHONES, PHYSICIAN_PROFILE_LIST } from '@/data/site';
import { buildMetadata } from '@/lib/seo';
import { pageGraph } from '@/lib/structured-data';
import { mapsDirectionsUrl, telHref } from '@/lib/utils';

export const metadata = buildMetadata({
  title: PAGE_META.panesar.title,
  description: PAGE_META.panesar.description,
  searchDescription: SEARCH_SNIPPETS.panesar.description,
  path: PAGE_META.panesar.path,
});

const CARD_LABEL = 'text-sm font-semibold uppercase tracking-wide text-teal-800';

function ExternalLink({ href, children }: { href: string; children: string }) {
  return (
    <a href={href} target="_blank" rel="noopener noreferrer" className="inline-flex min-h-[44px] items-center font-semibold text-teal-800 hover:underline">
      {children}
      <span className="sr-only"> (opens in a new tab)</span>
    </a>
  );
}

/**
 * Care team: Dr. Panesar, then each other clinician the practice has confirmed (OTHER_CLINICIANS). Unconfirmed slots
 * publish no name, only the owner's statement that two other clinicians practise here.
 */
function CareTeam() {
  const confirmed = OTHER_CLINICIANS.filter((c): c is Clinician => c !== null);
  const pending = OTHER_CLINICIANS.length - confirmed.length;
  return (
    <Section id="care-team" headingId="panesar-care-team-heading" title="Care team at Apollo Physicians" tone="muted">
      <ul className="grid gap-5 sm:grid-cols-2">
        <li className="card">
          <p className="font-semibold text-navy-900">{PROVIDER.name}</p>
          <p className="mt-2 text-navy-800">
            Family physician, board certified in family medicine ({CREDENTIALS.boardShort}). Speaks {LANGUAGES_SENTENCE}.
          </p>
        </li>
        {confirmed.map((clinician) => (
          <li key={clinician.name} className="card">
            <p className="font-semibold text-navy-900">
              {clinician.name}, {clinician.credentials}
            </p>
            <p className="mt-2 text-navy-800">
              {clinician.role}
              {clinician.languages ? `. Speaks ${clinician.languages}.` : '.'}
            </p>
          </li>
        ))}
      </ul>
      {pending > 0 ? (
        <p className="mt-5 max-w-3xl text-navy-800">
          {OTHER_PROVIDERS} Their names and credentials will be listed here once the practice confirms them. When you call{' '}
          {PHONES.main.display}, ask who your visit will be with.
        </p>
      ) : null}
    </Section>
  );
}

export default function PanesarPage() {
  return (
    <>
      <JsonLd data={pageGraph({ key: 'panesar', faqs: PANESAR_FAQS, breadcrumb: BREADCRUMBS.panesar })} />
      <Breadcrumbs items={BREADCRUMBS.panesar} />

      <PageHero title={PROVIDER.name} eyebrow="Family physician at Apollo Physicians" subtitle={SEARCH_SNIPPETS.panesar.opening}>
        <ButtonLink href={telHref(PHONES.main.tel)} variant="light">
          <Phone className="h-5 w-5" aria-hidden="true" />
          Call {PHONES.main.display}
        </ButtonLink>
        <BookOnlineButton className="border-white bg-transparent text-white hover:bg-white/10" />
        <ButtonLink href={mapsDirectionsUrl(OFFICE.line)} variant="outline" external className="border-white bg-transparent text-white hover:bg-white/10">
          <MapPin className="h-5 w-5" aria-hidden="true" />
          Get directions
        </ButtonLink>
      </PageHero>


      <Section id="credentials" headingId="panesar-credentials-heading" title="Credentials and training" description="Each item below can be checked in the public tools linked in the next section.">
        <dl className="grid gap-5 sm:grid-cols-2">
          <div className="card">
            <dt className={CARD_LABEL}>Specialty</dt>
            <dd className="mt-2 text-navy-900">{SPECIALTY}</dd>
          </div>
          <div className="card">
            <dt className={CARD_LABEL}>Board certification</dt>
            <dd className="mt-2 text-navy-900">Board certified in family medicine, {CREDENTIALS.boardBody}</dd>
          </div>
          <div className="card">
            <dt className={CARD_LABEL}>Medical school</dt>
            <dd className="mt-2 text-navy-900">
              {CREDENTIALS.medicalSchool}, {CREDENTIALS.medicalSchoolPlace}, {CREDENTIALS.medicalSchoolYear}
            </dd>
          </div>
          <div className="card">
            <dt className={CARD_LABEL}>Residency</dt>
            <dd className="mt-2 text-navy-900">
              {CREDENTIALS.residency}, {CREDENTIALS.residencyYears}
            </dd>
          </div>
          <div className="card">
            <dt className={CARD_LABEL}>Areas of focus</dt>
            <dd className="mt-2 text-navy-900">Family medicine, primary care, preventive care</dd>
            <dd className="mt-2">
              <Link href={PAGE_META.services.path} className="font-semibold text-teal-800 underline">family medicine services in Sacramento</Link>
            </dd>
          </div>
        </dl>
        <p className="mt-6 max-w-3xl text-navy-800">
          <Link href={PAGE_META.languages.path} className="font-semibold text-teal-800 underline">Family medicine in Punjabi and Hindi</Link>{' '}
          includes how to request your preferred visit language. For an in-person visit, see{' '}
          <Link href={PAGE_META.contact.path} className="font-semibold text-teal-800 underline">Directions to the South Sacramento office</Link>.
        </p>
      </Section>

      <CareTeam />

      <Section id="verify" headingId="panesar-verify-heading" title="Check the board certification yourself">
        <ul className="max-w-3xl space-y-1 text-navy-800">
          <li>
            <ExternalLink href={VERIFY_LINKS.certification.href}>{VERIFY_LINKS.certification.label}</ExternalLink> (board certification, including the {CREDENTIALS.boardBody})
          </li>
        </ul>
        <h3 className="mt-6 text-lg font-semibold text-navy-900">Profiles on other sites</h3>
        <ul className="flex flex-wrap gap-x-6">
          {PHYSICIAN_PROFILE_LIST.map((profile) => (
            <li key={profile.url}>
              <a href={profile.url} target="_blank" rel="noopener noreferrer" className="inline-flex min-h-[44px] items-center font-semibold text-teal-800 hover:underline">
                {profile.label}
                <span className="sr-only"> profile for {PROVIDER.shortName} (opens in a new tab)</span>
              </a>
            </li>
          ))}
        </ul>
      </Section>

      <FaqList idPrefix="panesar" title={`Questions about ${PROVIDER.shortName}`} faqs={PANESAR_FAQS} tone="muted" />

      <Section headingId="panesar-links-heading" title="Related">
        <p className="max-w-3xl text-navy-800">
          Read about{' '}
          <Link href="/" className="font-semibold text-teal-800 hover:underline">
            Apollo Physicians in Sacramento
          </Link>
          , see how to{' '}
          <Link href="/new-patients" className="font-semibold text-teal-800 hover:underline">
            become a new patient
          </Link>
          , check{' '}
          <Link href="/insurance-accepted" className="font-semibold text-teal-800 hover:underline">
            insurance accepted
          </Link>
          , or visit the{' '}
          <Link href="/family-physician-elk-grove" className="font-semibold text-teal-800 hover:underline">
            family physician near Elk Grove, CA
          </Link>{' '}
          page.
        </p>
      </Section>
    </>
  );
}
