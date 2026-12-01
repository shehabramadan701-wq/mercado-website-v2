import { motion } from 'framer-motion';
import { ArrowUpLeft } from 'lucide-react';
import { useGetServicesQuery } from '@/api/landingApi';
import { useAppDispatch, useAppSelector } from '@/app/hooks';
import { Container } from '@/components/ui/Container';
import { Icon } from '@/components/ui/Icon';
import { LogoMark } from '@/components/ui/Logo';
import { SectionHeading } from '@/components/ui/SectionHeading';
import { Skeleton } from '@/components/ui/Skeleton';
import { Tabs } from '@/components/ui/Tabs';
import { serviceCategories } from '@/config/categories';
import { setServiceCategory } from '@/features/services/servicesSlice';
import { ease } from '@/lib/motion';
import { cn } from '@/lib/utils';
import type { BrandColor, Service } from '@/types';

/**
 * الخدمات كـ Bento: أول خدمة كارت كبير، والأخيرة عريضة، والباقي كروت صغيرة.
 * الفلتر مش بيخفي الكروت — بيطفّي اللي مش من نفس النوع.
 */
const iconColors: Record<BrandColor, string> = {
  pink: 'bg-brand-pink/10 text-brand-pink',
  teal: 'bg-brand-teal/10 text-brand-teal',
  gray: 'bg-ink-700 text-paper',
};

export function Services() {
  const dispatch = useAppDispatch();
  const category = useAppSelector((state) => state.services.category);
  const { data: services = [], isLoading } = useGetServicesQuery();

  return (
    <section id="services" className="relative py-24 md:py-32">
      <Container>
        <div className="flex flex-col gap-8 lg:flex-row lg:items-end lg:justify-between">
          <SectionHeading
            eyebrow="خدماتنا"
            title="كل اللي براندك محتاجه… في مكان واحد"
            highlight="مكان واحد"
            description="فريق إبداعي ومطبعة — فبتاخد الفكرة والتنفيذ من نفس الناس."
          />
          <Tabs
            options={serviceCategories}
            value={category}
            onChange={(value) => dispatch(setServiceCategory(value))}
            layoutId="services-tab"
          />
        </div>

        <div className="mt-14 grid auto-rows-[minmax(15rem,auto)] grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {isLoading
            ? Array.from({ length: 8 }).map((_, index) => <Skeleton key={index} className="h-60 bg-ink-700" />)
            : services.map((service, index) => {
                const dimmed = category !== 'all' && service.category !== category;
                const isFeature = index === 0;
                const isWide = index === services.length - 1;
                return (
                  <motion.article
                    key={service.id}
                    initial={{ opacity: 0, y: 40 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    viewport={{ once: true, margin: '-40px' }}
                    animate={{ scale: dimmed ? 0.97 : 1, filter: dimmed ? 'grayscale(1) opacity(0.35)' : 'grayscale(0) opacity(1)' }}
                    transition={{ duration: 0.6, delay: (index % 4) * 0.06, ease }}
                    className={cn(
                      'group relative flex flex-col overflow-hidden rounded-3xl border p-7 transition-shadow duration-500',
                      isFeature
                        ? 'border-transparent bg-brand-pink text-white sm:col-span-2 lg:row-span-2'
                        : 'border-ink-600 bg-ink-800 hover:shadow-xl hover:shadow-black/5',
                      isWide && 'sm:col-span-2',
                    )}
                  >
                    {isFeature ? <FeatureCard service={service} /> : <SmallCard service={service} index={index} />}
                  </motion.article>
                );
              })}
        </div>
      </Container>
    </section>
  );
}

function FeatureCard({ service }: { service: Service }) {
  return (
    <>
      <div aria-hidden className="halftone absolute inset-0 text-white/15 [mask-image:linear-gradient(to_top,black,transparent)]" />
      <LogoMark className="absolute -bottom-16 -left-16 w-72 opacity-25 transition-transform duration-700 group-hover:-rotate-12" />
      <span className="relative grid h-14 w-14 place-items-center rounded-2xl bg-white/20">
        <Icon name={service.icon} size={26} />
      </span>
      <h3 className="relative mt-auto pt-24 text-3xl font-bold leading-tight sm:text-4xl">{service.title}</h3>
      <p className="relative mt-4 max-w-md text-base leading-relaxed text-white/85">{service.description}</p>
      <div className="relative mt-6 flex flex-wrap gap-2">
        {service.tags.map((tag) => (
          <span key={tag} className="rounded-full bg-white/15 px-3 py-1 text-xs font-medium">
            {tag}
          </span>
        ))}
      </div>
    </>
  );
}

function SmallCard({ service, index }: { service: Service; index: number }) {
  return (
    <>
      <div className="flex items-start justify-between">
        <span className={cn('grid h-12 w-12 place-items-center rounded-2xl transition-transform duration-500 group-hover:-rotate-6', iconColors[service.color])}>
          <Icon name={service.icon} size={22} />
        </span>
        <span dir="ltr" className="font-display text-xs font-semibold text-paper/30">
          {String(index + 1).padStart(2, '0')}
        </span>
      </div>
      <h3 className="mt-6 text-lg font-bold">{service.title}</h3>
      <p className="mt-2 text-sm leading-relaxed text-paper/60">{service.description}</p>
      <ArrowUpLeft
        size={18}
        className="mt-auto translate-y-2 self-end pt-4 text-brand-pink opacity-0 transition-all duration-300 group-hover:translate-y-0 group-hover:opacity-100"
      />
    </>
  );
}
