import { OFFICE } from './site';

/**
 * CHCA transition notice. Wording is quoted from the practice's 18 Dec 2026 website request (item 1) and
 * shown site-wide above the header, so it sits above every call and booking button.
 *
 * This is the only file in src allowed to name the clinic operator; the "previous organisation" test in
 * apollo-content.test.ts exempts it. Do not repeat the operator's name elsewhere until the practice confirms
 * the rest of the transition (plans, hours, booking link, language services).
 */
export const TRANSITION_NOTICE = `Apollo Physicians provides contracted medical services at Community Health Centers of America (CHCA), located at ${OFFICE.line}. Online appointments and clinic operations are managed through CHCA.`;
