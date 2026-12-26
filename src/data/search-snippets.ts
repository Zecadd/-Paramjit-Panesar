import { CREDENTIALS } from '@/data/practice';
import { OFFICE, PHONES } from '@/data/site';

/** Approved search descriptions and on-page openings for the six Wave 1 routes.
 * PAGE_META and the existing LLM direct-answer data keep their established schema and discovery text.
 */
export const SEARCH_SNIPPETS = {
  home: {
    description: `Need a family doctor in Sacramento? Dr. Panesar accepts new patients. Medicare, most Medi-Cal and dual-eligible plans, weekday hours. Call ${PHONES.main.display}.`,
    opening: `Apollo Physicians provides family medicine and primary care at ${OFFICE.street}, in South Sacramento. If you need a family doctor in Sacramento, Dr. Paramjit Panesar, MD, sees new patients for preventive visits and ongoing care. Call ${PHONES.main.display} to check your insurance or ask about paying without it, or book a visit online.`,
  },
  panesar: {
    description: `Meet Dr. Paramjit Panesar at Apollo Physicians in South Sacramento. See the doctor's training, languages and office location. Call ${PHONES.main.display} to book.`,
    opening: `Dr. Paramjit Panesar, MD, is a family physician in Sacramento, CA, board certified by the ${CREDENTIALS.boardBody}. Dr. Panesar practices family medicine at Apollo Physicians, ${OFFICE.line}. Dr. Panesar speaks English, Punjabi and Hindi with patients. Book online or call ${PHONES.main.display} to ask about a first visit.`,
  },
  insurance: {
    description: `Check your insurance plan at Apollo Physicians in Sacramento. Have your exact plan and network name ready, and call ${PHONES.main.display} before you book a visit.`,
    opening: `Apollo Physicians helps patients check insurance for visits at ${OFFICE.street}, Sacramento. Have the exact plan and network name from your card ready. Call ${PHONES.main.display} before booking to ask whether the practice can see you under that plan, and whether your plan needs to name a primary care doctor first.`,
  },
  languages: {
    description: `Dr. Paramjit Panesar, MD, speaks Punjabi, Hindi and English. Indian and South Asian families in Sacramento and Elk Grove are welcome. Call ${PHONES.main.display}.`,
    opening: `Dr. Paramjit Panesar, MD, speaks Punjabi, Hindi, and English with patients at Apollo Physicians in South Sacramento. The practice is at ${OFFICE.street}. Call ${PHONES.main.display} and say which language you would like to use during your visit. The office can confirm scheduling and help you get ready.`,
  },
  nivano: {
    description: `Ask your Nivano plan how to select Dr. Paramjit Panesar as your primary care doctor in South Sacramento. Call ${PHONES.main.display} to confirm your plan.`,
    opening: `If your plan assigns primary care through the Nivano Physicians network, ask your plan whether you can choose Dr. Paramjit Panesar, MD, at Apollo Physicians in South Sacramento. Call ${PHONES.main.display} to confirm your exact plan and ask how to book at ${OFFICE.street}. Bring your insurance card for verification.`,
  },
  medicare: {
    description: `See Apollo Physicians’ Original Medicare visit guidance and what to bring. For Medicare Advantage, call ${PHONES.main.display} to confirm your specific plan.`,
    opening: `Apollo Physicians lists Original Medicare for family medicine visits with Dr. Paramjit Panesar, MD, at ${OFFICE.street}, Sacramento. If you have Medicare Advantage, check your specific plan before booking. Call ${PHONES.main.display} to confirm coverage, ask about a first visit, and check what to bring to the appointment.`,
  },
} as const;
