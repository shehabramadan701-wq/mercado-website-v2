import { motion, useInView } from 'framer-motion';
import { ArrowLeft, Heart, Megaphone, Play, Printer } from 'lucide-react';
import { useEffect, useRef, type ReactNode } from 'react';
import { useAppSelector } from '@/app/hooks';
import { Button } from '@/components/ui/Button';
import { Container } from '@/components/ui/Container';
import { site } from '@/config/site';
import { ease, fadeUp, lineUp, stagger } from '@/lib/motion';
import { scrollToSection } from '@/lib/scroll';
import { cn } from '@/lib/utils';

const videoSrc = `${import.meta.env.BASE_URL}video/mercado-reel.mp4`;
const posterSrc = `${import.meta.env.BASE_URL}video/mercado-reel-poster.jpg`;

/**
 * Hero النسخة التانية: العنوان على اليمين، والشوريل جوه كارت كبير على الشمال
 * وحواليه "شارات" بتدخل مرة واحدة (من غير حركة مستمرة).
 */
export function Hero() {
  const introDone = useAppSelector((state) => state.ui.introDone);
  const videoRef = useRef<HTMLVideoElement>(null);
  const sectionRef = useRef<HTMLElement>(null);
  const inView = useInView(sectionRef, { margin: '-20%' });
  const state = introDone ? 'show' : 'hidden';

  // الفيديو بيشتغل بعد الـ Preloader، وبيقف لما تنزل بعيد عنه
  useEffect(() => {
    const video = videoRef.current;
    if (!video) return;
    if (introDone && inView) video.play().catch(() => {});
    else video.pause();
  }, [introDone, inView]);

  return (
    <section ref={sectionRef} id="top" className="relative overflow-hidden pb-16 pt-28 md:pb-24 md:pt-36">
      <div aria-hidden className="halftone absolute inset-0 text-paper/[0.06] [mask-image:linear-gradient(to_bottom,black,transparent_80%)]" />
      <div aria-hidden className="absolute -left-40 top-20 h-[30rem] w-[30rem] rounded-full bg-brand-teal/10 blur-[120px]" />
      <div aria-hidden className="absolute -right-40 -top-20 h-[30rem] w-[30rem] rounded-full bg-brand-pink/10 blur-[120px]" />

      <Container className="relative grid grid-cols-1 items-center gap-12 lg:grid-cols-[1fr_1.05fr] lg:gap-16">
        <motion.div initial="hidden" animate={state} variants={stagger(0.1, 0.1)}>
          <motion.span
            variants={fadeUp}
            className="inline-flex items-center gap-2 rounded-full border border-ink-600 bg-ink-800 px-4 py-2 text-sm font-medium text-paper/80 shadow-sm"
          >
            <span className="h-2 w-2 rounded-full bg-brand-teal" />
            {site.hero.badge}
          </motion.span>

          <h1 className="mt-7 text-[2.4rem] font-bold leading-[1.25] sm:text-6xl lg:text-[4.2rem]">
            <span className="-mt-[0.2em] block overflow-hidden pb-[0.1em] pt-[0.2em]">
              <motion.span className="block" variants={lineUp}>
                إعلانك يستاهل
              </motion.span>
            </span>
            <span className="-mt-[0.2em] block overflow-hidden pb-[0.25em] pt-[0.2em]">
              <motion.span className="relative inline-block" variants={lineUp}>
                <span className="text-brand-pink">يتشاف صح.</span>
                {/* خط تحت الكلمة بيترسم */}
                <svg viewBox="0 0 300 20" className="absolute -bottom-2 right-0 h-4 w-full text-brand-teal" aria-hidden>
                  <motion.path
                    d="M4 14 C 80 4, 200 4, 296 12"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth={6}
                    strokeLinecap="round"
                    pathLength={1}
                    strokeDasharray="1 1"
                    initial={{ strokeDashoffset: 1 }}
                    animate={introDone ? { strokeDashoffset: 0 } : undefined}
                    transition={{ duration: 0.9, delay: 0.9, ease }}
                  />
                </svg>
              </motion.span>
            </span>
          </h1>

          <motion.p variants={fadeUp} className="mt-6 max-w-lg text-lg leading-relaxed text-paper/65">
            {site.hero.description}
          </motion.p>

          <motion.div variants={fadeUp} className="mt-9 flex flex-wrap items-center gap-3">
            <Button size="lg" icon={<ArrowLeft size={18} />} onClick={() => scrollToSection('contact')}>
              {site.hero.primaryCta}
            </Button>
            <Button variant="outline" size="lg" onClick={() => scrollToSection('work')}>
              {site.hero.secondaryCta}
            </Button>
          </motion.div>

          <motion.dl variants={fadeUp} className="mt-12 grid max-w-md grid-cols-3 divide-x divide-x-reverse divide-ink-600">
            {[
              { value: '+12', label: 'سنة خبرة' },
              { value: '+850', label: 'عميل' },
              { value: '98%', label: 'رضا العملاء' },
            ].map((stat) => (
              <div key={stat.label} className="px-4 first:ps-0">
                <dt dir="ltr" className="text-end font-display text-2xl font-bold text-paper sm:text-3xl">
                  {stat.value}
                </dt>
                <dd className="mt-1 text-sm text-paper/55">{stat.label}</dd>
              </div>
            ))}
          </motion.dl>
        </motion.div>

        {/* الشوريل */}
        <motion.div
          className="relative mx-auto w-full max-w-2xl"
          initial={{ opacity: 0, y: 60, scale: 0.96 }}
          animate={introDone ? { opacity: 1, y: 0, scale: 1 } : undefined}
          transition={{ duration: 1.1, delay: 0.25, ease }}
        >
          <div className="overflow-hidden rounded-[2rem] border border-ink-600 bg-ink-800 p-2 shadow-2xl shadow-black/10">
            <video
              ref={videoRef}
              src={videoSrc}
              poster={posterSrc}
              muted
              loop
              playsInline
              preload="metadata"
              className="block aspect-video w-full rounded-[1.5rem]"
            />
          </div>

          <Chip className="-top-5 right-6" delay={1.2} tone="teal" icon={<Megaphone size={16} />}>
            حملات 360°
          </Chip>
          <Chip className="-bottom-5 left-6" delay={1.35} tone="pink" icon={<Heart size={16} className="fill-current" />}>
            <span dir="ltr">+12K</span> إعجاب
          </Chip>
          <Chip className="-left-3 top-1/3 hidden sm:flex" delay={1.5} tone="plain" icon={<Printer size={16} />}>
            طباعة في نفس اليوم
          </Chip>
          <button
            onClick={() => scrollToSection('work')}
            className="absolute bottom-6 right-6 hidden h-11 items-center gap-2 rounded-full bg-night/80 px-4 text-sm font-semibold text-white backdrop-blur transition-colors hover:bg-brand-pink sm:flex"
          >
            <Play size={14} className="fill-current" />
            شوريل 15 ثانية
          </button>
        </motion.div>
      </Container>
    </section>
  );
}

function Chip({
  children,
  icon,
  tone,
  delay,
  className,
}: {
  children: ReactNode;
  icon: ReactNode;
  tone: 'pink' | 'teal' | 'plain';
  delay: number;
  className?: string;
}) {
  const introDone = useAppSelector((state) => state.ui.introDone);
  const tones = {
    pink: 'bg-brand-pink text-white',
    teal: 'bg-brand-teal text-white',
    plain: 'border border-ink-600 bg-ink-800 text-paper',
  };
  return (
    <motion.div
      className={cn('absolute flex items-center gap-2 rounded-full px-4 py-2.5 text-sm font-semibold shadow-lg', tones[tone], className)}
      initial={{ opacity: 0, scale: 0.6 }}
      animate={introDone ? { opacity: 1, scale: 1 } : undefined}
      transition={{ type: 'spring', stiffness: 260, damping: 18, delay }}
    >
      {icon}
      {children}
    </motion.div>
  );
}
