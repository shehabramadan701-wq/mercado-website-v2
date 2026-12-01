/**
 * 🎬 صفحة الفيديو (مش جزء من الموقع): نفس المشهد الـ 3D بتاع الموقع + كلام سينمائي.
 * render.cjs بيفتحها ويحرّكها فريم فريم بـ window.seek(ثانية) ويصوّرها.
 * عايز تشوفها؟ npm run dev وافتح /scripts/reel/reel.html?t=5
 */
import { motionValue, useMotionValueEvent } from 'framer-motion';
import { useState } from 'react';
import { createRoot } from 'react-dom/client';
import { LogoMark, Wordmark } from '@/components/ui/Logo';
import { site } from '@/config/site';
import StoryCanvas from '@/story/scene/StoryCanvas';
import { clamp01, easeInOut, easeOut, local, scanRange, smooth } from '@/story/timeline';
import '@/index.css';

const DURATION = 20;

/** الثانية ← مكان في القصة (كل فصل بيبدأ ويقف بنعومة) */
const beats: [number, number][] = [
  [0, 0],
  [3.2, 0],
  [7.2, 0.33],
  [10.2, 0.5],
  [14, 0.71],
  [17.6, 0.92],
  [20, 1],
];

function progressAt(t: number) {
  for (let i = 0; i < beats.length - 1; i++) {
    const [t0, p0] = beats[i];
    const [t1, p1] = beats[i + 1];
    if (t <= t1) return p0 + (p1 - p0) * easeInOut(clamp01((t - t0) / (t1 - t0)));
  }
  return 1;
}

/** الكلام: [من، لحد، عنوان صغير، سطور] */
const captions: { from: number; to: number; eyebrow: string; lines: string[]; center?: boolean }[] = [
  { from: 1.7, to: 3.6, eyebrow: 'MERCADO', lines: ['بنبني براندك', 'طبقة ورا طبقة.'] },
  { from: 4.6, to: 7.4, eyebrow: 'تشريح البراند', lines: ['فكرة، هوية،', 'تصميم، وتنفيذ.'] },
  { from: 7.9, to: 9.9, eyebrow: '', lines: ['من الفكرة…'], center: true },
  { from: 10.7, to: 13.9, eyebrow: 'من الفكرة للمخطط', lines: ['كل قطعة', 'على المسطرة.'] },
  { from: 14.4, to: 17.4, eyebrow: 'من الشاشة للمطبعة', lines: ['بروفة، طباعة،', 'ومراجعة جودة.'] },
];

const time = motionValue(0);
const progress = motionValue(0);
const intro = motionValue(0);

function seek(t: number) {
  time.set(t);
  progress.set(progressAt(t));
  intro.set(smooth(clamp01((t - 0.2) / 2.8)));
}

declare global {
  interface Window {
    seek: (t: number) => void;
    reelDuration: number;
    storyReady: boolean;
    setStory: (p: number, i?: number) => void;
  }
}
window.seek = (t) => {
  seek(t);
};
window.reelDuration = DURATION;
window.setStory = (p, i = 1) => {
  progress.set(p);
  intro.set(i);
};
seek(Number(new URLSearchParams(location.search).get('t') ?? 0));

/** قيمة من 0 لـ 1 بتظهر وتختفي */
function fadeWindow(t: number, from: number, to: number, fade = 0.45) {
  if (t < from || t > to) return 0;
  return Math.min(1, (t - from) / fade, (to - t) / fade);
}

function Captions() {
  const [t, setT] = useState(time.get());
  useMotionValueEvent(time, 'change', setT);

  const scan = local(progressAt(t), scanRange);
  const end = easeOut(clamp01((t - 17.8) / 0.9));

  return (
    <div className="pointer-events-none absolute inset-0 font-sans text-paper">
      {/* اللوجو في الركن */}
      <div className="absolute right-10 top-8 flex items-center gap-3" dir="ltr" style={{ opacity: clamp01((t - 3.2) / 0.6) * (1 - end) }}>
        <Wordmark className="w-28" />
        <LogoMark className="w-8" />
      </div>

      {captions.map((caption) => {
        const value = fadeWindow(t, caption.from, caption.to);
        if (value <= 0) return null;
        const enter = easeOut(clamp01((t - caption.from) / 0.8));
        return (
          <div
            key={caption.from}
            className={caption.center ? 'absolute inset-0 flex items-center justify-center text-center' : 'absolute inset-y-0 right-14 flex items-center'}
            style={{ opacity: value }}
          >
            <div className={caption.center ? '' : 'max-w-md'}>
              {caption.eyebrow && (
                <p className="flex items-center gap-2 text-[13px] font-medium text-brand-teal">
                  <span className="h-px w-6 bg-brand-teal" />
                  {caption.eyebrow}
                </p>
              )}
              <h2 className={caption.center ? 'text-6xl font-extralight' : 'mt-3 text-[2.9rem] font-extralight leading-snug'}>
                {caption.lines.map((line, index) => (
                  <span key={line} className="block overflow-hidden pb-1">
                    <span
                      className={index === caption.lines.length - 1 && !caption.center ? 'block font-light text-brand-pink' : 'block'}
                      style={{ transform: `translateY(${(1 - clamp01(enter * 1.4 - index * 0.25)) * 105}%)` }}
                    >
                      {line}
                    </span>
                  </span>
                ))}
              </h2>
              {caption.eyebrow === 'من الشاشة للمطبعة' && (
                <p className="mt-6 text-5xl font-extralight tabular-nums" dir="ltr" style={{ textAlign: 'right' }}>
                  {String(Math.round(scan * 100)).padStart(3, '0')}
                  <span className="text-brand-pink">%</span>
                </p>
              )}
            </div>
          </div>
        );
      })}

      {/* شريط الوقت تحت */}
      <div className="absolute inset-x-0 bottom-0 h-[2px] bg-white/10" style={{ opacity: 1 - end }}>
        <div className="h-full origin-right bg-gradient-to-l from-brand-pink to-brand-teal" style={{ transform: `scaleX(${t / DURATION})` }} />
      </div>

      {/* الكارت الأخير */}
      {end > 0 && (
        <div className="absolute inset-0 flex flex-col items-center justify-center bg-[#0A0A0D]/80 text-center backdrop-blur-sm" style={{ opacity: end }}>
          <div style={{ transform: `translateY(${(1 - end) * 30}px)` }} className="flex flex-col items-center">
            <LogoMark className="w-24" />
            <Wordmark className="mt-7 w-64 text-paper" />
            <p className="mt-4 text-[11px] font-medium tracking-[0.35em] text-paper/50" dir="ltr">
              {site.latinTagline}
            </p>
            <p className="mt-9 flex items-center gap-4 text-lg font-light">
              <span dir="ltr">{site.phone}</span>
              <span className="h-4 w-px bg-white/25" />
              <span dir="ltr" className="text-paper/70">
                {site.website}
              </span>
            </p>
          </div>
        </div>
      )}
    </div>
  );
}

createRoot(document.getElementById('root')!).render(
  <div style={{ position: 'fixed', inset: 0 }}>
    <StoryCanvas progress={progress} intro={intro} compact={new URLSearchParams(location.search).has('compact')} active onReady={() => (window.storyReady = true)} />
    {!new URLSearchParams(location.search).has('bare') && <Captions />}
  </div>,
);
