import Link from 'next/link';
import { ContentPage } from '@/components/page/ContentPage';
import { OfficePhoneLink } from '@/components/page/OfficePhoneLink';
import { Section } from '@/components/ui/Section';
import { LANGUAGES_PAGE } from '@/data/content';
import { PAGE_META } from '@/data/pages';
import { LANGUAGES_SENTENCE, NATIVE_GREETINGS, PROVIDER } from '@/data/practice';
import { SEARCH_SNIPPETS } from '@/data/search-snippets';
import { OFFICE } from '@/data/site';
import { assertLive } from '@/lib/page-guard';
import { buildMetadata } from '@/lib/seo';

export const metadata = buildMetadata({
  title: PAGE_META.languages.title,
  description: PAGE_META.languages.description,
  searchDescription: SEARCH_SNIPPETS.languages.description,
  path: PAGE_META.languages.path,
});

/** Welcome lines in Punjabi and Hindi, shown only once a native speaker at the practice has supplied them (TODO_VERIFY). */
function NativeGreetings() {
  const lines = (['pa', 'hi'] as const).filter((lang) => NATIVE_GREETINGS[lang]);
  if (lines.length === 0) return null;
  return (
    <Section headingId="languages-welcome-heading" title="Welcome in Punjabi and Hindi" tone="muted">
      {lines.map((lang) => (
        <p key={lang} lang={lang} className="max-w-3xl text-xl text-navy-900">
          {NATIVE_GREETINGS[lang]}
        </p>
      ))}
    </Section>
  );
}

function LanguageVisit() {
  return (
    <Section id="language-visit" headingId="language-visit-heading" title="Request your preferred visit language">
      <dl className="max-w-3xl space-y-3 text-navy-800">
        <div><dt className="font-semibold">Family physician</dt><dd>{PROVIDER.name}</dd></div>
        <div><dt className="font-semibold">Languages with patients</dt><dd>{LANGUAGES_SENTENCE}</dd></div>
        <div><dt className="font-semibold">South Sacramento office</dt><dd>{OFFICE.line}</dd></div>
      </dl>
      <ol className="mt-4 max-w-3xl list-decimal space-y-2 pl-5 text-navy-800 marker:font-semibold">
        <li>Call Apollo Physicians at <OfficePhoneLink />.</li>
        <li>Ask for a visit with Dr. Panesar and say whether you prefer English, Punjabi, or Hindi.</li>
        <li>Ask the office to note your language preference when confirming the appointment.</li>
      </ol>
      <p className="mt-4 text-navy-800">
        See <Link href={PAGE_META.newPatients.path} className="font-semibold text-teal-800 underline">How to prepare for your first visit</Link> for what to bring.
      </p>
    </Section>
  );
}

export default function PunjabiHindiSpeakingDoctorPage() {
  assertLive('languages');
  return <ContentPage pageKey="languages" content={LANGUAGES_PAGE} directAnswer={SEARCH_SNIPPETS.languages.opening} before={<><LanguageVisit /><NativeGreetings /></>} />;
}
