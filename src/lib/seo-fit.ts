/**
 * Length rules for search snippets. Titles render in search results at roughly
 * 50-60 characters, and descriptions are cut off after roughly 160 (155 on many desktop results), so every
 * indexable page is held to these ranges.
 */
export const TITLE_MIN = 50;
export const TITLE_MAX = 60;
export const DESCRIPTION_MIN = 150;
export const DESCRIPTION_MAX = 155;

