import { animate, useInView, useMotionValue, useScroll, useSpring } from 'framer-motion';
import { Component, lazy, Suspense, useCallback, useEffect, useRef, type ReactNode } from 'react';
import { useAppDispatch, useAppSelector } from '@/app/hooks';
import { LogoMark } from '@/components/ui/Logo';
import { setSceneReady } from '@/features/ui/uiSlice';
import { useMediaQuery } from '@/hooks/useMediaQuery';
import { AnatomyOverlay, BuildOverlay, LaunchOverlay, ManifestoOverlay, PrintOverlay } from '@/story/overlays/ChapterOverlays';
import { ChapterRail } from '@/story/overlays/ChapterRail';
import { HeroOverlay } from '@/story/overlays/HeroOverlay';
import { chapters, storyHeight } from '@/story/timeline';

// الـ 3D تقيل شوية → بيتحمّل لوحده بعد ما الصفحة تفتح
const StoryCanvas = lazy(() => import('@/story/scene/StoryCanvas'));

/**
 * 🎬 القصة: سكشن طويل والشاشة ثابتة جواه (sticky).
 * وانت نازل، المشهد الـ 3D والكلام بيتحركوا حسب مكانك (progress من 0 لـ 1).
 * المواعيد كلها في src/story/timeline.ts والكلام في src/story/content.ts
 */
export function Story() {
  const dispatch = useAppDispatch();
  const introDone = useAppSelector((state) => state.ui.introDone);
  const sectionRef = useRef<HTMLElement>(null);
  const compact = !useMediaQuery('(min-width: 768px)');
  const inView = useInView(sectionRef);

  const { scrollYProgress } = useScroll({ target: sectionRef, offset: ['start start', 'end end'] });
  // تنعيم خفيف علشان الكاميرا متتنططش مع عجلة الماوس (الـ scroll نفسه طبيعي)
  const progress = useSpring(scrollYProgress, { stiffness: 420, damping: 60, mass: 0.35, restDelta: 0.00005 });

  // أنيميشن رسم اللوجو بيبدأ بعد الـ Preloader
  const intro = useMotionValue(0);
  useEffect(() => {
    if (!introDone) return;
    const controls = animate(intro, 1, { duration: 2.8, ease: [0.45, 0, 0.2, 1], delay: 0.15 });
    return () => controls.stop();
  }, [introDone, intro]);

  const onReady = useCallback(() => dispatch(setSceneReady()), [dispatch]);
  const height = compact ? storyHeight.mobile : storyHeight.desktop;
  const anchor = (at: number) => `calc(${at} * (${height}vh - 100vh))`;

  return (
    <section ref={sectionRef} id="top" className="relative" style={{ height: `${height}vh` }}>
      {/* علامات للناف بار (طريقتنا = فصل الطباعة) */}
      <span id="story-anatomy" className="absolute" style={{ top: anchor(chapters.anatomy[0] + 0.08) }} />
      <span id="process" className="absolute" style={{ top: anchor(chapters.print[0] + 0.03) }} />

      <div className="sticky top-0 h-svh overflow-hidden">
        <SceneBoundary onFail={onReady}>
          <Suspense fallback={null}>
            <div className="absolute inset-0">
              <StoryCanvas progress={progress} intro={intro} compact={compact} active={inView} onReady={onReady} />
            </div>
          </Suspense>
        </SceneBoundary>

        {/* تغميق خفيف ورا الكلام علشان يتقري */}
        <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#0A0A0D]/80 via-transparent to-transparent md:bg-gradient-to-l md:from-[#0A0A0D]/70 md:via-transparent" />

        <HeroOverlay progress={progress} />
        <AnatomyOverlay progress={progress} />
        <ManifestoOverlay progress={progress} />
        <BuildOverlay progress={progress} />
        <PrintOverlay progress={progress} />
        <LaunchOverlay progress={progress} />
        <ChapterRail progress={progress} />
      </div>
    </section>
  );
}

/** لو الجهاز مش بيدعم 3D (WebGL) نعرض اللوجو عادي بدل ما الصفحة تقع */
class SceneBoundary extends Component<{ children: ReactNode; onFail: () => void }, { failed: boolean }> {
  state = { failed: false };
  static getDerivedStateFromError() {
    return { failed: true };
  }
  componentDidCatch() {
    this.props.onFail();
  }
  render() {
    if (this.state.failed) {
      return (
        <div className="absolute inset-0 grid place-items-center md:justify-start md:ps-[12%]">
          <LogoMark className="w-48 opacity-90 md:w-72" />
        </div>
      );
    }
    return this.props.children;
  }
}
