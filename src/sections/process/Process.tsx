import { motion, useScroll, useSpring } from 'framer-motion';
import { useRef } from 'react';
import { useGetProcessQuery } from '@/api/landingApi';
import { Container } from '@/components/ui/Container';
import { Icon } from '@/components/ui/Icon';
import { SectionHeading } from '@/components/ui/SectionHeading';
import { ease } from '@/lib/motion';
import { cn } from '@/lib/utils';
import type { BrandColor } from '@/types';

const dot: Record<BrandColor, string> = {
  pink: 'bg-brand-pink text-white',
  teal: 'bg-brand-teal text-white',
  gray: 'bg-paper text-ink',
};

/** طريقة الشغل: خط رأسي بيتملي وانت نازل، وكل خطوة بتظهر لما توصل لها */
export function Process() {
  const { data: steps = [] } = useGetProcessQuery();
  const listRef = useRef<HTMLOListElement>(null);
  const { scrollYProgress } = useScroll({ target: listRef, offset: ['start 0.7', 'end 0.6'] });
  const fill = useSpring(scrollYProgress, { stiffness: 120, damping: 30 });

  return (
    <section id="process" className="relative py-24 md:py-32">
      <Container className="grid gap-12 lg:grid-cols-[1fr_1.3fr]">
        <div className="h-fit lg:sticky lg:top-32">
          <SectionHeading
            eyebrow="طريقتنا في الشغل"
            title="من الفكرة للتسليم في 6 خطوات"
            highlight="6 خطوات"
            description="كل خطوة واضحة، وبتشوف الشغل أول بأول قبل ما نطبع أو نطلق."
          />
        </div>

        <ol ref={listRef} className="relative space-y-6">
          {/* الخط */}
          <span aria-hidden className="absolute bottom-6 right-[1.6rem] top-6 w-0.5 bg-ink-600" />
          <motion.span
            aria-hidden
            className="absolute bottom-6 right-[1.6rem] top-6 w-0.5 origin-top bg-gradient-to-b from-brand-pink to-brand-teal"
            style={{ scaleY: fill }}
          />

          {steps.map((step, index) => (
            <motion.li
              key={step.id}
              className="relative flex gap-5"
              initial={{ opacity: 0, x: -30 }}
              whileInView={{ opacity: 1, x: 0 }}
              viewport={{ once: true, margin: '-80px' }}
              transition={{ duration: 0.7, ease }}
            >
              <span className={cn('relative z-10 grid h-[3.3rem] w-[3.3rem] shrink-0 place-items-center rounded-full ring-8 ring-ink', dot[step.color])}>
                <Icon name={step.icon} size={20} />
              </span>
              <div className="flex-1 rounded-3xl border border-ink-600 bg-ink-800 p-6">
                <div className="flex items-center justify-between gap-3">
                  <div>
                    <span className="block text-xs font-semibold text-paper/40">
                      الخطوة <span dir="ltr">{String(index + 1).padStart(2, '0')}</span>
                    </span>
                    <h3 className="mt-1 text-xl font-bold">{step.title}</h3>
                  </div>
                  <span className="rounded-full bg-ink-700 px-3 py-1 text-xs text-paper/60">{step.duration}</span>
                </div>
                <p className="mt-2 leading-relaxed text-paper/60">{step.description}</p>
              </div>
            </motion.li>
          ))}
        </ol>
      </Container>
    </section>
  );
}
