import { Info } from 'lucide-react';
import { TRANSITION_NOTICE } from '@/data/transition';

/** Site-wide notice above the header explaining the clinic transition. Static text, no dismiss button. */
export function TransitionNotice() {
  return (
    <aside aria-label="Clinic notice" className="border-b border-amber-200 bg-amber-50 text-navy-900">
      <p className="mx-auto flex max-w-6xl items-start gap-2 px-4 py-2.5 text-sm leading-snug sm:px-6">
        <Info aria-hidden="true" className="mt-0.5 h-4 w-4 shrink-0 text-amber-700" />
        <span>{TRANSITION_NOTICE}</span>
      </p>
    </aside>
  );
}
