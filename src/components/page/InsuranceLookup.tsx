'use client';

import Link from 'next/link';
import { useState } from 'react';

export interface PlanRow {
  id: string;
  type: string;
  names: readonly string[];
  /** What to do next with this kind of coverage. */
  next: string;
  link?: { label: string; href: string };
}

/**
 * Plan lookup for /insurance-accepted. The server renders every row (the initial filter is "all"), so crawlers that run
 * no JavaScript read the full list; the buttons only narrow it for visitors. The rows arrive as props, so no plan copy
 * is bundled into the client chunk.
 */
export function InsuranceLookup({ rows }: { rows: readonly PlanRow[] }) {
  const [filter, setFilter] = useState('all');
  const shown = filter === 'all' ? rows : rows.filter((row) => row.id === filter);

  return (
    <div>
      <div role="group" aria-label="Show one type of coverage" className="flex flex-wrap gap-2">
        {[{ id: 'all', type: 'All coverage types' }, ...rows].map((option) => (
          <button
            key={option.id}
            type="button"
            aria-pressed={filter === option.id}
            onClick={() => setFilter(option.id)}
            className="min-h-[44px] rounded-full border border-teal-700 px-4 text-sm font-semibold text-teal-900 hover:bg-teal-50 aria-pressed:bg-teal-700 aria-pressed:text-white"
          >
            {option.type}
          </button>
        ))}
      </div>
      <ul className="mt-6 grid gap-5 md:grid-cols-2" aria-live="polite">
        {shown.map((row) => (
          <li key={row.id} className="card">
            <h3 className="text-lg font-semibold text-navy-900">{row.type}</h3>
            <ul className="mt-3 flex flex-wrap gap-2">
              {row.names.map((name) => (
                <li key={name} className="rounded-full bg-teal-50 px-3 py-1 text-sm font-semibold text-teal-900 ring-1 ring-teal-200">
                  {name}
                </li>
              ))}
            </ul>
            <p className="mt-3 text-navy-800">{row.next}</p>
            {row.link ? (
              <Link href={row.link.href} className="mt-2 inline-flex min-h-[44px] items-center font-semibold text-teal-800 hover:underline">
                {row.link.label}
              </Link>
            ) : null}
          </li>
        ))}
      </ul>
    </div>
  );
}
