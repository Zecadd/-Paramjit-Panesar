import type { Metadata } from 'next';
import { PathnameContext } from 'next/dist/shared/lib/hooks-client-context.shared-runtime';
import { createElement, type ComponentType } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import RootLayout from '@/app/layout';
import * as annualPhysical from '@/app/annual-physical-sacramento/page';
import * as chooseDoctor from '@/app/choosing-a-family-doctor-sacramento/page';
import * as contact from '@/app/contact/page';
import * as selfPay from '@/app/doctor-without-insurance-sacramento/page';
import * as panesar from '@/app/dr-paramjit-panesar-md/page';
import * as elkGrove from '@/app/family-physician-elk-grove/page';
import * as faq from '@/app/faq/page';
import * as insurance from '@/app/insurance-accepted/page';
import * as mediCal from '@/app/medi-cal-doctor-sacramento/page';
import * as medicare from '@/app/medicare-doctor-sacramento/page';
import * as newPatients from '@/app/new-patients/page';
import * as nivano from '@/app/nivano-physicians-doctor-sacramento/page';
import * as home from '@/app/page';
import * as languages from '@/app/punjabi-hindi-speaking-doctor-sacramento/page';
import * as primaryCare from '@/app/primary-care-sacramento/page';
import * as services from '@/app/services/page';
import * as sportsPhysical from '@/app/sports-physical-sacramento/page';
import * as wellChild from '@/app/well-child-exam-sacramento/page';
import { PAGE_META, type PageKey } from '@/data/pages';

/**
 * The finished HTML of a page (root layout included), as a crawler reads it, rendered in Node. The content tests run on
 * this, so a claim typed straight into a component is caught as well as one in the data files.
 */

const ROUTES: Record<PageKey, { default: ComponentType; metadata: Metadata }> = {
  home, newPatients, annualPhysical, elkGrove, panesar, services, insurance, medicare, selfPay, mediCal, nivano, languages,
  primaryCare, sportsPhysical, wellChild, chooseDoctor, contact, faq,
};

export interface SitePage {
  key: PageKey;
  path: string;
  metadata: Metadata;
  title: string;
  description: string;
  /** The whole document. */
  html: string;
  /** The <main> element, with the shared blocks (data-boilerplate) taken out. */
  main: string;
  /** Visible text of `main`. */
  text: string;
  jsonLd: string[];
}

const ENTITIES: Record<string, string> = { '&amp;': '&', '&#x27;': "'", '&quot;': '"', '&lt;': '<', '&gt;': '>' };
export const decode = (s: string) => s.replace(/&(amp|#x27|quot|lt|gt);/g, (e) => ENTITIES[e] ?? e);

export const toText = (html: string) =>
  decode(html.replace(/<(script|style)[\s\S]*?<\/\1>/g, ' ').replace(/<!--[\s\S]*?-->/g, '').replace(/<[^>]+>/g, ' ')).replace(/\s+/g, ' ').trim();

/** Text of each block (paragraph, list item, heading, cell), so a rule can apply line by line. */
export const textLines = (html: string) =>
  html.split(/<\/?(?:p|li|ul|ol|h[1-6]|dt|dd|dl|div|section|td|th|tr|table|caption|header|footer|nav|address|button|a(?= href="\/))\b[^>]*>/).map(toText).filter(Boolean);

function withoutBoilerplate(html: string): string {
  for (;;) {
    const open = /<([a-z0-9]+)\b[^>]*\bdata-boilerplate\b[^>]*>/.exec(html);
    if (!open) return html;
    const tags = new RegExp(`<(/?)${open[1]}\\b[^>]*>`, 'g');
    tags.lastIndex = open.index + open[0].length;
    for (let depth = 1; depth > 0; ) {
      const tag = tags.exec(html);
      if (!tag) throw new Error(`unclosed ${open[0]}`);
      depth += tag[1] ? -1 : 1;
    }
    html = `${html.slice(0, open.index)} ${html.slice(tags.lastIndex)}`;
  }
}

export function renderSitePage(key: PageKey): SitePage {
  const { default: Page, metadata } = ROUTES[key];
  const html = renderToStaticMarkup(
    createElement(PathnameContext.Provider, { value: PAGE_META[key].path }, createElement(RootLayout, null, createElement(Page))),
  );
  const main = withoutBoilerplate(/<main[\s\S]*<\/main>/.exec(html)?.[0] ?? '');
  return {
    key,
    path: PAGE_META[key].path,
    metadata,
    title: (metadata.title as { absolute: string }).absolute,
    description: metadata.description ?? '',
    html,
    main,
    text: toText(main),
    jsonLd: [...html.matchAll(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/g)].map((m) => m[1] as string),
  };
}

export const tagTexts = (html: string, tag: string) => [...html.matchAll(new RegExp(`<${tag}\\b[^>]*>([\\s\\S]*?)</${tag}>`, 'g'))].map((m) => toText(m[1] as string));
export const hrefs = (html: string) => [...html.matchAll(/<a\b[^>]*\bhref="([^"]*)"/g)].map((m) => decode(m[1] as string));
