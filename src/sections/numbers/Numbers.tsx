import { motion } from 'framer-motion';
import { useGetClientsQuery, useGetStatsQuery } from '@/api/landingApi';
import { Container } from '@/components/ui/Container';
import { Counter } from '@/components/ui/Counter';
import { SectionHeading } from '@/components/ui/SectionHeading';
import { ease } from '@/lib/motion';

/** الأرقام الكبيرة + أسامي العملاء (من غير شريط بيجري) */
export function Numbers() {
  const { data: stats = [] } = useGetStatsQuery();
  const { data: clients = [] } = useGetClientsQuery();

  return (
    <section id="numbers" className="relative py-24 md:py-32">
      <Container>
        <SectionHeading eyebrow="بالأرقام" title="شغل بيتعد… وبيتشاف." highlight="وبيتشاف." />

        <div className="mt-14 grid grid-cols-2 gap-x-6 gap-y-12 lg:grid-cols-4">
          {stats.map((stat, index) => (
            <div key={stat.id}>
              <motion.span
                className="block h-px w-full origin-right bg-gradient-to-l from-brand-pink via-paper/20 to-transparent"
                initial={{ scaleX: 0 }}
                whileInView={{ scaleX: 1 }}
                viewport={{ once: true, margin: '-60px' }}
                transition={{ duration: 1.2, delay: index * 0.12, ease }}
              />
              <Counter
                value={stat.value}
                prefix={stat.prefix}
                suffix={stat.suffix}
                className="mt-6 block text-right text-5xl font-extralight tabular-nums sm:text-6xl lg:text-7xl"
              />
              <p className="mt-3 text-sm text-paper/50">{stat.label}</p>
            </div>
          ))}
        </div>

        <div className="mt-20 flex flex-col gap-6 border-t border-paper/10 pt-8 md:flex-row md:items-center">
          <p className="shrink-0 text-xs text-paper/40">وثقوا فينا</p>
          <ul className="flex flex-wrap gap-x-8 gap-y-3">
            {clients.map((client, index) => (
              <motion.li
                key={client.id}
                className="text-[15px] font-light text-paper/55 transition-colors duration-300 hover:text-paper"
                initial={{ opacity: 0, y: 12 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.6, delay: index * 0.04, ease }}
              >
                {client.name}
              </motion.li>
            ))}
          </ul>
        </div>
      </Container>
    </section>
  );
}
