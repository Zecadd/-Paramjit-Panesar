import { Star } from 'lucide-react';
import { ButtonLink } from '@/components/ui/Button';
import { Section } from '@/components/ui/Section';
import { GOOGLE_REVIEW_URL } from '@/data/site';
import { formatDate } from '@/lib/format';
import reviewData from '../../../data/reviews.json';

export interface Review {
  author: string;
  /** 1 to 5, as the patient gave it. */
  rating: number;
  /** YYYY-MM-DD. */
  date: string;
  text: string;
  /** The public page the review was copied from. */
  sourceUrl: string;
}

/**
 * Real reviews from data/reviews.json, copied word for word with a link to each source. The file is empty until the owner
 * supplies some, and then the section is not shown. No average, count or rating schema is ever added.
 */
export function ReviewsSection({ reviews = reviewData }: { reviews?: readonly Review[] }) {
  if (reviews.length === 0) return null;
  return (
    <Section id="reviews" headingId="home-reviews-heading" title="Patient reviews">
      <ul className="grid gap-4 md:grid-cols-2">
        {reviews.map((review) => (
          <li key={`${review.author}-${review.date}`} className="card space-y-2">
            <p className="flex items-center gap-2 font-semibold text-navy-900">
              <Star className="h-5 w-5 text-teal-700" aria-hidden="true" />
              {review.rating} out of 5
            </p>
            <blockquote cite={review.sourceUrl} className="text-navy-800">
              {review.text}
            </blockquote>
            <p className="text-sm text-navy-700">
              {review.author}, <time dateTime={review.date}>{formatDate(review.date)}</time>.{' '}
              <a href={review.sourceUrl} target="_blank" rel="noopener noreferrer" className="font-semibold text-teal-800 hover:underline">
                Read the original review
                <span className="sr-only"> (opens in a new tab)</span>
              </a>
            </p>
          </li>
        ))}
      </ul>
    </Section>
  );
}

/** Shown only when the owner has set the review link. It asks every visitor the same thing, whatever their experience. */
export function ReviewButton({ url = GOOGLE_REVIEW_URL }: { url?: string | null }) {
  if (!url) return null;
  return (
    <ButtonLink href={url} variant="outline" external>
      <Star className="h-5 w-5" aria-hidden="true" />
      Leave a Google review
    </ButtonLink>
  );
}
