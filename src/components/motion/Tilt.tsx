import { motion, useScroll, useTransform } from 'framer-motion';
import { useRef, type ReactNode } from 'react';

/**
 * السكشن بيدخل مايل في 3D ويتعدل وانت نازل — زي صفحة كتالوج بتتقلب.
 * الحركة مربوطة بالـ scroll بس (مفيش حركة لوحدها).
 * ⚠️ متحطوش حوالين حاجة sticky.
 */
export function Tilt({ children, className }: { children: ReactNode; className?: string }) {
  const ref = useRef<HTMLDivElement>(null);
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start end', 'start 0.4'] });
  const rotateX = useTransform(scrollYProgress, [0, 1], [24, 0]);
  const scale = useTransform(scrollYProgress, [0, 1], [0.9, 1]);
  const opacity = useTransform(scrollYProgress, [0, 0.6, 1], [0, 0.7, 1]);

  return (
    <motion.div
      ref={ref}
      className={className}
      style={{ rotateX, scale, opacity, transformPerspective: 1400, transformOrigin: 'center top' }}
    >
      {children}
    </motion.div>
  );
}
