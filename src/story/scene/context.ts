import type { MotionValue } from 'framer-motion';
import { createContext, useContext } from 'react';

/**
 * الـ scroll بيوصل لكل حاجة في الـ 3D من هنا:
 * progress = مكانك في القصة (0 → 1)، intro = أنيميشن رسم اللوجو أول ما الموقع يفتح (0 → 1)
 */
export interface StoryValues {
  progress: MotionValue<number>;
  intro: MotionValue<number>;
  /** موبايل = كاميرا أبعد وتفاصيل أقل */
  compact: boolean;
}

export const StoryContext = createContext<StoryValues | null>(null);

export function useStoryValues() {
  const value = useContext(StoryContext);
  if (!value) throw new Error('useStoryValues لازم يكون جوه <StoryCanvas>');
  return value;
}
