import { Canvas, useFrame, useThree } from '@react-three/fiber';
import { useEffect, useRef } from 'react';
import * as THREE from 'three';
import { CameraRig } from '@/story/scene/CameraRig';
import { StoryContext, useStoryValues, type StoryValues } from '@/story/scene/context';
import { Logo3D } from '@/story/scene/Logo3D';
import { PrintKit } from '@/story/scene/PrintKit';
import { BACKGROUND, Studio } from '@/story/scene/Studio';

interface StoryCanvasProps extends StoryValues {
  /** false = السكشن مش ظاهر → نوقف الرسم خالص */
  active: boolean;
  onReady?: () => void;
}

/**
 * المشهد الـ 3D كله (بيتحمّل لوحده lazy علشان الصفحة تفتح بسرعة).
 * ⚡ الأداء: المشهد بيترسم بس لما الـ scroll يتحرك (frameloop="demand")،
 * والجودة بتنزل لوحدها لو الجهاز ضعيف.
 */
export default function StoryCanvas({ progress, intro, compact, active, onReady }: StoryCanvasProps) {
  const maxDpr = compact ? 1.25 : 1.5;
  return (
    <Canvas
      frameloop={active ? 'demand' : 'never'}
      dpr={[1, maxDpr]}
      camera={{ fov: compact ? 46 : 38, near: 0.1, far: 60, position: [0, 1.75, 7.6] }}
      gl={{ antialias: true, powerPreference: 'high-performance', stencil: false }}
      onCreated={({ gl }) => {
        gl.localClippingEnabled = true;
      }}
      style={{ background: BACKGROUND }}
    >
      <StoryContext.Provider value={{ progress, intro, compact }}>
        <ToneMapping />
        <Studio />
        <Logo3D />
        <PrintKit />
        <CameraRig />
        <RenderOnChange />
        <AdaptiveQuality maxDpr={maxDpr} />
        <Warmup onReady={onReady} />
      </StoryContext.Provider>
    </Canvas>
  );
}

/** ألوان البراند تطلع زي ما هي (Neutral بيحافظ على البينك بدل ما يغمّقه) */
function ToneMapping() {
  const gl = useThree((state) => state.gl);
  useFrame(() => {
    if (gl.toneMapping !== THREE.NeutralToneMapping) gl.toneMapping = THREE.NeutralToneMapping;
  }, -1);
  return null;
}

/** بنرسم فريم جديد بس لما الـ scroll أو أنيميشن البداية يتغيّروا */
function RenderOnChange() {
  const { progress, intro } = useStoryValues();
  const invalidate = useThree((state) => state.invalidate);
  useEffect(() => {
    const stopProgress = progress.on('change', () => invalidate());
    const stopIntro = intro.on('change', () => invalidate());
    invalidate();
    return () => {
      stopProgress();
      stopIntro();
    };
  }, [progress, intro, invalidate]);
  return null;
}

/** لو الفريمات بطيئة بنقلّل دقة الرسم شوية (ولو الجهاز سريع بنرجّعها) */
function AdaptiveQuality({ maxDpr }: { maxDpr: number }) {
  const setDpr = useThree((state) => state.setDpr);
  const stats = useRef({ time: 0, frames: 0, dpr: Math.min(window.devicePixelRatio, maxDpr) });
  useFrame((_, delta) => {
    // بنحسب بس الفريمات اللي ورا بعض (وقت الـ scroll)، مش الوقت اللي المشهد كان واقف فيه
    if (delta > 0.1) return;
    const s = stats.current;
    s.time += delta;
    s.frames += 1;
    if (s.time < 1) return;
    const fps = s.frames / s.time;
    s.time = 0;
    s.frames = 0;
    if (fps < 45 && s.dpr > 0.75) {
      s.dpr = Math.max(0.75, s.dpr - 0.25);
      setDpr(s.dpr);
    } else if (fps > 58 && s.dpr < Math.min(window.devicePixelRatio, maxDpr)) {
      s.dpr = Math.min(maxDpr, s.dpr + 0.25);
      setDpr(s.dpr);
    }
  });
  return null;
}

/**
 * قبل ما الـ Preloader يختفي: بنجهّز كل الـ shaders والصور مرة واحدة
 * علشان الـ scroll ميقفش (يهنّج) أول ما يوصل لحاجة جديدة.
 */
function Warmup({ onReady }: { onReady?: () => void }) {
  const { gl, scene, camera } = useThree();
  useEffect(() => {
    let cancelled = false;
    gl.toneMapping = THREE.NeutralToneMapping;
    const textures = new Set<THREE.Texture>();
    scene.traverse((object) => {
      object.visible = true;
      const material = (object as THREE.Mesh).material;
      (Array.isArray(material) ? material : material ? [material] : []).forEach((item) => {
        const map = (item as THREE.MeshStandardMaterial).map;
        if (map) textures.add(map);
      });
    });
    textures.forEach((texture) => gl.initTexture(texture));
    gl.compileAsync(scene, camera)
      .catch(() => undefined)
      .then(() => {
        if (cancelled) return;
        // فريم أول كامل وبعدين نقول إننا جاهزين
        requestAnimationFrame(() => requestAnimationFrame(() => !cancelled && onReady?.()));
      });
    return () => {
      cancelled = true;
    };
  }, [gl, scene, camera, onReady]);
  return null;
}
