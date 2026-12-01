import { useMotionValueEvent, useTransform, type MotionValue } from 'framer-motion';
import { Fragment, useRef } from 'react';
import { parseHighlight } from '@/story/content';
import { local, window01, type Range } from '@/story/timeline';
import { cn } from '@/lib/utils';

/** شفافية الكلام: بيظهر جوه المدى ويختفي بعده */
export function useWindow(progress: MotionValue<number>, range: Range, fade = 0.025) {
  return useTransform(progress, (value) => window01(value, range, fade));
}

/** 0 → 1 جوه المدى */
export function useLocal(progress: MotionValue<number>, range: Range) {
  return useTransform(progress, (value) => local(value, range));
}

/** بيلوّن الكلام اللي بين *نجمتين* */
export function Highlight({ text, className }: { text: string; className?: string }) {
  return (
    <>
      {parseHighlight(text).map((part, index) => (
        <Fragment key={index}>{part.highlight ? <span className={cn('text-brand-pink', className)}>{part.text.replace(/ /g, '\u00A0')}</span> : part.text}</Fragment>
      ))}
    </>
  );
}

/** رقم بيتغيّر مع الـ scroll من غير ما يعمل re-render */
export function MotionNumber({ value, pad = 0, className }: { value: MotionValue<number>; pad?: number; className?: string }) {
  const ref = useRef<HTMLSpanElement>(null);
  const format = (number: number) => String(Math.round(number)).padStart(pad, '0');
  useMotionValueEvent(value, 'change', (number) => {
    if (ref.current) ref.current.textContent = format(number);
  });
  return (
    <span ref={ref} className={className} dir="ltr">
      {format(value.get())}
    </span>
  );
}
