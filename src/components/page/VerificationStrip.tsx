import { VERIFY_LINKS } from '@/data/practice';
import { PHYSICIAN_PROFILE_LIST } from '@/data/site';

const LINKS = [
  { ...VERIFY_LINKS.certification, checks: 'Board certification' },
  { ...VERIFY_LINKS.medicalBoard, checks: 'State license and public record' },
  ...PHYSICIAN_PROFILE_LIST.filter((p) => p.label === 'Doximity').map((p) => ({ label: p.label, href: p.url, checks: 'Training and office' })),
];

/** Public registries where anyone can check the physician. The NPI is not published (owner instruction, practice.ts). */
export function VerificationStrip() {
  return (
    <ul aria-label="Check the physician in public records" className="grid gap-3 sm:grid-cols-3">
      {LINKS.map((link) => (
        <li key={link.href} className="rounded-lg border border-teal-200 bg-white p-3">
          <p className="text-sm text-navy-700">{link.checks}</p>
          <a href={link.href} target="_blank" rel="noopener noreferrer" className="inline-flex min-h-[44px] items-center font-semibold text-teal-800 hover:underline">
            {link.label}
            <span className="sr-only"> (opens in a new tab)</span>
          </a>
        </li>
      ))}
    </ul>
  );
}
