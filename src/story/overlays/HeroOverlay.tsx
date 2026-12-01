import { motion, useTransform, type MotionValue } from 'framer-motion';
import { ArrowLeft } from 'lucide-react';
import { useAppSelector } from '@/app/hooks';
import { Button } from '@/components/ui/Button';
import { Container } from '@/components/ui/Container';
import { fadeUp, lineUp, stagger } from '@/lib/motion';
import { scrollToSection } from '@/lib/scroll';
import { storyContent } from '@/story/content';
import { Highlight } from '@/story/overlays/shared';
import { chapters, local } from '@/story/timeline';

const content = storyContent.hero;

/** كلام الـ Hero: بيظهر بعد الـ Preloader، وبيطلع لفوق ويختفي أول ما تنزل */
export function HeroOverlay({ progress }: { progress: MotionValue<number> }) {
  const introDone = useAppSelector((state) => state.ui.introDone);
  const exit = useTransform(progress, (value) => local(value, [chapters.hero[1] - 0.06, chapters.hero[1]]));
  const opacity = useTransform(exit, [0, 1], [1, 0]);
  const y = useTransform(exit, [0, 1], [0, -60]);
  const visibility = useTransform(opacity, (value) => (value < 0.01 ? 'hidden' : 'visible'));

  return (
    <motion.div className="pointer-events-none absolute inset-0" style={{ opacity, y, visibility }}>
      <Container className="flex h-full items-end pb-20 md:items-center md:pb-0">
        <motion.div
          className="max-w-[34rem]"
          initial="hidden"
          animate={introDone ? 'show' : 'hidden'}
          variants={stagger(0.12, 0.9)}
        >
          <motion.p variants={fadeUp} dir="ltr" className="text-end text-[10px] font-medium tracking-[0.18em] text-brand-teal sm:text-[11px] sm:tracking-[0.32em]">
            {content.eyebrow}
          </motion.p>

          <h1 className="mt-5 text-[2.35rem] font-extralight leading-[1.25] sm:text-5xl lg:text-[3.6rem]">
            {content.title.map((line) => (
              <span key={line} className="-mt-[0.15em] block overflow-hidden pb-[0.12em] pt-[0.15em]">
                <motion.span className="block" variants={lineUp}>
                  <Highlight text={line} className="font-normal" />
                </motion.span>
              </span>
            ))}
          </h1>

          <motion.p variants={fadeUp} className="mt-5 max-w-md text-[15px] font-light leading-relaxed text-paper/60 sm:text-base">
            {content.description}
          </motion.p>

          <motion.div variants={fadeUp} className="pointer-events-auto mt-8 flex flex-wrap items-center gap-3">
            <Button icon={<ArrowLeft size={17} />} onClick={() => scrollToSection('contact')}>
              {content.primaryCta}
            </Button>
            <Button variant="outline" onClick={() => scrollToSection('showreel')}>
              {content.secondaryCta}
            </Button>
          </motion.div>
        </motion.div>
      </Container>
    </motion.div>
  );
}
