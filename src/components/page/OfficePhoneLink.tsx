import { PHONES } from '@/data/site';
import { telHref } from '@/lib/utils';

export function OfficePhoneLink() {
  return (
    <a href={telHref(PHONES.main.tel)} className="whitespace-nowrap font-semibold text-teal-800 underline">
      {PHONES.main.display}
    </a>
  );
}
