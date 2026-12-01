import { AnimatePresence, animate, motion } from 'framer-motion';
import { useEffect, useRef, useState } from 'react';
import { useAppDispatch, useAppSelector } from '@/app/hooks';
import { Wordmark } from '@/components/ui/Logo';
import { site } from '@/config/site';
import { finishIntro } from '@/features/ui/uiSlice';
import { easeInOut } from '@/lib/motion';

/**
 * شاشة البداية: عدّاد 000 → 100 والاسم بيترسم.
 * بتستنى المشهد الـ 3D يجهز (أقصى حاجة 7 ثواني) وبعدين بتتشال لفوق زي ستارة.
 */
export function Preloader() {
  const dispatch = useAppDispatch();
  const introDone = useAppSelector((state) => state.ui.introDone);
  const sceneReady = useAppSelector((state) => state.ui.sceneReady);
  const [count, setCount] = useState(0);
  const [warmedUp, setWarmedUp] = useState(false);
  const [timedOut, setTimedOut] = useState(false);
  const finishing = useRef(false);

  // 0 → 90 بسرعة ثابتة
  useEffect(() => {
    const controls = animate(0, 90, {
      duration: 1.8,
      ease: 'easeOut',
      onUpdate: (value) => setCount(Math.round(value)),
      onComplete: () => setWarmedUp(true),
    });
    const timer = setTimeout(() => setTimedOut(true), 7000);
    return () => {
      controls.stop();
      clearTimeout(timer);
    };
  }, []);

  // 90 → 100 لما المشهد يجهز
  useEffect(() => {
    if (!warmedUp || (!sceneReady && !timedOut) || finishing.current) return;
    finishing.current = true;
    const controls = animate(90, 100, {
      duration: 0.5,
      onUpdate: (value) => setCount(Math.round(value)),
      onComplete: () => setTimeout(() => dispatch(finishIntro()), 200),
    });
    return () => controls.stop();
  }, [warmedUp, sceneReady, timedOut, dispatch]);

  return (
    <AnimatePresence>
      {!introDone && (
        <motion.div
          key="preloader"
          className="fixed inset-0 z-[100] flex flex-col items-center justify-center bg-[#0A0A0D] text-paper"
          initial={{ clipPath: 'inset(0% 0% 0% 0%)' }}
          exit={{ clipPath: 'inset(0% 0% 100% 0%)' }}
          transition={{ duration: 1, ease: easeInOut }}
        >
          <Wordmark draw delay={0.2} className="w-48 text-paper sm:w-64" />
          <motion.p
            dir="ltr"
            className="mt-5 text-[10px] font-medium tracking-[0.35em] text-paper/40 sm:text-[11px]"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.9, duration: 0.8 }}
          >
            {site.latinTagline}
          </motion.p>

          <div className="absolute inset-x-0 bottom-0 flex items-end justify-between px-5 pb-6 sm:px-10 sm:pb-10">
            <span className="text-xs text-paper/40 sm:text-sm">{site.tagline}</span>
            <span dir="ltr" className="text-5xl font-extralight tabular-nums sm:text-7xl">
              {String(count).padStart(3, '0')}
            </span>
          </div>
          <div className="absolute inset-x-0 bottom-0 h-px bg-paper/10">
            <div className="h-full origin-right bg-gradient-to-l from-brand-pink to-brand-teal" style={{ transform: `scaleX(${count / 100})` }} />
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
