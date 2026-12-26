import { createElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { expect, it } from 'vitest';
import { JsonLd } from '@/components/ui/JsonLd';

it('escapes "<" so no value can close the JSON-LD script early, and the data still parses', () => {
  const html = renderToStaticMarkup(createElement(JsonLd, { data: { text: '</script><b>x</b>' } }));
  expect(html.match(/<\/script>/g)).toHaveLength(1);
  const body = html.replace(/^<script[^>]*>|<\/script>$/g, '');
  expect(JSON.parse(body)).toEqual({ text: '</script><b>x</b>' });
});
