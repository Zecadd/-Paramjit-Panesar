import {
  AREAS_SERVED,
  ASSETS,
  BRAND,
  CLINIC_PROFILES,
  DISAMBIGUATION,
  GEO,
  OFFICE,
  OFFICE_HOURS,
  OPERATOR,
  PHONES,
  PHYSICIAN_PROFILES,
  SITE_URL,
  absoluteUrl,
} from '@/data/site';
import { ACCEPTING_NEW_PATIENTS, CREDENTIALS, HOME_LEAD, NAMES_MEDICAL_GROUP, PHYSICIAN_LANGUAGES, PROVIDER } from '@/data/practice';
import { CLINICAL_REVIEW, PAGE_META, isLive, reviewDateFor, type PageKey } from '@/data/pages';
import type { Crumb } from '@/data/navigation';
import type { FaqItem } from '@/types';
import { mapsPlaceUrl } from '@/lib/utils';

/**
 * schema.org JSON-LD for the Apollo Physicians pages. Each page renders one linked @graph with stable,
 * absolute @ids, so every reference resolves inside every document.
 *
 * Rules this file follows:
 * - Only facts that are visible on the page and present in src/data are emitted.
 * - Not emitted, because they are not confirmed (docs/seo/client-confirmations.md): hospitalAffiliation, other
 *   providers, and any plan beyond the owner's list. openingHours and knowsLanguage come from owner-confirmed data.
 * - lastReviewed and reviewedBy appear only after Dr. Panesar has reviewed the health content
 *   (CLINICAL_REVIEW.reviewedOn is set), so a review can never be claimed before it happened.
 * - No AggregateRating or Review: Google ignores self-serving review markup, and the real counts are unconfirmed.
 * - FAQPage mirrors the visible FAQ text exactly.
 * - medicalSpecialty is PrimaryCare: schema.org has no "Family Practice" value, so "FamilyPractice" is invalid.
 */

type Node = Record<string, unknown>;

export const CLINIC_ID = `${SITE_URL}/#clinic`;
export const PHYSICIAN_ID = `${SITE_URL}/#dr-paramjit-panesar`;
export const WEBSITE_ID = `${SITE_URL}/#website`;

/** Prefix for page-level ids: the home page keeps its trailing slash so fragments read cleanly. */
function pageBase(path: string): string {
  return path === '/' ? `${SITE_URL}/` : absoluteUrl(path);
}

export const webPageId = (path: string) => `${pageBase(path)}#webpage`;
export const faqId = (path: string) => `${pageBase(path)}#faq`;
export const breadcrumbId = (path: string) => `${pageBase(path)}#breadcrumb`;

/** schema.org enumeration value for the specialty. "FamilyPractice" is not a schema.org value; PrimaryCare is. */
const SPECIALTY_ENUM = 'https://schema.org/PrimaryCare';

const postalAddress = (): Node => ({
  '@type': 'PostalAddress',
  streetAddress: OFFICE.street,
  addressLocality: OFFICE.city,
  addressRegion: OFFICE.state,
  postalCode: OFFICE.postalCode,
  addressCountry: 'US',
});

/** WebSite node. Published by the clinic, so it links to the clinic entity by @id. */
export function websiteNode(): Node {
  return {
    '@type': 'WebSite',
    '@id': WEBSITE_ID,
    url: SITE_URL,
    name: BRAND.name,
    inLanguage: 'en-US',
    publisher: { '@id': CLINIC_ID },
  };
}

/** The state, so "Sacramento" and "Elk Grove" cannot be read as places elsewhere. */
const CALIFORNIA: Node = { '@type': 'State', name: 'California' };

/** A city node, placed in California. */
function city(name: string): Node {
  return { '@type': 'City', name, containedInPlace: CALIFORNIA };
}

function areaServed(): Node[] {
  const place = (name: string): Node => ({ '@type': 'Place', name });
  const zip = (postalCode: string): Node => ({
    '@type': 'Place',
    name: `ZIP code ${postalCode}`,
    address: { '@type': 'PostalAddress', postalCode, addressCountry: 'US' },
  });
  return [
    ...AREAS_SERVED.cities.map(city),
    ...AREAS_SERVED.neighborhoods.map(place),
    ...AREAS_SERVED.nearby.map((name) => ({ ...place(name), containedInPlace: CALIFORNIA })),
    ...[...AREAS_SERVED.zipSacramento, ...AREAS_SERVED.zipElkGrove].map(zip),
  ];
}

/**
 * Services appear in the schema only when their page is live (and so reviewed by Dr. Panesar). The names match the
 * services list shown on the home, Elk Grove and services pages (FAMILY_MEDICINE_SERVICES).
 */
function availableServices(): Node[] {
  const services: Node[] = [];
  if (isLive(PAGE_META.annualPhysical)) {
    services.push({ '@type': 'MedicalProcedure', name: 'Annual physical exam', url: absoluteUrl(PAGE_META.annualPhysical.path) });
  }
  if (isLive(PAGE_META.services)) {
    const servicesUrl = absoluteUrl(PAGE_META.services.path);
    services.push(
      { '@type': 'MedicalProcedure', name: 'School and sports physicals', url: servicesUrl },
      { '@type': 'MedicalTherapy', name: 'Vaccinations', url: servicesUrl },
      { '@type': 'MedicalTherapy', name: 'Care for ongoing conditions such as diabetes and high blood pressure', url: servicesUrl },
    );
  }
  return services;
}

function openingHours(): Node[] | null {
  if (!OFFICE_HOURS) return null;
  return OFFICE_HOURS.map((row) => ({
    '@type': 'OpeningHoursSpecification',
    dayOfWeek: [...row.days],
    opens: row.opens,
    closes: row.closes,
  }));
}

export function clinicNode(): Node {
  const hours = openingHours();
  const services = availableServices();
  return {
    // MedicalClinic is a subtype of MedicalOrganization, MedicalBusiness, LocalBusiness and Organization.
    '@type': 'MedicalClinic',
    '@id': CLINIC_ID,
    name: BRAND.name,
    ...(BRAND.legalName ? { legalName: BRAND.legalName } : {}),
    url: SITE_URL,
    description: HOME_LEAD,
    // Visible in the footer of every page. Separates this practice from Apollo Hospitals (India) for search engines.
    disambiguatingDescription: DISAMBIGUATION,
    ...(CLINIC_PROFILES.length ? { sameAs: [...CLINIC_PROFILES] } : {}),
    logo: { '@type': 'ImageObject', url: ASSETS.logo },
    image: ASSETS.shareCard,
    telephone: PHONES.main.tel,
    medicalSpecialty: SPECIALTY_ENUM,
    address: postalAddress(),
    // The pin on the practice's own Google listing (see GEO in src/data/site.ts).
    geo: { '@type': 'GeoCoordinates', latitude: GEO.latitude, longitude: GEO.longitude },
    hasMap: mapsPlaceUrl(OFFICE.line),
    // Apollo is the contracted medical group, so CHCA is the parent of the clinic site, not of Apollo Physicians itself.
    containedInPlace: {
      '@type': 'MedicalClinic',
      name: OPERATOR.siteName,
      url: OPERATOR.siteUrl,
      address: postalAddress(),
      parentOrganization: { '@type': 'MedicalOrganization', name: OPERATOR.name, alternateName: OPERATOR.shortName, url: OPERATOR.url },
    },
    areaServed: areaServed(),
    isAcceptingNewPatients: ACCEPTING_NEW_PATIENTS,
    // The plans are listed on the insurance page. paymentAccepted means payment methods, so it says only that.
    paymentAccepted: 'Medicare, Medi-Cal, sliding-fee discount (uninsured)',
    ...(hours ? { openingHoursSpecification: hours } : {}),
    ...(services.length ? { availableService: services } : {}),
    employee: { '@id': PHYSICIAN_ID },
  };
}

export function physicianNode(): Node {
  return {
    // schema.org defines Physician as a medical organization, not a person, so honorificPrefix,
    // honorificSuffix, worksFor and the credential properties are only valid because the node is also typed Person.
    '@type': ['Physician', 'Person'],
    '@id': PHYSICIAN_ID,
    // Name parts follow schema.org: the honorifics are separate from the name itself.
    name: PROVIDER.fullName,
    honorificPrefix: PROVIDER.honorificPrefix,
    honorificSuffix: PROVIDER.honorificSuffix,
    jobTitle: 'Family physician',
    url: absoluteUrl(PAGE_META.panesar.path),
    // Physician profiles on other sites, each checked to show this physician at this office.
    sameAs: PHYSICIAN_PROFILES,
    telephone: PHONES.main.tel,
    medicalSpecialty: SPECIALTY_ENUM,
    address: postalAddress(),
    worksFor: { '@id': CLINIC_ID },
    knowsLanguage: PHYSICIAN_LANGUAGES.map((lang) => lang.name),
    // Credential markup awaits a verified physician-specific record. The profile links to ABMS lookup.
    alumniOf: [
      {
        '@type': 'CollegeOrUniversity',
        name: CREDENTIALS.medicalSchool,
        address: { '@type': 'PostalAddress', addressLocality: 'Ludhiana', addressRegion: 'Punjab', addressCountry: 'IN' },
      },
      { '@type': 'CollegeOrUniversity', name: 'University of Arkansas for Medical Sciences' },
    ],
    knowsAbout: ['Family medicine', 'Primary care', 'Preventive care'],
  };
}

interface WebPageInput {
  path: string;
  /** The page title, identical to the <title> tag. */
  name: string;
  description: string;
  /** "ProfilePage" for the physician page, "ContactPage" for the contact page, "MedicalWebPage" for health information, "WebPage" otherwise. */
  type?: 'WebPage' | 'ProfilePage' | 'ContactPage' | 'MedicalWebPage';
  /** The place the page is written for, when it is not the office's own city (the Elk Grove page). */
  spatialCoverage?: Node;
  /** True when the page shows a breadcrumb trail (the home page does not). */
  breadcrumb?: boolean;
  /** True when the page shows an FAQ. */
  faq?: boolean;
  /** The entity the page is about. Defaults to the clinic. */
  about?: 'clinic' | 'physician';
  /** Date of the last content change (YYYY-MM-DD), from PAGE_META.lastModified. */
  dateModified?: string;
  /** Review date for this page when it differs from CLINICAL_REVIEW (second review batch). */
  lastReviewed?: string | null;
}

/** One WebPage (or ProfilePage, or MedicalWebPage) node per page, tying the site, entity, breadcrumb and FAQ together. */
export function webPageNode({ path, name, description, type = 'WebPage', breadcrumb = false, faq = false, about = 'clinic', dateModified, lastReviewed = CLINICAL_REVIEW.reviewedOn, spatialCoverage }: WebPageInput): Node {
  const subject = { '@id': about === 'physician' ? PHYSICIAN_ID : CLINIC_ID };
  const reviewed = type === 'MedicalWebPage' && lastReviewed;
  return {
    '@type': type,
    '@id': webPageId(path),
    url: absoluteUrl(path),
    name,
    description,
    inLanguage: 'en-US',
    ...(dateModified ? { dateModified } : {}),
    isPartOf: { '@id': WEBSITE_ID },
    ...(type === 'ProfilePage' ? { mainEntity: subject } : { about: subject }),
    ...(spatialCoverage ? { spatialCoverage } : {}),
    ...(breadcrumb ? { breadcrumb: { '@id': breadcrumbId(path) } } : {}),
    ...(faq ? { hasPart: { '@id': faqId(path) } } : {}),
    // Read aloud by voice assistants: the direct-answer paragraph (and nothing else) carries data-speakable.
    speakable: { '@type': 'SpeakableSpecification', cssSelector: ['[data-speakable]'] },
    ...(reviewed ? { lastReviewed, reviewedBy: { '@id': PHYSICIAN_ID } } : {}),
  };
}

/** FAQPage built from the same arrays the page renders. Pass only items that are also visible. */
export function faqNode(path: string, faqs: readonly FaqItem[]): Node {
  return {
    '@type': 'FAQPage',
    '@id': faqId(path),
    isPartOf: { '@id': webPageId(path) },
    mainEntity: faqs.map((item) => ({
      '@type': 'Question',
      name: item.question,
      acceptedAnswer: { '@type': 'Answer', text: item.answer },
    })),
  };
}

/** BreadcrumbList built from the same trail the page shows. */
export function breadcrumbNode(path: string, items: readonly Crumb[]): Node {
  return {
    '@type': 'BreadcrumbList',
    '@id': breadcrumbId(path),
    itemListElement: items.map((item, index) => ({
      '@type': 'ListItem',
      position: index + 1,
      name: item.name,
      item: absoluteUrl(item.path),
    })),
  };
}

/** Wraps nodes in a single @graph document for one page. */
export function graph(...nodes: Node[]): Node {
  return { '@context': 'https://schema.org', '@graph': nodes };
}

interface PageGraphInput {
  key: PageKey;
  faqs?: readonly FaqItem[];
  breadcrumb?: readonly Crumb[];
  about?: 'clinic' | 'physician';
}

/**
 * The full JSON-LD document for one page: site, clinic, physician, the page itself, and its FAQ and
 * breadcrumb when it shows them. Clinical pages are typed MedicalWebPage; the physician page is a ProfilePage.
 */
export function pageGraph({ key, faqs: shown, breadcrumb, about }: PageGraphInput): Node {
  // Medical group names stay out of structured data until the owner confirms the carrier roster (gate S3).
  const faqs = shown?.filter((item) => item.schema !== false && !NAMES_MEDICAL_GROUP.test(item.question + item.answer));
  const meta: { path: string; title: string; description: string; clinical?: boolean; secondReview?: boolean; lastModified: string } = {
    ...PAGE_META[key],
  };
  const type: WebPageInput['type'] =
    key === 'panesar' ? 'ProfilePage' : key === 'contact' ? 'ContactPage' : meta.clinical ? 'MedicalWebPage' : 'WebPage';
  return graph(
    websiteNode(),
    clinicNode(),
    physicianNode(),
    webPageNode({
      path: meta.path,
      name: meta.title,
      description: meta.description,
      type,
      dateModified: meta.lastModified,
      lastReviewed: reviewDateFor(meta),
      about: about ?? (key === 'panesar' ? 'physician' : 'clinic'),
      // The Elk Grove page is written for Elk Grove patients; the office itself stays in Sacramento (address above).
      ...(key === 'elkGrove' ? { spatialCoverage: city('Elk Grove') } : {}),
      breadcrumb: Boolean(breadcrumb),
      faq: Boolean(faqs?.length),
    }),
    ...(faqs?.length ? [faqNode(meta.path, faqs)] : []),
    ...(breadcrumb ? [breadcrumbNode(meta.path, breadcrumb)] : []),
  );
}
