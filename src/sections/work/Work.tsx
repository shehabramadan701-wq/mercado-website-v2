import { motion } from 'framer-motion';
import { ArrowLeft, ArrowRight, ArrowUpLeft } from 'lucide-react';
import { useRef } from 'react';
import { useGetProjectsQuery } from '@/api/landingApi';
import { useAppDispatch, useAppSelector } from '@/app/hooks';
import { Container } from '@/components/ui/Container';
import { SectionHeading } from '@/components/ui/SectionHeading';
import { Skeleton } from '@/components/ui/Skeleton';
import { Tabs } from '@/components/ui/Tabs';
import { projectCategories } from '@/config/categories';
import { openProject, setProjectCategory } from '@/features/portfolio/portfolioSlice';
import { ease } from '@/lib/motion';
import { ProjectCover } from '@/sections/work/ProjectCover';

/**
 * الأعمال كشريط بيتسحب بالعرض (بالصباع أو بالأسهم) بدل الشبكة.
 * scroll عادي بتاع المتصفح + snap — بيشتغل كويس على الموبايل.
 */
export function Work() {
  const dispatch = useAppDispatch();
  const category = useAppSelector((state) => state.portfolio.category);
  const { data: projects = [], isLoading } = useGetProjectsQuery();
  const trackRef = useRef<HTMLDivElement>(null);

  const visible = category === 'all' ? projects : projects.filter((p) => p.category === category);

  // الصفحة عربي: "التالي" معناها نروح ناحية الشمال
  const slide = (direction: 1 | -1) => {
    const track = trackRef.current;
    if (!track) return;
    const card = track.querySelector('article');
    const step = (card?.getBoundingClientRect().width ?? 320) + 20;
    track.scrollBy({ left: -direction * step, behavior: 'smooth' });
  };

  return (
    <section id="work" className="relative overflow-hidden bg-ink-800 py-24 md:py-32">
      <Container>
        <div className="flex flex-col gap-8 lg:flex-row lg:items-end lg:justify-between">
          <SectionHeading
            eyebrow="أعمالنا"
            title="شغل بنفتخر بيه"
            highlight="بنفتخر"
            description="اسحب يمين وشمال، ودوس على أي مشروع وشوف التفاصيل."
          />
          <div className="flex flex-col items-start gap-4 lg:items-end">
            <Tabs
              options={projectCategories}
              value={category}
              onChange={(value) => {
                dispatch(setProjectCategory(value));
                trackRef.current?.scrollTo({ left: 0, behavior: 'smooth' });
              }}
              layoutId="work-tab"
            />
            <div className="flex gap-2">
              <SlideButton label="السابق" onClick={() => slide(-1)}>
                <ArrowRight size={18} />
              </SlideButton>
              <SlideButton label="التالي" onClick={() => slide(1)}>
                <ArrowLeft size={18} />
              </SlideButton>
            </div>
          </div>
        </div>
      </Container>

      <div
        ref={trackRef}
        className="no-scrollbar mt-12 flex snap-x snap-mandatory gap-5 overflow-x-auto scroll-smooth px-5 pb-4 sm:px-8 xl:px-[calc((100vw-80rem)/2+2rem)]"
      >
        {isLoading
          ? Array.from({ length: 4 }).map((_, index) => (
              <Skeleton key={index} className="aspect-[4/5] w-[80%] shrink-0 bg-ink-700 sm:w-[340px]" />
            ))
          : visible.map((project, index) => (
              <motion.article
                key={project.id}
                initial={{ opacity: 0, x: -40 }}
                whileInView={{ opacity: 1, x: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.7, delay: Math.min(index, 4) * 0.08, ease }}
                className="group w-[80%] shrink-0 snap-start sm:w-[340px]"
              >
                <button onClick={() => dispatch(openProject(project.id))} className="block w-full text-start">
                  <motion.div layoutId={`cover-${project.id}`} className="overflow-hidden" style={{ borderRadius: 24 }}>
                    <ProjectCover project={project} />
                  </motion.div>
                  <div className="mt-4 flex items-start justify-between gap-3 px-1">
                    <div>
                      <h3 className="text-lg font-bold">{project.title}</h3>
                      <p className="mt-1 text-sm text-paper/55">{project.summary}</p>
                    </div>
                    <span className="grid h-10 w-10 shrink-0 place-items-center rounded-full border border-ink-600 transition-all duration-500 group-hover:rotate-45 group-hover:border-brand-pink group-hover:bg-brand-pink group-hover:text-white">
                      <ArrowUpLeft size={16} />
                    </span>
                  </div>
                </button>
              </motion.article>
            ))}
      </div>
    </section>
  );
}

function SlideButton({ children, label, onClick }: { children: React.ReactNode; label: string; onClick: () => void }) {
  return (
    <button
      onClick={onClick}
      aria-label={label}
      className="grid h-12 w-12 place-items-center rounded-full border border-ink-600 bg-ink transition-colors hover:border-brand-pink hover:bg-brand-pink hover:text-white"
    >
      {children}
    </button>
  );
}
