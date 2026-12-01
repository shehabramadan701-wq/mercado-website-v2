import { animate, motion, useMotionValue, useMotionValueEvent, useSpring } from 'framer-motion';
import { ArrowLeft, ArrowRight } from 'lucide-react';
import { useRef, useState, type PointerEvent } from 'react';
import { useGetProjectsQuery } from '@/api/landingApi';
import { useAppDispatch } from '@/app/hooks';
import { Container } from '@/components/ui/Container';
import { SectionHeading } from '@/components/ui/SectionHeading';
import { Skeleton } from '@/components/ui/Skeleton';
import { projectCategoryLabel } from '@/config/categories';
import { openProject } from '@/features/portfolio/portfolioSlice';
import { useMediaQuery } from '@/hooks/useMediaQuery';
import { ProjectCover } from '@/sections/work/ProjectCover';

/**
 * الأعمال على عجلة 3D: اسحبها يمين وشمال أو استخدم الأسهم.
 * العجلة بتقف دايماً على مشروع، ولمسة على أي مشروع بتفتحه.
 */
export function Work() {
  const dispatch = useAppDispatch();
  const { data: projects = [], isLoading } = useGetProjectsQuery();
  const isWide = useMediaQuery('(min-width: 640px)');

  const count = Math.max(projects.length, 1);
  const step = 360 / count;
  const cardWidth = isWide ? 260 : 190;
  const radius = Math.round(cardWidth / 2 / Math.tan(Math.PI / count)) + 40;

  const rotation = useMotionValue(0);
  const smooth = useSpring(rotation, { stiffness: 70, damping: 18 });
  const [active, setActive] = useState(0);
  const drag = useRef({ startX: 0, startRotation: 0, moved: 0, dragging: false });

  // المشروع اللي قدام
  useMotionValueEvent(rotation, 'change', (value) => {
    const index = ((-Math.round(value / step) % count) + count) % count;
    setActive(index);
  });

  const snap = (value: number) => animate(rotation, Math.round(value / step) * step, { duration: 0.6 });
  const turn = (direction: 1 | -1) => snap(rotation.get() + direction * step);

  const onPointerDown = (event: PointerEvent) => {
    drag.current = { startX: event.clientX, startRotation: rotation.get(), moved: 0, dragging: true };
  };
  const onPointerMove = (event: PointerEvent) => {
    if (!drag.current.dragging) return;
    const dx = event.clientX - drag.current.startX;
    drag.current.moved = Math.abs(dx);
    rotation.set(drag.current.startRotation + dx * 0.35);
  };
  const onPointerUp = () => {
    if (!drag.current.dragging) return;
    drag.current.dragging = false;
    snap(rotation.get());
  };

  const current = projects[active];

  return (
    <section id="work" className="relative overflow-hidden py-24 md:py-32">
      <div aria-hidden className="absolute left-1/2 top-1/2 h-[34rem] w-[50rem] -translate-x-1/2 -translate-y-1/2 rounded-full bg-brand-pink/[0.08] blur-[140px]" />

      <Container className="relative">
        <SectionHeading
          align="center"
          eyebrow="أعمالنا"
          title="شغل بنفتخر بيه"
          highlight="بنفتخر"
          description="اسحب العجلة يمين وشمال، ودوس على أي مشروع وشوف التفاصيل."
        />
      </Container>

      {isLoading ? (
        <Skeleton className="mx-auto mt-16 h-80 w-64 bg-ink-700" />
      ) : (
        <div
          className="relative mx-auto mt-10 h-[360px] cursor-grab touch-pan-y select-none active:cursor-grabbing sm:h-[460px]"
          style={{ perspective: 1600 }}
          onPointerDown={onPointerDown}
          onPointerMove={onPointerMove}
          onPointerUp={onPointerUp}
          onPointerLeave={onPointerUp}
        >
          <motion.div
            className="absolute left-1/2 top-1/2"
            style={{ transformStyle: 'preserve-3d', z: -radius, rotateY: smooth }}
          >
            {projects.map((project, index) => (
              <div
                key={project.id}
                className="absolute"
                style={{
                  width: cardWidth,
                  left: -cardWidth / 2,
                  top: (-cardWidth * 1.25) / 2,
                  transform: `rotateY(${index * step}deg) translateZ(${radius}px)`,
                  backfaceVisibility: 'hidden',
                }}
              >
                <button
                  type="button"
                  onClick={() => drag.current.moved < 6 && dispatch(openProject(project.id))}
                  className="group block w-full overflow-hidden rounded-3xl ring-1 ring-white/10 transition-shadow hover:shadow-[0_30px_80px_-20px_rgba(226,38,143,0.5)]"
                  aria-label={project.title}
                >
                  <ProjectCover project={project} />
                </button>
              </div>
            ))}
          </motion.div>
        </div>
      )}

      <Container className="relative mt-6 flex flex-col items-center gap-5">
        {current && (
          <motion.div
            key={current.id}
            className="text-center"
            initial={{ opacity: 0, rotateX: -90 }}
            animate={{ opacity: 1, rotateX: 0 }}
            transition={{ duration: 0.5 }}
            style={{ transformPerspective: 600 }}
          >
            <p className="text-xs font-medium tracking-wide text-brand-teal">{projectCategoryLabel(current.category)}</p>
            <h3 className="mt-1 text-2xl font-semibold">{current.title}</h3>
            <p className="mt-1 text-sm text-paper/55">{current.summary}</p>
          </motion.div>
        )}
        <div className="flex gap-2">
          <RingButton label="السابق" onClick={() => turn(1)}>
            <ArrowRight size={18} />
          </RingButton>
          <RingButton label="التالي" onClick={() => turn(-1)}>
            <ArrowLeft size={18} />
          </RingButton>
        </div>
      </Container>
    </section>
  );
}

function RingButton({ children, label, onClick }: { children: React.ReactNode; label: string; onClick: () => void }) {
  return (
    <button
      onClick={onClick}
      aria-label={label}
      className="grid h-12 w-12 place-items-center rounded-full border border-ink-600 bg-ink-800 transition-colors hover:border-brand-pink hover:bg-brand-pink hover:text-white"
    >
      {children}
    </button>
  );
}
