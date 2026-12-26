import { OFFICE, PHONES } from './site';

/**
 * Registry of every page: search title, description, sitemap date and whether it contains health
 * information. Titles are 50 to 60 characters and descriptions 140 to 160 (tests enforce both).
 *
 * Health-information pages (`clinical: true`) are held back until Dr. Paramjit Panesar has reviewed them:
 * the route answers 404, and the page is left out of the sitemap, the navigation and the llms.txt file.
 * To publish them, set CLINICAL_REVIEW.reviewedOn to the review date (YYYY-MM-DD). Everything that shows
 * "Medical review" and the schema `lastReviewed` value reads that one date, so it cannot be claimed early.
 */

export const CLINICAL_REVIEW = {
  reviewer: 'Dr. Paramjit Panesar, MD',
  /** PENDING. Set to the date Dr. Panesar approved the health content (see docs/clinical-review/). */
  reviewedOn: '2026-11-12' as string | null,
};

/**
 * Second review batch: health pages written after the 12 Nov 2026 review (sports physical, well-child exam).
 * They stay held (404, out of the sitemap and navigation) until Dr. Panesar reviews them, so the first review
 * date is never shown on content the doctor has not seen. Set reviewedOn to that date (YYYY-MM-DD).
 */
export const SECOND_CLINICAL_REVIEW = {
  reviewer: CLINICAL_REVIEW.reviewer,
  /** PENDING. See docs/seo/target-queries-2026-11-15.md. */
  reviewedOn: null as string | null,
};

export interface PageMeta {
  path: string;
  /** Date of the last content change (YYYY-MM-DD): the sitemap lastmod value. */
  lastModified: string;
  title: string;
  description: string;
  /** Contains health information, so it is published only once CLINICAL_REVIEW.reviewedOn is set. */
  clinical?: boolean;
  /** Written after the first review: published only once SECOND_CLINICAL_REVIEW.reviewedOn is set. */
  secondReview?: boolean;
  /** Label in the navigation. Omit to leave the page out of the main navigation. */
  navLabel?: string;
}

export const PAGE_META = {
  home: {
    path: '/',
    lastModified: '2026-12-26',
    title: 'Family Doctor & Physician in Sacramento | Apollo Physicians',
    description: `Accepting new patients, open weekdays. Family physician Dr. Paramjit Panesar, MD, at ${OFFICE.street}, Sacramento. Call ${PHONES.main.display} to book.`,
    navLabel: 'Home',
  },
  newPatients: {
    path: '/new-patients',
    lastModified: '2026-12-26',
    title: 'Doctor Accepting New Patients Sacramento | Apollo Physicians',
    description: `New primary care patients welcome at ${OFFICE.street}. Medicare, most Medi-Cal and dual-eligible plans, or a sliding fee. Call ${PHONES.main.display}.`,
    navLabel: 'New patients',
  },
  annualPhysical: {
    path: '/annual-physical-sacramento',
    lastModified: '2026-12-22',
    title: 'Annual Physical in Sacramento, CA | New Patients Welcome',
    description: `Annual physicals with Dr. Paramjit Panesar, MD, at ${OFFICE.street}, Sacramento. Weekday visits and Medicare accepted. Call ${PHONES.main.display}.`,
    clinical: true,
    navLabel: 'Annual physical',
  },
  elkGrove: {
    path: '/family-physician-elk-grove',
    lastModified: '2026-12-22',
    // "Near" and "for" are accurate: the one office is in South Sacramento, about 12 minutes from Elk Grove. ", CA"
    // separates Elk Grove, California from Elk Grove Village, Illinois, which shares the search results.
    title: 'Family Physician Near Elk Grove, CA | Apollo Physicians',
    description: `Family doctor for Elk Grove, CA, about 12 minutes away at ${OFFICE.street}, Sacramento. Open on weekdays, Punjabi and Hindi. ${PHONES.main.display}.`,
    navLabel: 'Elk Grove patients',
  },
  panesar: {
    path: '/dr-paramjit-panesar-md',
    lastModified: '2026-12-26',
    title: 'Dr. Paramjit Panesar, Family Doctor | Apollo Physicians',
    description: `Dr. Paramjit Panesar, MD, family physician at ${OFFICE.street}, Sacramento. Speaks English, Punjabi and Hindi. Call ${PHONES.main.display} to book.`,
    navLabel: 'Dr. Panesar',
  },
  services: {
    path: '/services',
    lastModified: '2026-12-22',
    title: 'Family Medicine Services in Sacramento | Apollo Physicians',
    description: `Physicals, vaccinations, and diabetes and blood pressure care in South Sacramento. Weekday hours and telemedicine across California. Call ${PHONES.main.display}.`,
    clinical: true,
    navLabel: 'Services',
  },
  insurance: {
    path: '/insurance-accepted',
    lastModified: '2026-12-22',
    title: 'Insurance & Payment Options, Sacramento: Medi-Cal, Medicare',
    description: `Check coverage at Apollo Physicians in Sacramento: Medicare, Medi-Cal, dual-eligible plans, or a sliding-fee discount without insurance. Call ${PHONES.main.display}.`,
    navLabel: 'Insurance',
  },
  medicare: {
    path: '/medicare-doctor-sacramento',
    lastModified: '2026-12-22',
    title: 'Medicare Doctor in Sacramento, CA | New Patients Welcome',
    description: `Original Medicare accepted by a family physician in South Sacramento who speaks Punjabi and Hindi. New patients are welcome. Call ${PHONES.main.display} to book.`,
    clinical: true,
  },
  selfPay: {
    path: '/doctor-without-insurance-sacramento',
    lastModified: '2026-12-22',
    title: 'Doctor Without Insurance in Sacramento | Self-Pay Visits',
    description: `Self-pay and cash-pay visits with a family physician in South Sacramento, CA. Sliding-fee discounts if you qualify. Call ${PHONES.main.display} to book a visit.`,
    clinical: true,
  },
  mediCal: {
    path: '/medi-cal-doctor-sacramento',
    lastModified: '2026-12-18',
    title: 'Medi-Cal Doctor in South Sacramento | New Patients Welcome',
    description: `Most Medi-Cal plans accepted in South Sacramento. Steps to make Dr. Panesar your Medi-Cal primary doctor, what to bring, and office hours. ${PHONES.main.display}.`,
    clinical: true,
  },
  nivano: {
    path: '/nivano-physicians-doctor-sacramento',
    lastModified: '2026-12-18',
    title: 'Nivano Physicians Doctor, Sacramento | New Patients Welcome',
    description: `Nivano Physicians IPA accepted. Steps to choose Dr. Paramjit Panesar, MD, as your primary doctor in South Sacramento. New patients welcome. ${PHONES.main.display}.`,
    clinical: true,
  },
  languages: {
    path: '/punjabi-hindi-speaking-doctor-sacramento',
    lastModified: '2026-12-26',
    title: 'Punjabi/Hindi-Speaking Doctor Sacramento | Apollo Physicians',
    description: `Family doctor who speaks Punjabi, Hindi and English in South Sacramento, near Elk Grove. New patients welcome, open weekdays. Call ${PHONES.main.display} to book.`,
  },
  primaryCare: {
    path: '/primary-care-sacramento',
    lastModified: '2026-12-26',
    title: 'Primary Care Doctor in Sacramento, CA | Apollo Physicians',
    description: `Need a primary care doctor in Sacramento? How to name Dr. Panesar as your PCP, what to book and bring, and the neighborhoods we serve. Call ${PHONES.main.display}.`,
  },
  sportsPhysical: {
    path: '/sports-physical-sacramento',
    lastModified: '2026-12-18',
    title: 'Sports Physical in Sacramento, CA | Apollo Physicians',
    description: `School and sports physical forms completed in South Sacramento by Dr. Paramjit Panesar, MD. What to bring and how to book online. Please call ${PHONES.main.display}.`,
    clinical: true,
    secondReview: true,
  },
  wellChild: {
    path: '/well-child-exam-sacramento',
    lastModified: '2026-12-18',
    title: 'Well-Child Exam in Sacramento, CA | Apollo Physicians',
    description: `Well-child checkups in South Sacramento with Dr. Paramjit Panesar, MD, a family physician. What to bring to the visit and how to book. Call ${PHONES.main.display}.`,
    clinical: true,
    secondReview: true,
  },
  chooseDoctor: {
    path: '/choosing-a-family-doctor-sacramento',
    lastModified: '2026-12-26',
    // The page for "best family physician in Sacramento" searches. This title is the only place the site says "best":
    // it names the search, and the page answers it with criteria anyone can check (claims-guard.test.ts exempts it alone).
    title: 'How to Choose the Best Family Physician in Sacramento',
    description: `To choose a family doctor in Sacramento, check board certification, insurance, location, hours and languages. Use this free checklist or call ${PHONES.main.display}.`,
  },
  contact: {
    path: '/contact',
    lastModified: '2026-12-22',
    title: 'Contact and Directions in Sacramento | Apollo Physicians',
    description: `Apollo Physicians, ${OFFICE.line}, next to Highway 99. Open weekdays. Directions from Elk Grove. Call ${PHONES.main.display}.`,
    navLabel: 'Contact',
  },
  faq: {
    path: '/faq',
    lastModified: '2026-12-22',
    title: 'Common Patient Questions, Sacramento | Apollo Physicians',
    description: `Common questions about Apollo Physicians in Sacramento: new patients, insurance, hours, telemedicine, location and Dr. Panesar. Please call ${PHONES.main.display}.`,
  },
} as const satisfies Record<string, PageMeta>;

export type PageKey = keyof typeof PAGE_META;

/** True when a page may be shown: it has no health information, or Dr. Panesar has reviewed it. */
/** The review date that applies to a page: the second batch has its own. */
export function reviewDateFor(page: Pick<PageMeta, 'secondReview'> | PageMeta): string | null {
  return page.secondReview ? SECOND_CLINICAL_REVIEW.reviewedOn : CLINICAL_REVIEW.reviewedOn;
}

export function isLive(page: PageMeta | { path: string; clinical?: boolean }): boolean {
  return !page.clinical || reviewDateFor(page as PageMeta) !== null;
}

/** Pages visitors and search engines can see now. */
export function livePages(): readonly PageMeta[] {
  return Object.values(PAGE_META).filter(isLive);
}

/** Display form of the review date, for example "6 November 2026". */
export function reviewedOnLabel(page?: PageMeta): string | null {
  const date = page ? reviewDateFor(page) : CLINICAL_REVIEW.reviewedOn;
  if (!date) return null;
  return new Intl.DateTimeFormat('en-US', { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'UTC' }).format(new Date(`${date}T00:00:00Z`));
}
