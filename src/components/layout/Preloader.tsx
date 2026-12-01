import { AnimatePresence, animate, motion } from 'framer-motion';
import { useEffect, useState } from 'react';
import { useAppDispatch, useAppSelector } from '@/app/hooks';
import { Wordmark } from '@/components/ui/Logo';
import { site } from '@/config/site';
import { finishIntro } from '@/features/ui/uiSlice';
import { ease, easeInOut } from '@/lib/motion';

/**
 * شاشة البداية:
 * 1. دايرة اللوجو بتقع من فوق وهي بتلف زي العملة (3 لفات) وتستقر
 * 2. حرف M بيترسم والنقطة بتنط في مكانها
 * 3. MERCADO بتترسم حرف حرف
 * 4. الشاشة كلها بتتقلب لفوق زي صفحة وتكشف الموقع
 */
export function Preloader() {
  const dispatch = useAppDispatch();
  const introDone = useAppSelector((state) => state.ui.introDone);
  const [progress, setProgress] = useState(0);

  useEffect(() => {
    const controls = animate(0, 100, {
      duration: 3.2,
      ease: easeInOut,
      onUpdate: (value) => setProgress(Math.round(value)),
      onComplete: () => {
        setTimeout(() => dispatch(finishIntro()), 250);
      },
    });
    return () => controls.stop();
  }, [dispatch]);

  return (
    <AnimatePresence>
      {!introDone && (
        <motion.div
          key="preloader"
          className="fixed inset-0 z-[100] flex flex-col items-center justify-center overflow-hidden bg-ink text-paper"
          style={{ transformPerspective: 1600, transformOrigin: 'top center' }}
          exit={{ rotateX: -100, opacity: 0.4 }}
          transition={{ duration: 1.1, ease: easeInOut }}
        >
          <div className="halftone absolute inset-0 text-paper/[0.05] [mask-image:radial-gradient(ellipse_at_center,black_20%,transparent_70%)]" />
          <div className="absolute left-1/2 top-1/2 h-[30rem] w-[30rem] -translate-x-1/2 -translate-y-1/2 rounded-full bg-brand-pink/15 blur-[120px]" />

          <div className="relative flex flex-col items-center" style={{ perspective: 900 }}>
            {/* العملة */}
            <motion.div
              className="relative h-32 w-32 sm:h-36 sm:w-36"
              initial={{ y: -260, rotateY: 0, opacity: 0 }}
              animate={{ y: 0, rotateY: 1080, opacity: 1 }}
              transition={{ duration: 1.7, ease: [0.16, 1, 0.3, 1] }}
            >
              <svg viewBox="0 0 100 100" className="h-full w-full drop-shadow-[0_25px_40px_rgba(226,38,143,0.45)]" aria-hidden>
                <circle cx={50} cy={50} r={50} className="fill-brand-pink" />
                <defs>
                  <clipPath id="coin-clip">
                    <circle cx={50} cy={50} r={50} />
                  </clipPath>
                </defs>
                {/* لمعة بتعدي على العملة مرة واحدة */}
                <g clipPath="url(#coin-clip)">
                  <motion.rect
                    y={-20}
                    width={22}
                    height={140}
                    fill="white"
                    opacity={0.28}
                    style={{ rotate: 25, originX: '50%', originY: '50%' }}
                    initial={{ x: -70 }}
                    animate={{ x: 160 }}
                    transition={{ duration: 0.9, delay: 1.6, ease: 'easeInOut' }}
                  />
                </g>
                <motion.path
                  d="M30 70 V44 Q30 32 41 32 Q47 32 50 39 Q53 32 59 32 Q70 32 70 44 V70"
                  fill="none"
                  stroke="#fff"
                  strokeWidth={8.5}
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  pathLength={1}
                  strokeDasharray="1 1"
                  initial={{ strokeDashoffset: 1, opacity: 0 }}
                  animate={{ strokeDashoffset: 0, opacity: 1 }}
                  transition={{ duration: 0.8, delay: 1.5, ease }}
                />
                <motion.circle
                  cx={50}
                  cy={61}
                  r={5.5}
                  fill="#fff"
                  initial={{ y: -60, opacity: 0 }}
                  animate={{ y: 0, opacity: 1 }}
                  transition={{ type: 'spring', stiffness: 320, damping: 10, delay: 2.1 }}
                />
              </svg>
            </motion.div>

            <Wordmark draw delay={2.2} className="mt-9 w-56 text-paper sm:w-72" />
            <motion.p
              dir="ltr"
              className="mt-4 text-[10px] font-medium tracking-[0.3em] text-brand-teal sm:text-xs"
              initial={{ opacity: 0, letterSpacing: '0.7em' }}
              animate={{ opacity: 1, letterSpacing: '0.3em' }}
              transition={{ duration: 1, delay: 2.6, ease }}
            >
              {site.latinTagline}
            </motion.p>
          </div>

          <div className="absolute inset-x-0 bottom-0 flex items-end justify-between p-6 sm:p-10">
            <span className="text-sm text-paper/45">{site.tagline}</span>
            <span dir="ltr" className="font-display text-5xl font-light tabular-nums text-paper sm:text-7xl">
              {progress}
              <span className="text-brand-pink">%</span>
            </span>
          </div>
          <div className="absolute inset-x-0 bottom-0 h-px bg-paper/10">
            <div
              className="h-full origin-right bg-gradient-to-l from-brand-pink to-brand-teal"
              style={{ transform: `scaleX(${progress / 100})` }}
            />
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
