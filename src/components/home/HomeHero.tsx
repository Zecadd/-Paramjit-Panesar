import Image from 'next/image';
import { CheckCircle2, MapPin, Phone, Stethoscope } from 'lucide-react';
import { ButtonLink } from '@/components/ui/Button';
import { BookOnlineButton } from '@/components/ui/BookOnlineButton';
import { InsurancePills } from '@/components/ui/InsurancePills';
import { ACCEPTING_NEW_PATIENTS, APPOINTMENT_AVAILABILITY, CREDENTIALS, PROVIDER } from '@/data/practice';
import { SEARCH_SNIPPETS } from '@/data/search-snippets';
import { DIRECTIONS_URL, OFFICE, PHONES } from '@/data/site';
import { telHref } from '@/lib/utils';

/**
 * Home hero. The H1 is the target phrase for the home page, and the 40 to 60 word direct answer sits right
 * under it (marked for voice assistants). The primary action calls the office, and the secondary action gets
 * directions. No photo is shown, because none has been supplied.
 */
export function HomeHero() {
  return (
    <section data-placement="hero" aria-labelledby="hero-heading" className="relative overflow-hidden bg-gradient-to-br from-navy-900 via-navy-800 to-teal-800 text-white">
      <div className="mx-auto grid max-w-6xl items-center gap-10 px-4 py-14 sm:px-6 md:py-20 lg:grid-cols-2 lg:gap-16 lg:px-8">
        <div>
          <p className="eyebrow text-teal-200">Apollo Physicians</p>
          <h1 id="hero-heading" className="mt-3 text-4xl font-bold leading-tight tracking-tight md:text-5xl">
            Family Physician in Sacramento, CA
          </h1>
          <p data-speakable="direct-answer" className="mt-5 max-w-xl text-lg leading-relaxed text-navy-100">
            {SEARCH_SNIPPETS.home.opening}
          </p>

          <div className="mt-8 flex flex-wrap gap-3">
            <ButtonLink href={telHref(PHONES.main.tel)} variant="primary" className="!bg-teal-400 !text-navy-900 hover:!bg-teal-300">
              <Phone className="h-5 w-5" aria-hidden="true" />
              Call {PHONES.main.display}
            </ButtonLink>
            <BookOnlineButton className="border-white bg-transparent text-white hover:bg-white/10" />
            <ButtonLink href={DIRECTIONS_URL} variant="outline" external className="border-white bg-transparent text-white hover:bg-white/10">
              <MapPin className="h-5 w-5" aria-hidden="true" />
              Get directions
            </ButtonLink>
          </div>

          <InsurancePills href="#insurance" tone="dark" className="mt-8" />

          <ul className="mt-6 grid gap-2 text-sm text-navy-100 sm:grid-cols-2">
            <li className="flex items-start gap-2">
              <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-teal-300" aria-hidden="true" />
              <span>{APPOINTMENT_AVAILABILITY}</span>
            </li>
            {ACCEPTING_NEW_PATIENTS ? (
              <li className="flex items-start gap-2">
                <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-teal-300" aria-hidden="true" />
                <span>New patients welcome</span>
              </li>
            ) : null}
          </ul>
        </div>

        <div className="space-y-6">
        {/* Generic clinical interior photo, decorative, so the alt text is empty. */}
        <div className="relative aspect-[16/9] overflow-hidden rounded-2xl shadow-2xl ring-1 ring-white/10">
          <Image src="/images/clinic-interior.jpg" alt="" fill priority sizes="(min-width: 1024px) 560px, 100vw" className="object-cover" />
        </div>
        <aside aria-label="Provider" className="rounded-2xl bg-white/5 p-8 shadow-2xl ring-1 ring-white/10">
          <div className="flex items-center gap-3">
            <Stethoscope className="h-6 w-6 text-teal-300" aria-hidden="true" />
            <p className="text-lg font-semibold">{PROVIDER.name}</p>
          </div>
          <p className="mt-2 text-navy-100">Board certified by the {CREDENTIALS.boardBody}</p>
          <dl className="mt-6 space-y-4 text-navy-100">
            <div>
              <dt className="text-sm font-semibold uppercase tracking-wide text-teal-300">Specialty</dt>
              <dd className="mt-1">Family medicine</dd>
            </div>
            <div>
              <dt className="text-sm font-semibold uppercase tracking-wide text-teal-300">Office</dt>
              <dd className="mt-1">{OFFICE.line}</dd>
            </div>
            <div>
              <dt className="text-sm font-semibold uppercase tracking-wide text-teal-300">Phone</dt>
              <dd className="mt-1">{PHONES.main.display}</dd>
            </div>
          </dl>
        </aside>
        </div>
      </div>
    </section>
  );
}
