import { motion } from 'framer-motion';
import { useEffect, useState } from 'react';
import { cn } from '@/lib/utils';

/**
 * Split-flap: الكلمة بتتقلب زي لوحات المطارات القديمة.
 * بنقلب الكلمة كلها (مش حرف حرف) علشان الحروف العربي تفضل متشبكة.
 *
 * 4 طبقات: نص فوق ثابت (الجديدة) + نص تحت ثابت (القديمة)
 *          + لوح فوق بيقع (القديمة) + لوح تحت بينزل مكانه (الجديدة)
 */
interface FlipWordProps {
  words: string[];
  /** كل كام ملي ثانية تتقلب */
  interval?: number;
  /** لو false الكلمة بتقف (مثلاً لحد ما الـ Preloader يخلص) */
  active?: boolean;
  className?: string;
}

const FLAP = 0.32;

export function FlipWord({ words, interval = 2600, active = true, className }: FlipWordProps) {
  // flips = عدد مرات القلب (علشان نعرف نرسم الألواح من أول قلبة)
  const [{ index, flips }, setState] = useState({ index: 0, flips: 0 });
  const count = words.length;
  const current = words[index];
  const previous = words[(index - 1 + count) % count];
  const longest = words.reduce((a, b) => (b.length > a.length ? b : a), '');

  useEffect(() => {
    if (!active) return;
    const id = setInterval(
      () => setState((value) => ({ index: (value.index + 1) % count, flips: value.flips + 1 })),
      interval,
    );
    return () => clearInterval(id);
  }, [active, count, interval]);

  return (
    <span
      className={cn(
        'relative inline-grid rounded-2xl bg-ink-800 px-6 align-middle leading-[1.35] shadow-[0_30px_60px_-20px_rgba(0,0,0,0.6)] ring-1 ring-white/5',
        className,
      )}
      style={{ perspective: 700 }}
    >
      {/* بتحدد مقاس اللوح على أطول كلمة */}
      <span className="invisible col-start-1 row-start-1 py-1">{longest}</span>

      <Half text={current} part="top" />
      <Half text={flips > 0 ? previous : current} part="bottom" />

      {flips > 0 ? (
        <>
          <motion.span
            key={`top-${flips}`}
            className="absolute inset-x-0 top-0 h-1/2 overflow-hidden rounded-t-2xl bg-ink-800 [backface-visibility:hidden]"
            style={{ transformOrigin: 'bottom center' }}
            initial={{ rotateX: 0 }}
            animate={{ rotateX: -90 }}
            transition={{ duration: FLAP, ease: 'easeIn' }}
          >
            <Face text={previous} part="top" />
          </motion.span>
          <motion.span
            key={`bottom-${flips}`}
            className="absolute inset-x-0 top-1/2 h-1/2 overflow-hidden rounded-b-2xl bg-ink-800 [backface-visibility:hidden]"
            style={{ transformOrigin: 'top center' }}
            initial={{ rotateX: 90 }}
            animate={{ rotateX: 0 }}
            transition={{ duration: FLAP, delay: FLAP, ease: 'easeOut' }}
          >
            <Face text={current} part="bottom" />
          </motion.span>
        </>
      ) : null}

      {/* خط النص بتاع اللوح */}
      <span aria-hidden className="pointer-events-none absolute inset-x-0 top-1/2 h-px bg-black/50" />
      <span className="sr-only">{current}</span>
    </span>
  );
}

/** نص ثابت: نص الكلمة اللي فوق أو اللي تحت */
function Half({ text, part }: { text: string; part: 'top' | 'bottom' }) {
  return (
    <span
      aria-hidden
      className={cn(
        'absolute inset-x-0 h-1/2 overflow-hidden bg-ink-800',
        part === 'top' ? 'top-0 rounded-t-2xl' : 'top-1/2 rounded-b-2xl',
      )}
    >
      <Face text={text} part={part} />
    </span>
  );
}

/** الكلمة كاملة بارتفاع اللوح كله، متحركة لفوق أو لتحت علشان نشوف نصها بس */
function Face({ text, part }: { text: string; part: 'top' | 'bottom' }) {
  return (
    <span
      aria-hidden
      className="absolute inset-x-0 flex h-[200%] items-center justify-center py-1"
      style={{ top: part === 'top' ? 0 : '-100%' }}
    >
      {text}
    </span>
  );
}
