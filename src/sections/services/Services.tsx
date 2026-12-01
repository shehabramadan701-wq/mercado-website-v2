import { AnimatePresence, motion } from 'framer-motion';
import { ArrowLeft, Plus } from 'lucide-react';
import { useState } from 'react';
import { useGetServicesQuery } from '@/api/landingApi';
import { useAppDispatch, useAppSelector } from '@/app/hooks';
import { Container } from '@/components/ui/Container';
import { Icon } from '@/components/ui/Icon';
import { SectionHeading } from '@/components/ui/SectionHeading';
import { Skeleton } from '@/components/ui/Skeleton';
import { Tabs } from '@/components/ui/Tabs';
import { serviceCategories } from '@/config/categories';
import { setServiceCategory } from '@/features/services/servicesSlice';
import { ease } from '@/lib/motion';
import { scrollToSection } from '@/lib/scroll';
import { cn } from '@/lib/utils';
import type { Service } from '@/types';

/**
 * الخدمات = فهرس: كل خدمة سطر، ولما تدوس عليه بيفتح ويوريك التفاصيل.
 * الفلتر (إعلان / طباعة) متخزن في Redux.
 */
export function Services() {
  const dispatch = useAppDispatch();
  const category = useAppSelector((state) => state.services.category);
  const { data: services = [], isLoading } = useGetServicesQuery();
  const [openId, setOpenId] = useState<string | null>(null);
  const visible = services.filter((service) => category === 'all' || service.category === category);

  return (
    <section id="services" className="relative py-24 md:py-32">
      <Container>
        <div className="flex flex-col gap-8 lg:flex-row lg:items-end lg:justify-between">
          <SectionHeading
            eyebrow="خدماتنا"
            title="كل اللي براندك محتاجه… تحت سقف واحد."
            highlight="سقف واحد."
            description="دوس على أي خدمة علشان تشوف التفاصيل."
          />
          <Tabs options={serviceCategories} value={category} onChange={(value) => dispatch(setServiceCategory(value))} layoutId="services-tab" />
        </div>

        <ul className="mt-14 border-t border-paper/10">
          {isLoading
            ? Array.from({ length: 6 }).map((_, index) => <Skeleton key={index} className="my-3 h-16 bg-ink-700" />)
            : (
              <AnimatePresence initial={false}>
                {visible.map((service, index) => (
                  <ServiceRow
                    key={service.id}
                    service={service}
                    index={services.indexOf(service)}
                    order={index}
                    open={openId === service.id}
                    onToggle={() => setOpenId((current) => (current === service.id ? null : service.id))}
                  />
                ))}
              </AnimatePresence>
            )}
        </ul>
      </Container>
    </section>
  );
}

function ServiceRow({ service, index, order, open, onToggle }: { service: Service; index: number; order: number; open: boolean; onToggle: () => void }) {
  return (
    <motion.li
      layout
      className="group relative border-b border-paper/10"
      initial={{ opacity: 0, y: 30 }}
      whileInView={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, height: 0 }}
      viewport={{ once: true, margin: '-40px' }}
      transition={{ duration: 0.7, delay: order * 0.05, ease }}
    >
      {/* خط بينك بيتملي من اليمين مع الـ hover */}
      <span className="absolute inset-x-0 -bottom-px h-px origin-right scale-x-0 bg-brand-pink transition-transform duration-700 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:scale-x-100" />

      <button onClick={onToggle} aria-expanded={open} className="flex w-full items-center gap-4 py-6 text-start sm:gap-8 sm:py-7">
        <span dir="ltr" className="w-8 shrink-0 text-xs tabular-nums text-paper/35 transition-colors group-hover:text-brand-teal">
          {String(index + 1).padStart(2, '0')}
        </span>
        <span className="flex min-w-0 flex-1 items-center gap-4">
          <Icon name={service.icon} size={20} className={cn('shrink-0 transition-colors duration-300', open ? 'text-brand-pink' : 'text-paper/40 group-hover:text-brand-pink')} />
          <span className="text-lg font-light transition-transform duration-500 group-hover:-translate-x-2 sm:text-2xl">{service.title}</span>
        </span>
        <span className="hidden shrink-0 gap-2 lg:flex">
          {service.tags.map((tag) => (
            <span key={tag} className="rounded-full border border-paper/10 px-3 py-1 text-xs text-paper/50">
              {tag}
            </span>
          ))}
        </span>
        <motion.span
          animate={{ rotate: open ? 45 : 0 }}
          transition={{ duration: 0.4, ease }}
          className={cn('grid h-9 w-9 shrink-0 place-items-center rounded-full border transition-colors', open ? 'border-brand-pink text-brand-pink' : 'border-paper/15 text-paper/60')}
        >
          <Plus size={16} />
        </motion.span>
      </button>

      <AnimatePresence initial={false}>
        {open && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: 'auto', opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.5, ease }}
            className="overflow-hidden"
          >
            <div className="flex flex-col gap-5 pb-8 ps-12 sm:ps-16 md:flex-row md:items-end md:justify-between">
              <div>
                <p className="max-w-xl font-light leading-relaxed text-paper/65">{service.description}</p>
                <div className="mt-4 flex flex-wrap gap-2 lg:hidden">
                  {service.tags.map((tag) => (
                    <span key={tag} className="rounded-full border border-paper/10 px-3 py-1 text-xs text-paper/50">
                      {tag}
                    </span>
                  ))}
                </div>
              </div>
              <button onClick={() => scrollToSection('contact')} className="flex shrink-0 items-center gap-2 text-sm text-brand-pink transition-colors hover:text-paper">
                اطلب الخدمة دي
                <ArrowLeft size={16} />
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.li>
  );
}
