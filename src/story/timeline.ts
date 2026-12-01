/**
 * 🎬 جدول القصة — كل فصل = مدى من الـ scroll (من 0 لـ 1).
 * عايز تطوّل أو تقصّر فصل؟ غيّر الأرقام هنا بس، والـ 3D والكلام هيمشوا وراها.
 *
 * hero     → اللوجو بيترسم قدامك
 * anatomy  → تشريح البراند: اللوجو بيتفك لطبقات
 * dive     → الكاميرا بتعدي من جوه حرف M والكلام بيظهر كلمة كلمة
 * build    → المطبوعات بتتبني كـ "مخطط" (wireframe)
 * print    → خط الطباعة بيعدي ويحوّلها لحقيقية
 * launch   → اللقطة الأخيرة
 */
export type Range = readonly [number, number];

export const chapters = {
  hero: [0, 0.1],
  anatomy: [0.1, 0.34],
  dive: [0.34, 0.5],
  build: [0.5, 0.71],
  print: [0.71, 0.92],
  launch: [0.92, 1],
} as const satisfies Record<string, Range>;

/** طول القصة كلها (كام شاشة scroll) */
export const storyHeight = { desktop: 760, mobile: 680 }; // vh

/** مواعيد بناء كل قطعة جوه فصل build */
export const buildRanges = {
  box: [0.5, 0.6],
  cards: [0.54, 0.64],
  rollup: [0.58, 0.67],
  bag: [0.61, 0.7],
} as const satisfies Record<string, Range>;

/** خط الطباعة (scan) — من تحت لفوق */
export const scanRange: Range = [0.72, 0.9];

/* ---------------- أدوات حساب صغيرة ---------------- */

export const clamp01 = (value: number) => Math.min(1, Math.max(0, value));

/** بيحوّل p لرقم من 0 لـ 1 جوه المدى */
export const local = (p: number, [start, end]: Range) => clamp01((p - start) / (end - start));

/** حركة ناعمة في الأول والآخر */
export const smooth = (t: number) => t * t * (3 - 2 * t);
export const easeInOut = (t: number) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);
export const easeOut = (t: number) => 1 - Math.pow(1 - t, 3);
/** بتعدّي الهدف شوية وترجع (للحاجات اللي بتنط في مكانها) */
export const easeOutBack = (t: number) => {
  const c1 = 1.5;
  const c3 = c1 + 1;
  return 1 + c3 * Math.pow(t - 1, 3) + c1 * Math.pow(t - 1, 2);
};

/** شفافية حاجة بتظهر في مدى وتختفي بعده: fade in → ثابت → fade out */
export function window01(p: number, [start, end]: Range, fade = 0.025) {
  if (p < start || p > end) return 0;
  return Math.min(1, (p - start) / fade, (end - p) / fade);
}

export const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
