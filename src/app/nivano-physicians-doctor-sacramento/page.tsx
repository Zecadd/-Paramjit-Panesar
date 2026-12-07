import { ContentPage } from '@/components/page/ContentPage';
import { PlanVerificationTable } from '@/components/page/PlanVerificationTable';
import { NIVANO } from '@/data/content';
import { PAGE_META } from '@/data/pages';
import { SEARCH_SNIPPETS } from '@/data/search-snippets';
import { assertLive } from '@/lib/page-guard';
import { buildMetadata } from '@/lib/seo';

export const metadata = buildMetadata({
  title: PAGE_META.nivano.title,
  description: PAGE_META.nivano.description,
  searchDescription: SEARCH_SNIPPETS.nivano.description,
  path: PAGE_META.nivano.path,
});

export default function NivanoPhysiciansDoctorPage() {
  assertLive('nivano');
  return <ContentPage pageKey="nivano" content={NIVANO} directAnswer={SEARCH_SNIPPETS.nivano.opening} before={<PlanVerificationTable plan="nivano" />} />;
}
