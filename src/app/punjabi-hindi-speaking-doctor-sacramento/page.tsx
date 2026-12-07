import { ContentPage } from '@/components/page/ContentPage';
import { Section } from '@/components/ui/Section';
import { LANGUAGES_PAGE } from '@/data/content';
import { PAGE_META } from '@/data/pages';
import { NATIVE_GREETINGS } from '@/data/practice';
import { SEARCH_SNIPPETS } from '@/data/search-snippets';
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

export default function PunjabiHindiSpeakingDoctorPage() {
  assertLive('languages');
  return <ContentPage pageKey="languages" content={LANGUAGES_PAGE} directAnswer={SEARCH_SNIPPETS.languages.opening} before={<NativeGreetings />} />;
}
