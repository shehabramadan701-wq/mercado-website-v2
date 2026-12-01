import { motion, useMotionValueEvent, useTransform, type MotionValue } from 'framer-motion';
import { ArrowLeft, Check } from 'lucide-react';
import { useState } from 'react';
import { useGetProcessQuery } from '@/api/landingApi';
import { Button } from '@/components/ui/Button';
import { Container } from '@/components/ui/Container';
import { Icon } from '@/components/ui/Icon';
import { cn } from '@/lib/utils';
import { scrollToSection } from '@/lib/scroll';
import { parseHighlight, storyContent } from '@/story/content';
import { Highlight, MotionNumber, useLocal, useWindow } from '@/story/overlays/shared';
import { buildRanges, chapters, local, scanRange } from '@/story/timeline';

/** عنوان صغير + عنوان كبير (مشترك بين الفصول) */
function ChapterTitle({ eyebrow, title, className }: { eyebrow: string; title: string; className?: string }) {
  return (
    <div className={className}>
      <p className="flex items-center gap-2 text-xs font-medium text-brand-teal sm:text-[13px]">
        <span className="h-px w-6 bg-brand-teal" />
        {eyebrow}
      </p>
      <h2 className="mt-3 text-[1.7rem] font-extralight leading-snug sm:text-4xl lg:text-[2.6rem]">
        <Highlight text={title} className="font-light" />
      </h2>
    </div>
  );
}

/** الكلام بيتحرك لفوق شوية وهو بيظهر */
function useLift(opacity: MotionValue<number>) {
  return useTransform(opacity, [0, 1], [24, 0]);
}

/* ---------------- تشريح البراند ---------------- */

export function AnatomyOverlay({ progress }: { progress: MotionValue<number> }) {
  const opacity = useWindow(progress, [chapters.anatomy[0] + 0.04, chapters.anatomy[1] - 0.005]);
  const y = useLift(opacity);
  const content = storyContent.anatomy;
  return (
    <motion.div className="pointer-events-none absolute inset-0" style={{ opacity }}>
      <Container className="flex h-full items-end pb-14 md:pb-24">
        <motion.div className="max-w-sm" style={{ y }}>
          <ChapterTitle eyebrow={content.eyebrow} title={content.title} />
          <p className="mt-3 hidden text-sm leading-relaxed text-paper/55 md:block">{content.description}</p>
        </motion.div>
      </Container>
    </motion.div>
  );
}

/* ---------------- الكلام اللي بيظهر كلمة كلمة ---------------- */

const manifestoWords = parseHighlight(storyContent.manifesto).flatMap((part) =>
  part.text
    .split(' ')
    .filter(Boolean)
    .map((word) => ({ word, highlight: part.highlight })),
);
const MANIFESTO: [number, number] = [chapters.dive[0] + 0.015, chapters.dive[1] - 0.045];

export function ManifestoOverlay({ progress }: { progress: MotionValue<number> }) {
  const opacity = useWindow(progress, [chapters.dive[0], chapters.dive[1] - 0.005], 0.02);
  return (
    <motion.div className="pointer-events-none absolute inset-0 flex items-center justify-center" style={{ opacity }}>
      <div className="absolute inset-0 bg-[radial-gradient(ellipse_55%_45%_at_50%_50%,rgba(10,10,13,0.75),transparent)]" />
      <Container className="relative">
        <p className="mx-auto max-w-3xl text-center text-[1.6rem] font-extralight leading-[1.6] sm:text-4xl sm:leading-[1.55] lg:text-[2.75rem]">
          {manifestoWords.map((item, index) => (
            <Word key={index} progress={progress} index={index} {...item} />
          ))}
        </p>
      </Container>
    </motion.div>
  );
}

function Word({ progress, index, word, highlight }: { progress: MotionValue<number>; index: number; word: string; highlight: boolean }) {
  const step = (MANIFESTO[1] - MANIFESTO[0]) / manifestoWords.length;
  const start = MANIFESTO[0] + index * step;
  const opacity = useTransform(progress, [start, start + step * 2.5], [0.12, 1]);
  const blur = useTransform(progress, [start, start + step * 2.5], ['blur(6px)', 'blur(0px)']);
  return (
    <>
      <motion.span style={{ opacity, filter: blur }} className={cn('inline-block', highlight && 'font-light text-brand-pink')}>
        {word}
      </motion.span>{' '}
    </>
  );
}

/* ---------------- المخطط: القطع بتتبني ---------------- */

const buildKeys = Object.keys(buildRanges) as (keyof typeof buildRanges)[];

export function BuildOverlay({ progress }: { progress: MotionValue<number> }) {
  const opacity = useWindow(progress, [chapters.build[0] + 0.01, chapters.build[1]]);
  const y = useLift(opacity);
  const content = storyContent.build;
  const [active, setActive] = useState(0);

  useMotionValueEvent(progress, 'change', (value) => {
    let index = 0;
    buildKeys.forEach((key, i) => {
      if (value >= buildRanges[key][0]) index = i;
    });
    setActive(index);
  });

  return (
    <motion.div className="pointer-events-none absolute inset-0" style={{ opacity }}>
      <Container className="flex h-full items-end pb-10 md:items-center md:pb-0">
        <motion.div className="w-full max-w-sm" style={{ y }}>
          <ChapterTitle eyebrow={content.eyebrow} title={content.title} />
          <ol className="mt-6 hidden space-y-1 md:block">
            {content.items.map((item, index) => (
              <li
                key={item.id}
                className={cn(
                  'flex gap-4 border-t border-paper/10 py-3 transition-all duration-500',
                  index === active ? 'opacity-100' : index < active ? 'opacity-50' : 'opacity-25',
                )}
              >
                <span dir="ltr" className={cn('pt-0.5 text-xs font-medium tabular-nums transition-colors', index === active ? 'text-brand-teal' : 'text-paper/50')}>
                  {String(index + 1).padStart(2, '0')}
                </span>
                <div>
                  <p className="font-normal">{item.title}</p>
                  <p className="mt-0.5 text-[13px] text-paper/50">{item.text}</p>
                </div>
              </li>
            ))}
          </ol>
          {/* موبايل: سطر واحد للقطعة اللي بتتبني دلوقتي */}
          <p className="mt-4 flex items-center gap-3 text-sm md:hidden">
            <span dir="ltr" className="text-xs text-brand-teal">
              {String(active + 1).padStart(2, '0')} / 04
            </span>
            <span className="text-paper/80">{content.items[active].title}</span>
          </p>
        </motion.div>
      </Container>
    </motion.div>
  );
}

/* ---------------- الطباعة: خط الطباعة + خطوات الشغل ---------------- */

export function PrintOverlay({ progress }: { progress: MotionValue<number> }) {
  const opacity = useWindow(progress, [chapters.print[0] + 0.005, chapters.print[1]]);
  const y = useLift(opacity);
  const scan = useLocal(progress, scanRange);
  const percent = useTransform(scan, (value) => value * 100);
  const { data: steps = [] } = useGetProcessQuery();
  const [active, setActive] = useState(0);
  const content = storyContent.print;

  useMotionValueEvent(progress, 'change', (value) => {
    setActive(Math.min(steps.length - 1, Math.floor(local(value, [chapters.print[0], chapters.print[1] - 0.01]) * steps.length)));
  });

  return (
    <motion.div className="pointer-events-none absolute inset-0" style={{ opacity }}>
      <Container className="flex h-full items-end pb-10 md:items-center md:pb-0">
        <motion.div className="w-full max-w-sm" style={{ y }}>
          <ChapterTitle eyebrow={content.eyebrow} title={content.title} />

          <div className="mt-6 flex items-end justify-between gap-4 border-b border-paper/10 pb-3">
            <span className="text-xs text-paper/50">{content.counterLabel}</span>
            <span className="text-4xl font-extralight tabular-nums sm:text-5xl" dir="ltr">
              <MotionNumber value={percent} pad={3} />
              <span className="text-brand-pink">%</span>
            </span>
          </div>
          <div className="h-px w-full bg-paper/10">
            <motion.div className="h-px w-full origin-right bg-gradient-to-l from-brand-teal to-brand-pink" style={{ scaleX: scan }} />
          </div>

          <ol className="mt-5 hidden grid-cols-2 gap-x-6 gap-y-3 md:grid">
            {steps.map((step, index) => (
              <li key={step.id} className={cn('flex items-center gap-2.5 text-sm transition-all duration-500', index > active && 'opacity-30')}>
                <span
                  className={cn(
                    'grid h-7 w-7 shrink-0 place-items-center rounded-full border transition-colors duration-500',
                    index < active && 'border-brand-teal bg-brand-teal text-white',
                    index === active && 'border-brand-pink text-brand-pink',
                    index > active && 'border-paper/20 text-paper/50',
                  )}
                >
                  {index < active ? <Check size={13} /> : <Icon name={step.icon} size={13} />}
                </span>
                {step.title}
              </li>
            ))}
          </ol>
        </motion.div>
      </Container>
    </motion.div>
  );
}

/* ---------------- اللقطة الأخيرة ---------------- */

export function LaunchOverlay({ progress }: { progress: MotionValue<number> }) {
  const opacity = useTransform(progress, [chapters.launch[0] + 0.02, chapters.launch[0] + 0.055], [0, 1]);
  const y = useLift(opacity);
  const visibility = useTransform(opacity, (value) => (value < 0.01 ? 'hidden' : 'visible'));
  const content = storyContent.launch;
  return (
    <motion.div className="pointer-events-none absolute inset-0" style={{ opacity, visibility }}>
      <Container className="flex h-full items-end pb-12 md:items-center md:pb-0">
        <motion.div className="max-w-sm" style={{ y }}>
          <h2 className="text-[1.9rem] font-extralight leading-snug sm:text-4xl lg:text-[2.75rem]">
            <Highlight text={content.title} className="font-light" />
          </h2>
          <p className="mt-3 text-sm text-paper/55 sm:text-base">{content.description}</p>
          <div className="pointer-events-auto mt-6 flex">
            <Button icon={<ArrowLeft size={17} />} onClick={() => scrollToSection('contact')}>
              {content.cta}
            </Button>
          </div>
        </motion.div>
      </Container>
    </motion.div>
  );
}
