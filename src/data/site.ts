import { mapsDirectionsUrl } from '@/lib/utils';
import type { PhoneNumber } from '@/types';

/**
 * Site-wide constants for Apollo Physicians. Every value here is either from the
 * NPPES registry or was supplied by the practice. See practice.ts
 * for the source of each claim shown on the pages.
 */

/**
 * Public origin for canonical URLs, sitemap, robots, OpenGraph, and schema IDs. Pinned in code so
 * no environment variable, preview deployment, or localhost value can change it.
 */
export const SITE_URL = 'https://www.apollophysicians.com' as const;

/**
 * Absolute URL for a route path. The home page has no trailing slash, so canonicals, the sitemap,
 * and schema all use the same string.
 */
export function absoluteUrl(path: string): string {
  return path === '/' ? SITE_URL : `${SITE_URL}${path}`;
}

/** Stable absolute URLs for brand assets used in metadata and schema. */
export const ASSETS = {
  logo: `${SITE_URL}/brand/logo.png`,
  shareCard: `${SITE_URL}/brand/share-card.png`,
} as const;

/** A physician profile on another site, shown on the physician page and used as schema.org sameAs. */
export interface ExternalProfile {
  label: string;
  url: string;
}

/**
 * Profiles for the physician. Each was opened on 5 Nov 2026 and shows Dr. Panesar, family medicine,
 * at this office address and phone. Sharecare was dropped because it could not be opened (HTTP 403),
 * so it could not be verified. Add Google Business Profile, Healthgrades or Zocdoc only after checking.
 */
export const PHYSICIAN_PROFILE_LIST: readonly ExternalProfile[] = [
  { label: 'Doximity', url: 'https://www.doximity.com/pub/paramjit-panesar-md' },
  { label: 'WebMD', url: 'https://doctor.webmd.com/doctor/paramjit-panesar-c3eb9c8a-cf8b-4162-99f1-8af864e0efac-overview' },
];

export const PHYSICIAN_PROFILES: readonly string[] = PHYSICIAN_PROFILE_LIST.map((p) => p.url);

/**
 * Profiles of the clinic itself (schema.org sameAs on the MedicalClinic). Empty until each is checked to show this
 * office, its phone 916-236-5800 and the corrected hours. Nothing here is published while the list is empty.
 * TODO_VERIFY Google Business Profile: the claimed "Apollo Physicians" place is CID 1496030574359273550
 *   (https://www.google.com/maps?cid=1496030574359273550, read 21 Nov 2026); add it once the owner confirms the
 *   listing is theirs (client-confirmations item 33) and its hours match OFFICE_HOURS.
 * TODO_VERIFY Yelp: claimed, but still shows the legacy phone number (21 Nov 2026). Add after the phone is corrected.
 * TODO_VERIFY Healthgrades: not checked (blocked from our connection).
 * TODO_VERIFY NPI Registry: the owner told us not to publish the NPI (Nov 2026). Leave out unless that changes.
 */
export const CLINIC_PROFILES: readonly string[] = [];

/**
 * Office coordinates: the pin on the practice's own Google Maps listing ("Apollo Physicians", family
 * practice physician), read on 5 Nov 2026 as 38.4601913, -121.4131662 and rounded to five decimals.
 * It sits on Timberlake Way next to Highway 99. The US Census geocoder and OpenStreetMap placed the
 * address about 240 m west (38.45994, -121.41591); street-range geocoders interpolate along the road
 * and can miss a building set back from it, so the business's own pin is used. The practice should
 * confirm the pin in its Google Business Profile (docs/seo/client-confirmations.md, item 39).
 */
export const GEO = { latitude: 38.46019, longitude: -121.41317 } as const;

export const BRAND: { readonly name: string; readonly legalName: string | null } = {
  /** Public-facing brand. Confirmed by the practice. */
  name: 'Apollo Physicians',
  /**
   * Legal business name, confirmed by the owner on 6 Nov 2026 (docs/seo/client-confirmations.md, item 4).
   * The "PHYSICANS" spelling in the NPI registry is a registry typo. Shown in the footer and the schema.
   */
  legalName: 'Apollo Physicians Medical Group',
};

/**
 * Who this practice is, said so that it cannot be mistaken for Apollo Hospitals in India: "apollo" searches from India,
 * the Philippines, Malaysia and Pakistan were 7.7% of AI-search impressions (Search Console, 24 to 30 Nov 2026).
 * Shown in the footer of every page and used as the clinic's schema.org disambiguatingDescription and in llms.txt.
 * Non-affiliation stated by the site owner in the 3 Dec 2026 brief.
 * Item 40 answered by the site owner on 18 Dec 2026: Community Health Centers of America (CHCA) owns and operates the
 * clinic, and Apollo Physicians provides contracted physician and nurse practitioner care there. Never call the
 * practice "independent".
 */
export const DISAMBIGUATION =
  'Apollo Physicians Medical Group provides contracted family medicine care at the Community Health Centers of America (CHCA) clinic in South Sacramento, California, United States. It is not affiliated with Apollo Hospitals in India.';

/**
 * Office hours. Given by the site owner on 18 Dec 2026 for the CHCA transition (replaces the 11 Nov 2026 hours):
 * Monday, Tuesday, Thursday and Friday 8:00 to 5:00, Wednesday 9:00 to 6:00, Saturday and Sunday closed. The contact
 * page, Quick Facts, llms.txt and the schema `openingHoursSpecification` all read this one value. Google Business
 * Profile, WebMD and Vitals must be corrected to match.
 */
export interface OfficeHoursRow {
  /** schema.org day names, for example ["Monday", "Tuesday"]. */
  days: readonly string[];
  /** 24-hour HH:MM. */
  opens: string;
  closes: string;
}
export const OFFICE_HOURS: readonly OfficeHoursRow[] | null = [
  { days: ['Monday', 'Tuesday'], opens: '08:00', closes: '17:00' },
  { days: ['Wednesday'], opens: '09:00', closes: '18:00' },
  { days: ['Thursday', 'Friday'], opens: '08:00', closes: '17:00' },
];

/** Days the office is closed, for copy such as "Closed Saturday and Sunday." */
export const CLOSED_DAYS = 'Saturday and Sunday';

/** "8:30 a.m." from "08:30". */
function clock(hhmm: string): string {
  const [h = 0, m = 0] = hhmm.split(':').map(Number);
  return `${h % 12 || 12}:${String(m).padStart(2, '0')} ${h < 12 ? 'a.m.' : 'p.m.'}`;
}

/**
 * The hours as a sentence fragment, for copy: "Monday and Tuesday from 8:00 a.m. to 5:00 p.m., Wednesday from 9:00 a.m.
 * to 6:00 p.m. and Thursday and Friday from 8:00 a.m. to 5:00 p.m." Every FAQ and page that states the hours uses this,
 * so a change to OFFICE_HOURS reaches all of them. Two days read "X and Y"; three or more read "X to Y".
 */
function dayRange(days: readonly string[]): string {
  if (days.length === 1) return days[0] ?? '';
  return `${days[0]} ${days.length === 2 ? 'and' : 'to'} ${days[days.length - 1]}`;
}
const HOURS_PARTS = (OFFICE_HOURS ?? []).map((row) => `${dayRange(row.days)} from ${clock(row.opens)} to ${clock(row.closes)}`);
export const HOURS_SENTENCE =
  HOURS_PARTS.length > 1 ? `${HOURS_PARTS.slice(0, -1).join(', ')} and ${HOURS_PARTS[HOURS_PARTS.length - 1]}` : (HOURS_PARTS[0] ?? '');

/** "Wednesday from 9:00 a.m. to 6:00 p.m.": the day the office stays open later. */
export const WEDNESDAY_HOURS = HOURS_PARTS.find((part) => part.startsWith('Wednesday')) ?? '';

/** Areas served, as given by the owner on 6 Nov 2026. Shown on the home and contact pages and in the schema. */
export const AREAS_SERVED = {
  cities: ['Sacramento', 'Elk Grove'],
  neighborhoods: ['South Sacramento', 'Valley Hi', 'Laguna', 'Florin', 'Meadowview', 'Parkway'],
  /** Farther communities whose patients are welcome at the one office (owner brief, 22 Dec 2026). No pages of their own. */
  nearby: ['Land Park', 'Greenhaven', 'West Sacramento', 'Galt', 'Wilton'],
  zipSacramento: ['95823', '95828'],
  zipElkGrove: ['95624', '95757', '95758'],
} as const;

/**
 * Location facts checked in Google Maps on 6 Nov 2026: the office is 0.4 mile (about a 9-minute walk, 2 minutes
 * by car) from Methodist Hospital of Sacramento, 7500 Hospital Dr, beside Highway 99. Cosumnes River Blvd, named
 * by the owner, is further south and is not described as adjacent. Being near a hospital is not an affiliation.
 */
export const LOCATION = {
  nearHospital: 'Methodist Hospital of Sacramento',
  hospitalDistance: '0.4 mile',
  highway: 'Highway 99',
  crossStreet: 'Bruceville Road',
} as const;

/**
 * Drive times from Elk Grove, read from Google Maps on 6 Nov 2026 ("leave now", usual traffic). Both origins gave
 * about 12 minutes. The 95757 search did not return a result, so no claim is made for it.
 */
export const ELK_GROVE_DRIVE = {
  minutes: 12,
  milesFrom95758: '6.6',
  routeFrom95758: 'Laguna Blvd and Franklin Blvd',
  altRouteFrom95758: 'Laguna Blvd and Bruceville Rd',
  routeFrom95624: 'Bond Rd and CA-99 North',
  checked: 'November 2026',
} as const;

/**
 * Online booking URL (owner, 18 Nov 2026). Booking buttons and the mobile bar link here, and clicks count as
 * booking_click. NEXT_PUBLIC_BOOKING_URL overrides it; set the default to null to go back to phone-only booking.
 */
const DEFAULT_BOOKING_URL: string | null = 'https://www.chcahealth.org/';
export const BOOKING_URL: string | null = process.env.NEXT_PUBLIC_BOOKING_URL || DEFAULT_BOOKING_URL;

/** CHCA's public sliding-fee page (read 22 Dec 2026): it lists Sacramento and works from family size and household income. */
export const SLIDING_FEE_URL = 'https://www.chcahealth.org/sliding-fee-scale/';

/** The organisation that owns and runs the clinic (owner, 18 Dec 2026) and its page for this site (read 22 Dec 2026: same address, phone and hours). */
export const OPERATOR = {
  name: 'Community Health Centers of America',
  shortName: 'CHCA',
  url: 'https://www.chcahealth.org/',
  siteName: 'Sacramento – New Family Practice',
  siteUrl: 'https://www.chcahealth.org/locations/sacramento-new-family-practice/',
} as const;

/** The practice's own "write a review" link (gate S2). Unset: no review button is shown. */
export const GOOGLE_REVIEW_URL: string | null = process.env.NEXT_PUBLIC_GOOGLE_REVIEW_URL || null;

/** The only public phone number. Confirmed by the practice. Single source of truth, like OFFICE. */
export const PHONES = {
  main: { label: 'Main', display: '916-236-5800', tel: '+19162365800' } satisfies PhoneNumber,
} as const;

const OFFICE_PARTS = {
  /** Street name alone, for sentences such as "on Timberlake Way". */
  streetName: 'Timberlake Way',
  street: '8191 Timberlake Way, Suite 200',
  city: 'Sacramento',
  state: 'CA',
  postalCode: '95823',
} as const;

/**
 * The only office. Confirmed by the practice; matches the NPPES location record.
 * This is the single source of truth: every page, meta description, schema block and llms.txt reads
 * the address from here (a unit test fails if a literal copy appears elsewhere in src/).
 */
export const OFFICE = {
  ...OFFICE_PARTS,
  /** Full single-line form used in visible copy and map links. */
  line: `${OFFICE_PARTS.street}, ${OFFICE_PARTS.city}, ${OFFICE_PARTS.state} ${OFFICE_PARTS.postalCode}`,
} as const;

/** Directions link: the confirmed Google listing when its URL is set (gate S2), otherwise Google Maps for the address. */
export const DIRECTIONS_URL: string = process.env.NEXT_PUBLIC_GBP_MAPS_URL || mapsDirectionsUrl(OFFICE.line);
