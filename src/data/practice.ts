import type { FaqItem } from '@/types';
import { ELK_GROVE_DRIVE, HOURS_SENTENCE, LOCATION, OFFICE, PHONES } from './site';

/**
 * Every claim the pages make, with its source.
 *
 * Sources:
 * - OWNER: stated by the owner in the project brief of 6 Nov 2026 (docs/seo/client-confirmations.md).
 * - CHECKED: read by us on 6 Nov 2026 in Google Maps or a public registry.
 * - Anything not listed here is not shown. The facts the owner asked to confirm first (office hours, languages,
 *   other clinicians, extra services and extra plans) are deliberately absent. They are listed in
 *   docs/seo/client-confirmations.md under "open facts".
 */

/**
 * Owner input of 13 Dec 2026 (SEO_PLAN.md section 0: CONFIRMED). The clinic schema, Quick Facts, badges, hero and footer
 * read this flag. If the practice stops taking new patients, set it to false: site-html.test.ts then lists every page
 * that still makes the claim in its copy.
 */
export const ACCEPTING_NEW_PATIENTS: boolean = true;

/**
 * OWNER, 18 Dec 2026 (CHCA transition request): Medicare, Medi-Cal and dual-eligible plans are featured; Hill
 * Physicians, Sutter Health and the commercial plans (Aetna, Anthem Blue Cross, Blue Shield of California, Cigna,
 * Health Net, UnitedHealthcare) were removed. Nivano Physicians (confirmed 11 Nov 2026) was not named for removal; it is a
 * medical group, so it sits in MEDICAL_GROUPS, not here (gate S3).
 * Uninsured patients are offered CHCA's sliding-fee discount program (UNINSURED_LINE).
 */
export const INSURANCE_ACCEPTED: readonly string[] = ['Medicare', 'Medi-Cal', 'dual-eligible (Medicare and Medi-Cal) plans'];

/**
 * OWNER. Medical groups and networks, never listed with the insurers (gate S3, pending the owner's carrier roster). Each
 * mention sits in a line that says "network" or "medical group", and none appears in JSON-LD, meta tags or titles; the
 * Nivano page alone may name Nivano there.
 */
export const MEDICAL_GROUPS = ['Nivano Physicians'] as const;
export const NAMES_MEDICAL_GROUP = /Nivano/;
export const MEDICAL_GROUPS_SENTENCE = `Medical group: ${MEDICAL_GROUPS[0]} (not an insurance company).`;
export const CONFIRM_PLAN_LINE = `Please confirm your plan with our office at ${PHONES.main.display}.`;

/** The same list split by type, for the insurance page. */
export const INSURANCE_GROUPS = [
  { type: 'Medicare', names: ['Medicare'] },
  { type: 'Medi-Cal', names: ['Medi-Cal (most plans)'] },
  { type: 'Dual-eligible', names: ['Medicare and Medi-Cal (Medi-Medi) plans'] },
  { type: 'Medical group or network', names: ['Nivano Physicians (physician network)'] },
  { type: 'No insurance', names: ['Sliding-Fee Discount Program (through CHCA)'] },
] as const;

/** Date the practice last supplied the plan list. Shown on the insurance page. */
export const INSURANCE_LIST_DATE = '18 December 2026';

/** OWNER, 18 Dec 2026: uninsured patients use CHCA's sliding-fee discount program. */
export const UNINSURED_LINE = 'Patients without insurance can ask about the Sliding-Fee Discount Program, managed through CHCA.';

/** OWNER, 18 Dec 2026: interpretation offered at the clinic, in the practice's own words. */
export const INTERPRETER_LINE = 'Free professional medical interpretation in Spanish and 240+ languages is available for all visits via LanguageLine.';

/** OWNER, 18 Dec 2026: who runs the clinic. Used in the footer, FAQs and llms.txt. */
export const OPERATOR_LINE =
  'Apollo Physicians provides contracted physician and nurse practitioner care at the South Sacramento clinic of Community Health Centers of America (CHCA), which owns and operates the clinic.';

/** CONFIRMED 11 Nov 2026 (item 27): telemedicine for patients in California. Visit types were not supplied. */
export const TELEMEDICINE = 'Telemedicine visits for patients in California.';

/** Booking: online or by phone (owner, 18 Nov 2026: same-day and next-day claims removed). New patients accepted. No prices are published anywhere on the site. */
export const APPOINTMENT_AVAILABILITY = 'Book online or by phone.';

/** OWNER and NPPES: family medicine. */
export const SPECIALTY = 'Family Medicine';

/**
 * The family medicine services the practice offers, as approved in Dr. Panesar's review of 12 Nov 2026 (the
 * /services page). One list for the services page, the home and Elk Grove pages, their FAQs and the schema, so
 * no page can name a service the others do not. Show it only where the services page is live (isLive).
 */
export const FAMILY_MEDICINE_SERVICES = [
  'Annual physicals and preventive care',
  'School and sports physicals',
  'Vaccinations',
  'Care for ongoing conditions such as diabetes and high blood pressure',
] as const;

/** "annual physicals and preventive care, school and sports physicals, vaccinations, and care for ..." */
export function servicesSentence(): string {
  const items = FAMILY_MEDICINE_SERVICES.map((s) => s.charAt(0).toLowerCase() + s.slice(1));
  const last = items.pop() ?? '';
  return `${items.join(', ')}, and ${last}`;
}

/** OWNER (Nov 2026): the practice has two other providers. Their names and details were not supplied, so none are shown. */
export const OTHER_PROVIDERS = 'Apollo Physicians has two other providers besides Dr. Panesar.';

export interface Clinician {
  name: string;
  /** For example "MD" or "NP". */
  credentials: string;
  role: string;
  languages?: string;
}

/**
 * TODO_VERIFY (client-confirmations item 17, audit U5): the owner said two other clinicians practise here but gave no
 * names. Directories disagree (WebMD and Vitals list five; the online booking provider lists a nurse practitioner), so
 * none is used. Replace each null with the practice's own details and the physician page's Care team section lists
 * them. A null slot publishes nothing.
 */
export const OTHER_CLINICIANS: readonly (Clinician | null)[] = [null, null];

/**
 * TODO_VERIFY: a one-line welcome in Punjabi (Gurmukhi script) and in Hindi (Devanagari) for the languages page, written
 * or checked by a native speaker at the practice (Dr. Panesar). Left null so no unreviewed translation is published.
 * Once filled, the page shows each in its own lang="pa" / lang="hi" block.
 */
export const NATIVE_GREETINGS: { readonly pa: string | null; readonly hi: string | null } = { pa: null, hi: null };

/** Names used on the pages. */
export const PROVIDER = {
  name: 'Dr. Paramjit Panesar, MD',
  shortName: 'Dr. Paramjit Panesar',
  fullName: 'Paramjit Panesar',
  honorificPrefix: 'Dr.',
  honorificSuffix: 'MD',
} as const;

/**
 * OWNER: the physician's credentials. Board certification can be checked by the public on the ABMS site.
 * The license number, NPI and immigration (civil surgeon) designation are deliberately NOT published (owner
 * instruction, Nov 2026).
 * Languages: Dr. Panesar speaks English, Punjabi and Hindi (owner, 15 Nov 2026, item 16). Staff languages are not confirmed.
 */
export const CREDENTIALS = {
  boardBody: 'American Board of Family Medicine',
  boardShort: 'ABFM',
  medicalSchool: 'Dayanand Medical College',
  medicalSchoolYear: '2004',
  medicalSchoolPlace: 'Ludhiana, Punjab, India',
  residency: 'University of Arkansas for Medical Sciences (UAMS)',
  residencyYears: '2007 to 2010',
} as const;

/** OWNER (15 Nov 2026, item 16): languages Dr. Panesar speaks with patients. Staff languages are not confirmed. */
export const PHYSICIAN_LANGUAGES = [
  { name: 'English', code: 'en' },
  { name: 'Punjabi', code: 'pa' },
  { name: 'Hindi', code: 'hi' },
] as const;

/** "English, Punjabi and Hindi" */
export const LANGUAGES_SENTENCE = 'English, Punjabi and Hindi';

/** Public places to check the credentials above. */
export const VERIFY_LINKS = {
  certification: { label: 'Certification Matters (ABMS)', href: 'https://www.certificationmatters.org/find-my-doctor/' },
  medicalBoard: { label: 'Medical Board of California lookup', href: 'https://www.mbc.ca.gov/License-Verification/' },
  medicare: { label: 'Medicare.gov', href: 'https://www.medicare.gov/' },
} as const;

/**
 * "Why families choose Apollo Physicians" on the home page. Every point restates a fact from this file or site.ts; none
 * compares the practice with another one.
 */
export const WHY_FAMILIES_CHOOSE: readonly { title: string; text: string; link: { label: string; href: string } }[] = [
  {
    title: 'A board-certified family physician',
    text: `Dr. Panesar is certified in family medicine by the ${CREDENTIALS.boardBody}, and you can check it yourself.`,
    link: { label: 'Dr. Panesar’s training and credentials', href: '/dr-paramjit-panesar-md' },
  },
  {
    title: 'Later hours on Wednesdays',
    text: `The office is open ${HOURS_SENTENCE}`,
    link: { label: 'Hours, map and directions', href: '/contact' },
  },
  {
    title: `Visits in ${LANGUAGES_SENTENCE}`,
    text: 'Dr. Panesar speaks all three languages with patients, so family members do not have to interpret.',
    link: { label: 'Punjabi and Hindi speaking doctor', href: '/punjabi-hindi-speaking-doctor-sacramento' },
  },
  {
    title: 'Medicare, Medi-Cal and dual-eligible plans',
    text: 'Medicare, most Medi-Cal plans and dual-eligible (Medi-Medi) plans are accepted, and people without insurance can ask about the sliding-fee discount.',
    link: { label: 'Insurance and payment options', href: '/insurance-accepted' },
  },
  {
    title: 'One office for checkups and ongoing care',
    text: `The practice offers ${servicesSentence()}.`,
    link: { label: 'Family medicine services', href: '/services' },
  },
  {
    title: 'Two ways to be seen',
    text: `Come to the office next to ${LOCATION.highway}, or ask about telemedicine if you are in California.`,
    link: { label: 'How to become a new patient', href: '/new-patients' },
  },
];

/** One office, stated plainly and led with access. Elk Grove patients are seen at the Sacramento office. */
export const ELK_GROVE_NOTE = `Apollo Physicians has one office, in South Sacramento at ${OFFICE.line}. Elk Grove patients are seen there.`;

/**
 * Which published facts /llms.txt may carry. The owner confirmed each of these on 6 Nov 2026, so all are on.
 * Flip one to false to remove it from llms.txt if it ever needs to come down.
 */
export const LLMS_CONFIRMED = {
  insurance: true,
  appointmentAvailability: true,
} as const;

/** Printed insurance list in reading order, e.g. "Medicare, Medi-Cal, and Nivano Physicians". */
export function insuranceSentence(): string {
  const list = [...INSURANCE_ACCEPTED];
  const last = list.pop() ?? '';
  return `${list.join(', ')}, and ${last}`;
}

const CALL = PHONES.main.display;
const ELK_DRIVE = `about ${ELK_GROVE_DRIVE.minutes} minutes`;

/**
 * Direct-answer copy. Each answer opens with the answer, names the practice so it can be quoted alone,
 * and is 40 to 60 words (tests enforce this). Dr. Panesar's pronouns were not supplied, so none is used.
 */

/** 40 to 60 words, directly under the home page H1. Quotable on its own. */
export const HOME_DIRECT_ANSWER = `Apollo Physicians is a family medicine and primary care practice at ${OFFICE.line}, led by ${PROVIDER.name}, who is board certified in family medicine. New patients are welcome, and the office accepts Medicare, Medi-Cal and dual-eligible plans. Uninsured patients can ask about a sliding-fee discount. Book online or call ${CALL}.`;

/**
 * 40 to 60 words, directly under the Elk Grove page H1. It answers "who, where, how far, how qualified" in that
 * order: the one office is in South Sacramento, and the drive is the Google Maps reading, attributed.
 */
export const ELK_GROVE_DIRECT_ANSWER = `Apollo Physicians is a family medicine and primary care practice at ${OFFICE.street}, in South Sacramento, about ${ELK_GROVE_DRIVE.minutes} minutes by car from Elk Grove ZIP codes 95758 and 95624 (Google Maps). ${PROVIDER.name}, is board certified in family medicine. New patients are welcome, and telemedicine is available for California patients. Call ${CALL}.`;

/** 40 to 60 words, under the Elk Grove page's "How do I choose a family doctor in Elk Grove?" heading. Verified facts only. */
export const ELK_GROVE_CHOOSING_ANSWER = `To choose a family doctor from Elk Grove, check board certification, your insurance plan, the drive, and the languages the doctor speaks. At Apollo Physicians, ${PROVIDER.name}, is board certified in family medicine and speaks ${LANGUAGES_SENTENCE}. The one office, in South Sacramento, is ${ELK_DRIVE} by car from Elk Grove.`;

/** One quotable sentence, used inside answers. */
export const HOME_LEAD = `Apollo Physicians is a family medicine and primary care practice at ${OFFICE.line}.`;

/** 40 to 60 words, directly under the physician page H1. */
export const PANESAR_DIRECT_ANSWER = `${PROVIDER.name}, is a family physician at Apollo Physicians, ${OFFICE.line}. Dr. Panesar is board certified in family medicine by the ${CREDENTIALS.boardBody}, earned a medical degree from ${CREDENTIALS.medicalSchool}, and completed residency at UAMS. Dr. Panesar speaks ${LANGUAGES_SENTENCE}. Call ${CALL} to book.`;

/** Kept for the quotable sentence in answers. */
export const PANESAR_LEAD = `${PROVIDER.name}, practices family medicine at Apollo Physicians, ${OFFICE.line}.`;

export const HOME_FAQS: readonly FaqItem[] = [
  {
    schema: false,
    question: 'Where is Apollo Physicians located?',
    answer: `${HOME_LEAD} The office is in South Sacramento, about ${LOCATION.hospitalDistance} from ${LOCATION.nearHospital} and next to ${LOCATION.highway}. ${PROVIDER.shortName} sees patients at this one office. Call ${CALL} for directions.`,
  },
  {
    question: 'How do I book an appointment?',
    answer: `Call Apollo Physicians at ${CALL} to book an appointment with ${PROVIDER.name}. You can also book online. New patients are welcome. Tell the office whether you have insurance or will pay yourself, and bring a photo ID to your visit.`,
  },
  {
    schema: false,
    question: 'What insurance does Apollo Physicians accept?',
    answer: `Apollo Physicians accepts ${insuranceSentence()}. ${MEDICAL_GROUPS_SENTENCE} ${UNINSURED_LINE} ${CONFIRM_PLAN_LINE} Plans can change, so ask before your first visit.`,
  },
  {
    question: 'Can I book an appointment online?',
    answer: `Yes. Apollo Physicians takes appointment requests online, and you can also call ${CALL}. Choose the time that suits you, and confirm it with the office if you are unsure. If you have an emergency, call 911 instead of the office.`,
  },
  {
    schema: false,
    question: 'Does Apollo Physicians serve patients from Elk Grove?',
    answer: `Yes. Apollo Physicians serves Elk Grove families from its single office in South Sacramento. Google Maps shows ${ELK_DRIVE} by car from Elk Grove ZIP codes 95758 and 95624 with usual traffic. Elk Grove patients book the same way as everyone else. Call ${CALL}.`,
  },
  {
    schema: false,
    question: 'Who is Dr. Paramjit Panesar?',
    answer: `${PROVIDER.name}, is a family physician at Apollo Physicians in Sacramento. Dr. Panesar is board certified in family medicine by the ${CREDENTIALS.boardBody}, completed residency at UAMS, and speaks ${LANGUAGES_SENTENCE} with patients. Dr. Panesar sees patients at ${OFFICE.street}.`,
  },
  {
    question: 'Does Apollo Physicians have a Punjabi or Hindi speaking doctor?',
    answer: `Yes. ${PROVIDER.name}, the family physician at Apollo Physicians in South Sacramento, speaks ${LANGUAGES_SENTENCE} with patients. Dr. Panesar earned a medical degree from ${CREDENTIALS.medicalSchool} in ${CREDENTIALS.medicalSchoolPlace}. Call ${CALL} and say you would like your visit in Punjabi or Hindi.`,
  },
  {
    question: 'Is Apollo Physicians a primary care practice in South Sacramento?',
    answer: `Yes. Apollo Physicians is a family medicine practice, which is primary care, in South Sacramento at ${OFFICE.street}. ${PROVIDER.name}, a board-certified family physician, can be your primary care physician for checkups, physicals, vaccinations and ongoing conditions. Call ${CALL} to book or to name Dr. Panesar as your primary doctor.`,
  },
  {
    schema: false,
    question: 'Is Apollo Physicians accepting new patients?',
    answer: `Yes. Apollo Physicians is accepting new patients at ${OFFICE.street}, ${OFFICE.city}. To become a patient, call ${CALL}, tell the office your insurance plan or that you will pay yourself, and ask for the next available appointment. Bring a photo ID and your insurance card to the first visit.`,
  },
  {
    question: 'What primary care services does Apollo Physicians offer in Sacramento?',
    clinical: true,
    answer: `Apollo Physicians offers family medicine and primary care in South Sacramento with ${PROVIDER.name}: ${servicesSentence()}. Telemedicine visits are available for patients in California. Call ${CALL} to ask whether a service fits your needs.`,
  },
  {
    question: 'Who runs the clinic where Apollo Physicians sees patients?',
    answer: `${OPERATOR_LINE} The clinic is at ${OFFICE.line}. Online appointments and clinic operations are managed through CHCA. Call ${CALL} with any question about your visit.`,
  },
  {
    question: 'What are the office hours at Apollo Physicians?',
    answer: `Apollo Physicians is open ${HOURS_SENTENCE} Pacific time. The South Sacramento office is closed on Saturday and Sunday. You can book online at any time, or call ${CALL} while the office is open.`,
  },
];

export const PANESAR_FAQS: readonly FaqItem[] = [
  {
    question: 'Who else is on the care team at Apollo Physicians?',
    answer: `Besides ${PROVIDER.name}, two other clinicians see patients at Apollo Physicians, ${OFFICE.street}. Their names and credentials will be added to the care team section of this page once the practice confirms them. When you call ${CALL} to book, ask who your visit will be with.`,
  },
  {
    question: 'What languages does Dr. Panesar speak?',
    answer: `${PROVIDER.name}, speaks ${LANGUAGES_SENTENCE} with patients at Apollo Physicians, ${OFFICE.street}, in South Sacramento. Patients can have the whole visit with the doctor in Punjabi or Hindi. ${INTERPRETER_LINE} Mention your language when you call ${CALL}.`,
  },
  {
    question: 'Who is Dr. Paramjit Panesar?',
    answer: `${PROVIDER.name}, is a family physician at Apollo Physicians in Sacramento. Dr. Panesar is board certified in family medicine, earned a medical degree from ${CREDENTIALS.medicalSchool} in ${CREDENTIALS.medicalSchoolYear}, and completed residency at UAMS from 2007 to 2010. Dr. Panesar practices at Apollo Physicians in South Sacramento.`,
  },
  {
    question: 'Is Dr. Panesar board certified?',
    answer: `Yes. ${PROVIDER.name}, is board certified in family medicine by the ${CREDENTIALS.boardBody}. You can check any physician's certification free on Certification Matters, the American Board of Medical Specialties lookup, before you book. Call ${CALL} to book a visit at Apollo Physicians.`,
  },
  {
    question: 'Where did Dr. Panesar train?',
    answer: `${PROVIDER.name}, earned a medical degree from ${CREDENTIALS.medicalSchool} in ${CREDENTIALS.medicalSchoolYear}. Dr. Panesar completed residency training at the ${CREDENTIALS.residency} from ${CREDENTIALS.residencyYears}. Dr. Panesar now sees patients at Apollo Physicians in South Sacramento.`,
  },
  {
    question: 'Where does Dr. Panesar see patients?',
    answer: `${PROVIDER.name}, sees patients at Apollo Physicians, ${OFFICE.line}, in South Sacramento near ${LOCATION.highway} and about ${LOCATION.hospitalDistance} from ${LOCATION.nearHospital}. Patients also come from Elk Grove. Call ${CALL} to book a visit. You can also book online.`,
  },
  {
    question: 'How do I book an appointment with Dr. Panesar?',
    answer: `Call Apollo Physicians at ${CALL} to book an appointment with ${PROVIDER.name}. New patients are welcome, and you can also book online. Tell the office your insurance plan, or that you will pay yourself, and bring a photo ID and your insurance card to the visit.`,
  },
];

export const ELK_GROVE_FAQS: readonly FaqItem[] = [
  {
    question: 'Does Apollo Physicians serve patients from Elk Grove?',
    answer: `Yes. Elk Grove patients are seen at the one Apollo Physicians office, ${OFFICE.street}, in South Sacramento. You can book online, new patients are welcome, and the office accepts Medicare, Medi-Cal and dual-eligible plans. Call ${CALL} to book your first visit.`,
  },
  {
    question: 'Who is the family doctor at Apollo Physicians for Elk Grove patients?',
    answer: `${PROVIDER.name}, is a family physician at Apollo Physicians, the South Sacramento practice that serves Elk Grove patients. Dr. Panesar is board certified in family medicine by the ${CREDENTIALS.boardBody}, trained at ${CREDENTIALS.medicalSchool} and UAMS, and speaks ${LANGUAGES_SENTENCE}. Check the certification on Certification Matters before you book.`,
  },
  {
    question: 'What care can Elk Grove patients get at Apollo Physicians?',
    clinical: true,
    answer: `Elk Grove patients get the same family medicine care as every Apollo Physicians patient: ${servicesSentence()}. Some visits can be done by telemedicine. Call ${CALL} to ask which kind of visit fits your needs.`,
  },
  {
    question: 'What are the office hours for Elk Grove patients?',
    answer: `Apollo Physicians is open ${HOURS_SENTENCE} Pacific time, and closed on Saturday and Sunday. Elk Grove patients can book online at any time, or call ${CALL} while the office is open.`,
  },
  {
    question: 'How long is the drive from Elk Grove?',
    answer: `Google Maps estimates ${ELK_DRIVE} by car from Elk Grove ZIP codes 95758 and 95624 to the Apollo Physicians office, with usual traffic. From 95758 the trip is about ${ELK_GROVE_DRIVE.milesFrom95758} miles via ${ELK_GROVE_DRIVE.routeFrom95758}. Your time depends on where you start and when you leave, so check Google Maps first.`,
  },
  {
    question: 'What route do Elk Grove patients take?',
    answer: `To reach the Apollo Physicians office from the 95758 area, Google Maps suggests ${ELK_GROVE_DRIVE.routeFrom95758}, or ${ELK_GROVE_DRIVE.altRouteFrom95758}. From the 95624 area it suggests ${ELK_GROVE_DRIVE.routeFrom95624}. The office is next to ${LOCATION.highway} on ${OFFICE.streetName}. Use Directions from Elk Grove for your own address.`,
  },
  {
    question: 'Which Elk Grove ZIP codes does Apollo Physicians serve?',
    answer: `Apollo Physicians serves patients from Elk Grove ZIP codes 95624, 95757 and 95758, from Sacramento ZIP codes 95823 and 95828, and from neighborhoods including Valley Hi, Laguna, Florin, Meadowview and Parkway. Patients from other areas can call ${CALL} to ask about booking at the South Sacramento office.`,
  },
  {
    question: 'Can Elk Grove patients have a telemedicine visit?',
    answer: `Yes. Apollo Physicians offers telemedicine visits for patients in California, which includes Elk Grove. When you call ${CALL}, ask whether your visit can be done by telemedicine. If it needs an exam in person, the drive to the South Sacramento office is ${ELK_DRIVE} by car from Elk Grove.`,
  },
  {
    question: 'Can Elk Grove patients book online?',
    answer: `Yes. Elk Grove patients book the same way as every other Apollo Physicians patient: online at any time, or by calling ${CALL} during office hours. Because the drive takes ${ELK_DRIVE}, confirm your time with the office before you leave home.`,
  },
  {
    question: 'Can Elk Grove patients without insurance be seen?',
    answer: `Yes. Apollo Physicians sees patients without insurance at its South Sacramento office, including patients from Elk Grove. When you call ${CALL}, ask about the Sliding-Fee Discount Program, managed through CHCA, or book online. The office is ${ELK_DRIVE} by car from Elk Grove.`,
  },
  {
    question: 'Is the office near a hospital?',
    answer: `Yes. The Apollo Physicians office is about ${LOCATION.hospitalDistance}, roughly a 9-minute walk, from ${LOCATION.nearHospital} at 7500 Hospital Dr, and next to ${LOCATION.highway}. Being nearby does not mean the practice is part of the hospital. Call ${CALL} for directions or to book an appointment.`,
  },
];
