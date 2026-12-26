import { describe, expect, it } from 'vitest';
import * as content from '@/data/content';
import { PAGE_META, isLive, type PageKey } from '@/data/pages';
import { CREDENTIALS } from '@/data/practice';
import { buildLlmsFullTxt } from '@/lib/llms-full';
import { buildLlmsTxt } from '@/lib/llms';
import { renderSitePage, textLines } from './helpers/site-html';

/**
 * California Bus. & Prof. Code section 651: a physician may use "board certified" only when the full name of the certifying
 * board is in the same statement. The text of held pages is checked too, so unlocking one cannot publish the short form.
 */
// Any use, not only claims about Dr. Panesar: generic advice ("is board certified,") and questions end the phrase too.
const CLAIM = /\bboard[- ]certified\b/i;
const unnamed = (lines: string[]) => lines.filter((line) => CLAIM.test(line) && !line.includes(CREDENTIALS.boardBody));

const quoted = (json: string) => json.match(/"(?:[^"\\]|\\.)*"/g) ?? [];

describe('"board certified" always names the certifying board', () => {
  it('catches the short form', () => {
    expect(unnamed(['Dr. Panesar is a board-certified family physician.'])).toHaveLength(1);
    expect(unnamed(['A good family doctor is board certified, explains...', 'Is my doctor board certified?'])).toHaveLength(2);
  });

  it.each((Object.keys(PAGE_META) as PageKey[]).filter((key) => isLive(PAGE_META[key])))('%s: page text, title, descriptions and JSON-LD', (key) => {
    const page = renderSitePage(key);
    const jsonLd = page.jsonLd.flatMap(quoted);
    expect(unnamed([...textLines(page.html), page.title, page.description, ...jsonLd])).toEqual([]);
  });

  it('every content string and description, held pages included', () => {
    expect(unnamed([...quoted(JSON.stringify(content)), ...Object.values(PAGE_META).map((page) => page.description)])).toEqual([]);
  });

  it('llms.txt and llms-full.txt', () => {
    expect(unnamed(`${buildLlmsTxt()}\n${buildLlmsFullTxt()}`.split('\n'))).toEqual([]);
  });
});
