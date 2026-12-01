import { motion, useMotionValueEvent, useTransform, type MotionValue } from 'framer-motion';
import { useState } from 'react';
import { Container } from '@/components/ui/Container';
import { cn } from '@/lib/utils';
import { storyContent } from '@/story/content';
import { chapters } from '@/story/timeline';

/** بداية كل فصل في الشريط (الطباعة والإطلاق فصل واحد) */
const starts = [chapters.hero[0], chapters.anatomy[0], chapters.dive[0], chapters.build[0], chapters.print[0]];

/** شريط الفصول تحت زي التايم لاين بتاع فيلم — بيمشي مع الـ scroll بس */
export function ChapterRail({ progress }: { progress: MotionValue<number> }) {
  const [active, setActive] = useState(0);
  const scaleX = useTransform(progress, [0, 1], [0, 1]);
  // بيختفي في الآخر علشان زرار الإطلاق ياخد مكانه
  const opacity = useTransform(progress, [chapters.launch[0], chapters.launch[0] + 0.02], [1, 0]);

  useMotionValueEvent(progress, 'change', (value) => {
    let index = 0;
    starts.forEach((start, i) => {
      if (value >= start) index = i;
    });
    setActive(index);
  });

  return (
    <motion.div className="pointer-events-none absolute inset-x-0 bottom-0" style={{ opacity }}>
      <Container className="hidden items-center justify-between pb-6 md:flex">
        <ol className="flex gap-6 text-xs">
          {storyContent.rail.map((label, index) => (
            <li key={label} className={cn('flex items-center gap-2 transition-colors duration-500', index === active ? 'text-paper' : 'text-paper/35')}>
              <span dir="ltr" className={cn('tabular-nums', index === active && 'text-brand-teal')}>
                {String(index + 1).padStart(2, '0')}
              </span>
              {label}
            </li>
          ))}
        </ol>
        <span className={cn('text-xs text-paper/40 transition-opacity duration-500', active > 0 && 'opacity-0')}>
          {storyContent.hero.scrollHint}
        </span>
      </Container>
      <div className="h-px w-full bg-paper/10">
        <motion.div className="h-full origin-right bg-gradient-to-l from-brand-pink to-brand-teal" style={{ scaleX }} />
      </div>
    </motion.div>
  );
}
