import { execFileSync } from 'node:child_process';
import { describe, expect, it } from 'vitest';

/** P0-2: this repository is public, so raw Search Console exports and private audit reports stay untracked. */
const tracked = execFileSync('git', ['ls-files'], { encoding: 'utf8' }).split('\n').filter(Boolean);

describe('private SEO files are not tracked', () => {
  it('tracks no spreadsheet, export, Word or PDF report', () => {
    expect(tracked.filter((f) => /\.(csv|tsv|xlsx?|docx?|pdf|zip)$/i.test(f))).toEqual([]);
  });

  it('tracks no raw tool output, Search Console audit or the sprint plan', () => {
    expect(tracked.filter((f) => /^reports\/|raw-exports|GSC_DEEP_AUDIT|^SEO_PLAN\.md$/.test(f))).toEqual([]);
  });
});
