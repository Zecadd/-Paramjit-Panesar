import { ContentPage } from '@/components/page/ContentPage';
import { PRIMARY_CARE, PRIMARY_CARE_DIRECT_ANSWER } from '@/data/content';
import { PAGE_META } from '@/data/pages';
import { assertLive } from '@/lib/page-guard';
import { buildMetadata } from '@/lib/seo';

export const metadata = buildMetadata({
  title: PAGE_META.primaryCare.title,
  description: PAGE_META.primaryCare.description,
  path: PAGE_META.primaryCare.path,
});

export default function PrimaryCarePage() {
  assertLive('primaryCare');
  return <ContentPage pageKey="primaryCare" content={PRIMARY_CARE} directAnswer={PRIMARY_CARE_DIRECT_ANSWER} />;
}
