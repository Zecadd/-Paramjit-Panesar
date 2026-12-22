import type { ContentBlock } from '@/data/content';

/** A captioned table that scrolls sideways on small screens. The first cell of each row is its header. */
export function DataTable({ table }: { table: NonNullable<ContentBlock['table']> }) {
  return (
    <div className="overflow-x-auto" tabIndex={0} role="region" aria-label={`${table.caption}, scrollable`}>
      <table className="w-full min-w-[32rem] border-collapse text-left">
        <caption className="mb-2 text-left text-sm font-semibold text-navy-700">{table.caption}</caption>
        <thead>
          <tr>
            {table.head.map((cell) => (
              <th key={cell} scope="col" className="border-b-2 border-navy-700 px-3 py-2 text-sm font-bold text-navy-900">
                {cell}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {table.rows.map((row) => (
            <tr key={row.join('|')}>
              {row.map((cell, i) =>
                i === 0 ? (
                  <th key={cell} scope="row" className="border-b border-warm-300 px-3 py-2 font-semibold text-navy-900">
                    {cell}
                  </th>
                ) : (
                  <td key={cell} className="border-b border-warm-300 px-3 py-2">
                    {cell}
                  </td>
                ),
              )}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
