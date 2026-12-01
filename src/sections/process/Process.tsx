import { motion, useMotionValueEvent, useScroll, useTransform, type MotionValue } from 'framer-motion';
import { Check } from 'lucide-react';
import { useRef, useState, type ReactNode } from 'react';
import { useGetProcessQuery } from '@/api/landingApi';
import { Container } from '@/components/ui/Container';
import { Icon } from '@/components/ui/Icon';
import { LogoMark, Wordmark } from '@/components/ui/Logo';
import { SectionHeading } from '@/components/ui/SectionHeading';
import { useMediaQuery } from '@/hooks/useMediaQuery';
import { cn } from '@/lib/utils';

/**
 * طريقة الشغل = مكنة طباعة.
 * وانت نازل، الورقة بتطلع من بين السلندرات، وكل خطوة بتطبع طبقة على البوستر:
 * اسكتش ← تخطيط ← ألوان ← بروفة ← طباعة ← جاهز للإطلاق.
 */
export function Process() {
  // على الكمبيوتر السكشن بيثبت، وعلى الموبايل بيتطبع وانت معدّي عليه
  const isDesktop = useMediaQuery('(min-width: 1024px)');
  return <ProcessInner key={String(isDesktop)} isDesktop={isDesktop} />;
}

function ProcessInner({ isDesktop }: { isDesktop: boolean }) {
  const { data: steps = [] } = useGetProcessQuery();
  const sectionRef = useRef<HTMLElement>(null);
  const { scrollYProgress } = useScroll({
    target: sectionRef,
    offset: isDesktop ? ['start start', 'end end'] : ['start 0.5', 'end 0.95'],
  });
  const [activeStep, setActiveStep] = useState(0);

  useMotionValueEvent(scrollYProgress, 'change', (value) => {
    setActiveStep(Math.min(5, Math.max(0, Math.floor(value * 6.2))));
  });

  return (
    <section ref={sectionRef} id="process" className="relative lg:h-[320vh]">
      <div className="py-24 lg:sticky lg:top-0 lg:flex lg:h-screen lg:items-center lg:py-0">
        <Container className="grid items-center gap-12 lg:grid-cols-[1fr_1fr]">
          <div>
            <SectionHeading
              eyebrow="طريقتنا في الشغل"
              title="من الفكرة للمطبعة في 6 خطوات"
              highlight="6 خطوات"
              description="انزل وشوف البوستر بيتطبع قدامك خطوة بخطوة."
            />
            <ol className="mt-10 space-y-2">
              {steps.map((step, index) => {
                const state = index < activeStep ? 'done' : index === activeStep ? 'active' : 'next';
                return (
                  <li
                    key={step.id}
                    className={cn(
                      'flex items-center gap-4 rounded-2xl border px-4 py-3 transition-all duration-500',
                      state === 'active' ? 'border-brand-pink/40 bg-brand-pink/10' : 'border-transparent',
                      state === 'next' && 'opacity-40',
                    )}
                  >
                    <span
                      className={cn(
                        'grid h-10 w-10 shrink-0 place-items-center rounded-full transition-colors duration-500',
                        state === 'done' && 'bg-brand-teal text-white',
                        state === 'active' && 'bg-brand-pink text-white',
                        state === 'next' && 'bg-ink-700 text-paper/60',
                      )}
                    >
                      {state === 'done' ? <Check size={18} /> : <Icon name={step.icon} size={18} />}
                    </span>
                    <div className="min-w-0">
                      <p className="font-semibold">
                        {step.title} <span className="ms-1 text-xs font-normal text-paper/40">{step.duration}</span>
                      </p>
                      <p className={cn('text-sm text-paper/55 transition-all duration-500', state === 'active' ? 'max-h-20' : 'max-h-0 overflow-hidden lg:max-h-0')}>
                        {step.description}
                      </p>
                    </div>
                  </li>
                );
              })}
            </ol>
          </div>

          <Press progress={scrollYProgress} />
        </Container>
      </div>
    </section>
  );
}

/** المكنة: السلندرات + الورقة اللي بتتطبع */
function Press({ progress }: { progress: MotionValue<number> }) {
  const paperY = useTransform(progress, [0, 0.85], ['-82%', '0%']);
  const rollerSpin = useTransform(progress, [0, 1], [0, 1440]);
  const paperTilt = useTransform(progress, [0.86, 1], [0, -4]);

  return (
    <div className="relative mx-auto w-full max-w-[380px]">
      {/* جسم المكنة */}
      <div className="relative z-20 rounded-[2rem] border border-ink-600 bg-ink-800 px-6 pb-5 pt-6 shadow-2xl shadow-black/40">
        <div className="flex items-center justify-between text-[10px] font-medium tracking-[0.3em] text-paper/40" dir="ltr">
          <span>MERCADO PRESS</span>
          <span className="flex gap-1.5">
            <span className="h-2 w-2 rounded-full bg-brand-pink" />
            <span className="h-2 w-2 rounded-full bg-brand-teal" />
            <span className="h-2 w-2 rounded-full bg-paper/40" />
          </span>
        </div>
        <div className="mt-4 flex justify-center gap-2">
          <Roller spin={rollerSpin} />
          <Roller spin={rollerSpin} reverse />
        </div>
      </div>

      {/* الورقة */}
      <div className="relative -mt-4 h-[420px] overflow-hidden px-8" style={{ perspective: 900 }}>
        <motion.div
          className="relative h-[400px] overflow-hidden rounded-b-xl bg-[#F6F6F8] text-[#1B1C21] shadow-[0_40px_80px_-30px_rgba(0,0,0,0.8)]"
          style={{ y: paperY, rotateZ: paperTilt }}
        >
          <Layer progress={progress} at={0.02}>
            {/* 1. اسكتش: خطوط رصاص */}
            <div className="absolute inset-6 rounded-lg border-2 border-dashed border-black/15" />
            <div className="absolute left-10 top-10 h-28 w-28 rounded-full border-2 border-dashed border-black/20" />
          </Layer>
          <Layer progress={progress} at={0.17}>
            {/* 2. تخطيط: صناديق الكلام */}
            <div className="absolute inset-x-8 bottom-24 space-y-2">
              <span className="block h-3 w-2/3 rounded bg-black/10" />
              <span className="block h-3 w-1/2 rounded bg-black/10" />
            </div>
          </Layer>
          <Layer progress={progress} at={0.33}>
            {/* 3. تصميم: الألوان */}
            <div className="absolute -left-10 -top-10 h-48 w-48 rounded-full bg-brand-pink" />
            <div className="absolute right-8 top-20 h-24 w-24 rounded-full bg-brand-teal mix-blend-multiply" />
          </Layer>
          <Layer progress={progress} at={0.5} until={0.66}>
            {/* 4. بروفة: ختم */}
            <div className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 -rotate-12 rounded-lg border-4 border-brand-pink px-4 py-1 text-2xl font-bold text-brand-pink">
              بروفة
            </div>
          </Layer>
          <Layer progress={progress} at={0.66}>
            {/* 5. طباعة: البوستر النهائي */}
            <div className="halftone absolute -left-10 -top-10 h-48 w-48 rounded-full text-white/25" />
            <div className="absolute inset-x-8 bottom-8">
              <p className="text-4xl font-bold leading-tight">
                براندك
                <br />
                <span className="text-brand-pink">يتشاف.</span>
              </p>
              <div className="mt-4 flex items-center gap-2 border-t border-black/10 pt-3" dir="ltr">
                <LogoMark className="w-7" />
                <Wordmark className="w-24 text-[#1B1C21]" />
              </div>
            </div>
          </Layer>
          <Layer progress={progress} at={0.84} pop>
            {/* 6. إطلاق */}
            <div className="absolute right-5 top-5 flex items-center gap-1.5 rounded-full bg-brand-teal px-3 py-1.5 text-xs font-semibold text-white shadow-lg">
              <Check size={14} />
              جاهز للإطلاق
            </div>
          </Layer>
        </motion.div>
      </div>
    </div>
  );
}

function Layer({
  progress,
  at,
  until,
  pop,
  children,
}: {
  progress: MotionValue<number>;
  at: number;
  until?: number;
  pop?: boolean;
  children: ReactNode;
}) {
  const opacity = useTransform(
    progress,
    until ? [at, at + 0.04, until, until + 0.04] : [at, at + 0.05],
    until ? [0, 1, 1, 0] : [0, 1],
  );
  const scale = useTransform(progress, [at, at + 0.05], pop ? [0.4, 1] : [1, 1]);
  return (
    <motion.div className="absolute inset-0" style={{ opacity, scale }}>
      {children}
    </motion.div>
  );
}

function Roller({ spin, reverse }: { spin: MotionValue<number>; reverse?: boolean }) {
  const rotate = useTransform(spin, (value) => (reverse ? -value : value));
  return (
    <motion.div
      className="relative h-16 w-16 rounded-full bg-gradient-to-b from-paper/30 to-paper/5 ring-1 ring-paper/20"
      style={{ rotate }}
    >
      <span className="absolute inset-x-0 top-1/2 h-0.5 -translate-y-1/2 bg-paper/30" />
      <span className="absolute inset-y-0 left-1/2 w-0.5 -translate-x-1/2 bg-paper/30" />
      <span className="absolute inset-[38%] rounded-full bg-brand-pink" />
    </motion.div>
  );
}
