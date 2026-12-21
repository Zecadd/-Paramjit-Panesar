import { Container } from '@/components/ui/Section';
import { NOT_MEDICAL_ADVICE } from '@/data/content';

/** The one "not medical advice, call 911" note. The root layout puts it at the end of every page. */
export function EmergencyNote() {
  return (
    <aside data-boilerplate aria-label="Medical emergency note" className="border-t border-warm-200 bg-white py-6">
      <Container>
        <p className="max-w-3xl text-sm text-navy-700">{NOT_MEDICAL_ADVICE}</p>
      </Container>
    </aside>
  );
}
