import { useGetClientsQuery } from '@/api/landingApi';
import { Icon } from '@/components/ui/Icon';
import { Marquee } from '@/components/ui/Marquee';

/** شريط العملاء تحت الـ Hero */
export function Clients() {
  const { data: clients = [] } = useGetClientsQuery();

  return (
    <section aria-label="عملاؤنا" className="border-y border-ink-600 bg-ink-800 py-6">
      <Marquee speed={55} pauseOnHover className="[mask-image:linear-gradient(to_right,transparent,black_10%,black_90%,transparent)]">
        {clients.map((client) => (
          <span
            key={client.id}
            className="mx-8 flex items-center gap-2.5 whitespace-nowrap text-lg font-semibold text-paper/40 transition-colors duration-300 hover:text-brand-pink md:mx-10"
          >
            <Icon name={client.icon} className="h-5 w-5" />
            {client.name}
          </span>
        ))}
      </Marquee>
    </section>
  );
}
