/** Shared types for the Apollo Physicians site. */

export interface PhoneNumber {
  label: string;
  /** Printed form shown to visitors. */
  display: string;
  /** E.164 value used for tel: links. */
  tel: string;
}

export interface PostalAddress {
  street: string;
  city: string;
  state: string;
  postalCode: string;
}

export interface NavLink {
  label: string;
  href: string;
  /** Opens in a new tab. */
  external?: boolean;
  /** Extra text for screen readers when the visible label is not enough. */
  description?: string;
}

export interface NavGroup {
  label: string;
  href: string;
  items: readonly NavLink[];
}

export interface FaqItem {
  question: string;
  answer: string;
  /**
   * True for general health information. Such items are published only after Dr. Panesar's review
   * (CLINICAL_REVIEW in src/data/pages.ts); until then they are neither shown nor in the FAQ schema.
   */
  clinical?: boolean;
  /**
   * false: shown on this page as a summary, but its FAQPage entry is on the page that owns the topic, so no two pages
   * publish the same question in structured data.
   */
  schema?: false;
}
