import { ContentPage } from '@/components/page/ContentPage';
import { PlanVerificationTable } from '@/components/page/PlanVerificationTable';
import { MEDICARE } from '@/data/content';
import { PAGE_META } from '@/data/pages';
import { SEARCH_SNIPPETS } from '@/data/search-snippets';
import { assertLive } from '@/lib/page-guard';
import { buildMetadata } from '@/lib/seo';

export const metadata = buildMetadata({
  title: PAGE_META.medicare.title,
  description: PAGE_META.medicare.description,
  searchDescription: SEARCH_SNIPPETS.medicare.description,
  path: PAGE_META.medicare.path,
});

export default function MedicareDoctorPage() {
  assertLive('medicare');
  return <ContentPage pageKey="medicare" content={MEDICARE} directAnswer={SEARCH_SNIPPETS.medicare.opening} before={<PlanVerificationTable plan="medicare" />} />;
}
