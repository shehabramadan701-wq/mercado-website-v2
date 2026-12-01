import { motion } from 'framer-motion';
import { RotateCw } from 'lucide-react';
import { useState } from 'react';
import { useGetServicesQuery } from '@/api/landingApi';
import { useAppDispatch, useAppSelector } from '@/app/hooks';
import { Tilt } from '@/components/motion/Tilt';
import { Container } from '@/components/ui/Container';
import { Icon } from '@/components/ui/Icon';
import { SectionHeading } from '@/components/ui/SectionHeading';
import { Skeleton } from '@/components/ui/Skeleton';
import { Tabs } from '@/components/ui/Tabs';
import { serviceCategories } from '@/config/categories';
import { setServiceCategory } from '@/features/services/servicesSlice';
import { ease } from '@/lib/motion';
import { cn } from '@/lib/utils';
import type { BrandColor, Service } from '@/types';

/**
 * الخدمات: كروت 3D بتتقلب.
 * على الكمبيوتر بتتقلب لما تقف عليها، وعلى الموبايل باللمس.
 * الفلتر بيطفّي الكروت اللي مش من نفس النوع.
 */
const backColors: Record<BrandColor, string> = {
  pink: 'bg-brand-pink text-white',
  teal: 'bg-brand-teal text-white',
  gray: 'bg-paper text-ink',
};

export function Services() {
  const dispatch = useAppDispatch();
  const category = useAppSelector((state) => state.services.category);
  const { data: services = [], isLoading } = useGetServicesQuery();

  return (
    <section id="services" className="relative py-24 md:py-32">
      <Tilt>
        <Container>
          <div className="flex flex-col gap-8 lg:flex-row lg:items-end lg:justify-between">
            <SectionHeading
              eyebrow="خدماتنا"
              title="كل اللي براندك محتاجه… في مكان واحد"
              highlight="مكان واحد"
              description="اقف على أي كارت (أو المسه) وهيتقلب ويوريك التفاصيل."
            />
            <Tabs
              options={serviceCategories}
              value={category}
              onChange={(value) => dispatch(setServiceCategory(value))}
              layoutId="services-tab"
            />
          </div>

          <div className="mt-14 grid gap-4 sm:grid-cols-2 lg:grid-cols-4" style={{ perspective: 1600 }}>
            {isLoading
              ? Array.from({ length: 8 }).map((_, index) => <Skeleton key={index} className="h-72 bg-ink-700" />)
              : services.map((service, index) => (
                  <FlipCard
                    key={service.id}
                    service={service}
                    index={index}
                    dimmed={category !== 'all' && service.category !== category}
                  />
                ))}
          </div>
        </Container>
      </Tilt>
    </section>
  );
}

function FlipCard({ service, index, dimmed }: { service: Service; index: number; dimmed: boolean }) {
  const [flipped, setFlipped] = useState(false);

  return (
    <motion.div
      className="group h-72 [perspective:1200px]"
      // دخول: الكارت بيتشقلب لقدام ويستقر
      initial={{ opacity: 0, rotateX: -90, y: 40 }}
      whileInView={{ opacity: 1, rotateX: 0, y: 0 }}
      viewport={{ once: true, margin: '-60px' }}
      animate={{ filter: dimmed ? 'grayscale(1) opacity(0.3)' : 'grayscale(0) opacity(1)' }}
      transition={{ duration: 0.9, delay: (index % 4) * 0.1, ease }}
      style={{ transformOrigin: 'top center' }}
    >
      <button
        type="button"
        onClick={() => setFlipped((value) => !value)}
        aria-pressed={flipped}
        aria-label={`${service.title} — اقلب الكارت`}
        className={cn(
          'relative h-full w-full text-start transition-transform duration-[900ms] ease-[cubic-bezier(0.2,0.8,0.2,1)] [transform-style:preserve-3d] lg:group-hover:[transform:rotateY(180deg)]',
          flipped && '[transform:rotateY(180deg)]',
        )}
      >
        {/* الوش */}
        <span className="absolute inset-0 flex flex-col rounded-3xl border border-ink-600 bg-ink-800 p-7 [backface-visibility:hidden]">
          <span className="flex items-start justify-between">
            <span className="grid h-14 w-14 place-items-center rounded-2xl bg-ink-700 text-brand-pink">
              <Icon name={service.icon} size={24} />
            </span>
            <span dir="ltr" className="text-xs font-medium text-paper/30">
              {String(index + 1).padStart(2, '0')}
            </span>
          </span>
          <span className="mt-auto block text-xl font-semibold leading-snug">{service.title}</span>
          <span className="mt-3 flex items-center gap-1.5 text-xs text-paper/40">
            <RotateCw size={12} />
            اقلب الكارت
          </span>
        </span>

        {/* الضهر */}
        <span
          className={cn(
            'absolute inset-0 flex flex-col overflow-hidden rounded-3xl p-7 [backface-visibility:hidden] [transform:rotateY(180deg)]',
            backColors[service.color],
          )}
        >
          <span aria-hidden className="halftone absolute inset-0 opacity-20 [mask-image:linear-gradient(to_top,black,transparent)]" />
          <Icon name={service.icon} size={22} className="relative" />
          <span className="relative mt-4 block text-lg font-semibold">{service.title}</span>
          <span className="relative mt-2 block text-sm leading-relaxed opacity-90">{service.description}</span>
          <span className="relative mt-auto flex flex-wrap gap-1.5">
            {service.tags.map((tag) => (
              <span key={tag} className="rounded-full bg-black/15 px-2.5 py-1 text-[11px] font-medium">
                {tag}
              </span>
            ))}
          </span>
        </span>
      </button>
    </motion.div>
  );
}
