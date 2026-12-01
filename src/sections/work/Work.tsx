import { motion, useScroll, useTransform } from 'framer-motion';
import { ArrowUpLeft } from 'lucide-react';
import { useLayoutEffect, useRef, useState } from 'react';
import { useGetProjectsQuery } from '@/api/landingApi';
import { useAppDispatch } from '@/app/hooks';
import { Container } from '@/components/ui/Container';
import { SectionHeading } from '@/components/ui/SectionHeading';
import { Skeleton } from '@/components/ui/Skeleton';
import { projectCategoryLabel } from '@/config/categories';
import { openProject } from '@/features/portfolio/portfolioSlice';
import { useMediaQuery } from '@/hooks/useMediaQuery';
import { ProjectCover } from '@/sections/work/ProjectCover';
import type { Project } from '@/types';

/**
 * الأعمال: على الكمبيوتر الشاشة بتثبت والمشاريع بتتحرك بالعرض وانت نازل.
 * على الموبايل بتتسحب بصباعك يمين وشمال.
 */
export function Work() {
  const isDesktop = useMediaQuery('(min-width: 1024px)');
  return isDesktop ? <HorizontalWork /> : <SwipeWork />;
}

function Heading() {
  return (
    <SectionHeading
      eyebrow="أعمالنا"
      title="شغل بنفتخر بيه."
      highlight="بنفتخر"
      description="دوس على أي مشروع علشان تشوف التفاصيل والنتايج."
    />
  );
}

function HorizontalWork() {
  const { data: projects = [], isLoading } = useGetProjectsQuery();
  const sectionRef = useRef<HTMLElement>(null);
  const trackRef = useRef<HTMLDivElement>(null);
  const [distance, setDistance] = useState(0);

  // المسافة اللي الشريط محتاج يتحركها = عرضه - عرض الشاشة
  useLayoutEffect(() => {
    const measure = () => {
      const track = trackRef.current;
      if (track) setDistance(Math.max(0, track.scrollWidth - window.innerWidth));
    };
    measure();
    window.addEventListener('resize', measure);
    return () => window.removeEventListener('resize', measure);
  }, [projects.length]);

  const { scrollYProgress } = useScroll({ target: sectionRef, offset: ['start start', 'end end'] });
  // RTL: المشاريع بتيجي من الشمال → الشريط بيتحرك يمين
  const x = useTransform(scrollYProgress, [0.05, 0.95], [0, distance]);
  const bar = useTransform(scrollYProgress, [0.05, 0.95], [0, 1]);

  return (
    <section ref={sectionRef} id="work" className="relative" style={{ height: `calc(100vh + ${distance}px)` }}>
      <div className="sticky top-0 flex h-screen flex-col justify-center overflow-hidden">
        <Container>
          <Heading />
        </Container>
        {isLoading ? (
          <Skeleton className="mx-8 mt-12 h-[26rem] bg-ink-700" />
        ) : (
          <motion.div
            ref={trackRef}
            className="mt-10 flex w-max gap-6"
            style={{ x, paddingInline: 'max(2rem, calc((100vw - 80rem) / 2 + 2rem))' }}
          >
            {projects.map((project, index) => (
              <ProjectCard key={project.id} project={project} index={index} className="w-[clamp(16rem,24vw,22rem)]" />
            ))}
          </motion.div>
        )}
        <Container className="mt-8">
          <div className="h-px w-full bg-paper/10">
            <motion.div className="h-full origin-right bg-brand-pink" style={{ scaleX: bar }} />
          </div>
        </Container>
      </div>
    </section>
  );
}

function SwipeWork() {
  const { data: projects = [], isLoading } = useGetProjectsQuery();
  return (
    <section id="work" className="relative py-24">
      <Container>
        <Heading />
      </Container>
      {isLoading ? (
        <Skeleton className="mx-5 mt-10 h-96 bg-ink-700" />
      ) : (
        <div className="no-scrollbar mt-10 flex snap-x snap-mandatory gap-4 overflow-x-auto px-5 pb-4 sm:px-8">
          {projects.map((project, index) => (
            <ProjectCard key={project.id} project={project} index={index} className="w-[72vw] max-w-[20rem] shrink-0 snap-start" />
          ))}
        </div>
      )}
    </section>
  );
}

function ProjectCard({ project, index, className }: { project: Project; index: number; className?: string }) {
  const dispatch = useAppDispatch();
  return (
    <button type="button" onClick={() => dispatch(openProject(project.id))} className={`group text-start ${className ?? ''}`}>
      <div className="relative overflow-hidden rounded-2xl ring-1 ring-white/5">
        <div className="transition-transform duration-700 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:scale-[1.04]">
          <ProjectCover project={project} />
        </div>
        <span className="absolute left-4 top-4 grid h-10 w-10 -translate-y-2 place-items-center rounded-full bg-white text-[#16161A] opacity-0 transition-all duration-500 group-hover:translate-y-0 group-hover:opacity-100">
          <ArrowUpLeft size={18} />
        </span>
      </div>
      <div className="mt-4 flex items-start justify-between gap-3">
        <div>
          <p className="text-xs text-brand-teal">{projectCategoryLabel(project.category)}</p>
          <h3 className="mt-1 text-lg font-light">{project.title}</h3>
        </div>
        <span dir="ltr" className="pt-0.5 text-xs tabular-nums text-paper/35">
          {String(index + 1).padStart(2, '0')} · {project.year}
        </span>
      </div>
    </button>
  );
}
