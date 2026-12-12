import type { ReactNode } from 'react';
import { VisitBadges } from '@/components/page/VisitBadges';
import { Container } from './Section';

interface PageHeroProps {
  title: string;
  subtitle?: string;
  eyebrow?: string;
  afterSubtitle?: ReactNode;
  children?: ReactNode;
  /** Optional background photo URL. Decorative only, so the alt text is empty. */
  imageUrl?: string;
}

/**
 * Inner-page hero. The H1 is always rendered here, so each page has exactly one. The direct answer sits right under it,
 * then the call, booking and directions buttons, then the visit badges.
 */
export function PageHero({ title, subtitle, eyebrow, afterSubtitle, children }: PageHeroProps) {
  return (
    <div data-placement="hero" className="border-b border-warm-200 bg-gradient-to-br from-navy-800 via-navy-700 to-teal-700 text-white">
      <Container className={afterSubtitle ? 'pb-6 pt-4 sm:pt-6 md:py-12' : 'py-12 md:py-16'}>
        {eyebrow ? <p className="eyebrow text-teal-200">{eyebrow}</p> : null}
        <h1 className="mt-2 max-w-3xl text-4xl font-bold tracking-tight md:text-5xl">{title}</h1>
        {subtitle ? (
          <p
            data-speakable="direct-answer"
            className={afterSubtitle
              ? 'mt-3 max-w-3xl text-base leading-normal text-navy-100 sm:mt-4 sm:text-lg sm:leading-relaxed'
              : 'mt-4 max-w-3xl text-lg leading-relaxed text-navy-100'}
          >
            {subtitle}
          </p>
        ) : null}
        {afterSubtitle}
        {children ? <div data-boilerplate className="mt-8 flex flex-wrap gap-3">{children}</div> : null}
        <VisitBadges />
      </Container>
    </div>
  );
}
