import { motion, useScroll, useTransform, type MotionValue } from 'framer-motion';
import { ArrowLeft } from 'lucide-react';
import { useRef } from 'react';
import { useAppSelector } from '@/app/hooks';
import { FlipWord } from '@/components/motion/FlipWord';
import { Button } from '@/components/ui/Button';
import { Container } from '@/components/ui/Container';
import { site } from '@/config/site';
import { fadeUp, lineUp, stagger } from '@/lib/motion';
import { scrollToSection } from '@/lib/scroll';
import { FLIPS, PrintStage } from '@/sections/hero/PrintStage';

/**
 * الـ Hero: على الكمبيوتر السكشن بيثبت، ووانت نازل المطبوعات بتتقلب واحدة واحدة
 * وتوري على ضهرها خدمة من خدماتنا.
 */
export function Hero() {
  const introDone = useAppSelector((state) => state.ui.introDone);
  const sectionRef = useRef<HTMLElement>(null);
  const { scrollYProgress } = useScroll({ target: sectionRef, offset: ['start start', 'end start'] });

  return (
    <section ref={sectionRef} id="top" className="relative lg:h-[280vh]">
      <div className="relative overflow-hidden pb-16 pt-28 lg:sticky lg:top-0 lg:flex lg:h-screen lg:items-center lg:pb-0 lg:pt-16">
        <div aria-hidden className="halftone absolute inset-0 text-paper/[0.05] [mask-image:radial-gradient(ellipse_70%_60%_at_30%_50%,black,transparent)]" />
        <div aria-hidden className="absolute left-[10%] top-1/4 h-[34rem] w-[34rem] rounded-full bg-brand-pink/[0.13] blur-[130px]" />
        <div aria-hidden className="absolute bottom-0 right-[5%] h-[26rem] w-[26rem] rounded-full bg-brand-teal/10 blur-[130px]" />

        <Container className="relative grid grid-cols-1 items-center gap-6 lg:grid-cols-[1fr_1.1fr] lg:gap-10">
          <motion.div initial="hidden" animate={introDone ? 'show' : 'hidden'} variants={stagger(0.12, 0.1)}>
            <motion.p variants={fadeUp} dir="ltr" className="text-end text-xs font-medium tracking-[0.35em] text-brand-teal">
              MERCADO — ADVERTISING · MARKETING · PRINT
            </motion.p>

            <h1 className="mt-6 text-[2.6rem] font-light leading-[1.3] sm:text-6xl lg:text-[4.5rem]">
              <span className="-mt-[0.2em] block overflow-hidden pb-[0.1em] pt-[0.2em]">
                <motion.span className="block" variants={lineUp}>
                  فكرتك هتبقى
                </motion.span>
              </span>
              <motion.span className="mt-3 block" variants={fadeUp}>
                <FlipWord words={['حملة', 'هوية', 'إعلان', 'براند']} active={introDone} className="font-semibold text-brand-pink" />
              </motion.span>
            </h1>

            <motion.p variants={fadeUp} className="mt-7 max-w-md text-lg font-light leading-relaxed text-paper/60">
              {site.hero.description}
            </motion.p>

            <motion.div variants={fadeUp} className="mt-9 flex flex-wrap items-center gap-3">
              <Button size="lg" icon={<ArrowLeft size={18} />} onClick={() => scrollToSection('contact')}>
                {site.hero.primaryCta}
              </Button>
              <Button variant="outline" size="lg" onClick={() => scrollToSection('showreel')}>
                شوف الشوريل
              </Button>
            </motion.div>

            <motion.div variants={fadeUp} className="mt-12 hidden items-center gap-4 lg:flex">
              <span className="text-sm text-paper/45">انزل… والمطبوعات هتتقلب</span>
              <FlipProgress progress={scrollYProgress} />
            </motion.div>
          </motion.div>

          <PrintStage progress={scrollYProgress} active={introDone} />
        </Container>
      </div>
    </section>
  );
}

/** 4 شرط صغيرة بتتملي مع كل قلبة */
function FlipProgress({ progress }: { progress: MotionValue<number> }) {
  return (
    <div className="flex gap-1.5">
      {FLIPS.map((range) => (
        <Bar key={range[0]} progress={progress} range={range} />
      ))}
    </div>
  );
}

function Bar({ progress, range }: { progress: MotionValue<number>; range: [number, number] }) {
  const scaleX = useTransform(progress, range, [0, 1]);
  return (
    <span className="h-1 w-8 overflow-hidden rounded-full bg-paper/10">
      <motion.span className="block h-full origin-right rounded-full bg-brand-pink" style={{ scaleX }} />
    </span>
  );
}
