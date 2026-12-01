import { Canvas, useThree } from '@react-three/fiber';
import { useEffect } from 'react';
import { CameraRig } from '@/story/scene/CameraRig';
import { StoryContext, type StoryValues } from '@/story/scene/context';
import { Logo3D } from '@/story/scene/Logo3D';
import { PrintKit } from '@/story/scene/PrintKit';
import { BACKGROUND, Studio } from '@/story/scene/Studio';

interface StoryCanvasProps extends StoryValues {
  /** false = السكشن مش ظاهر → نوقف الرسم ونريّح الجهاز */
  active: boolean;
  onReady?: () => void;
  /** للفيديو: بنرسم كل فريم بإيدينا */
  frameloop?: 'always' | 'never' | 'demand';
}

/** المشهد الـ 3D كله (بيتحمّل لوحده lazy علشان الصفحة تفتح بسرعة) */
export default function StoryCanvas({ progress, intro, compact, active, onReady, frameloop }: StoryCanvasProps) {
  return (
    <Canvas
      frameloop={frameloop ?? (active ? 'always' : 'never')}
      dpr={compact ? [1, 1.5] : [1, 1.75]}
      camera={{ fov: compact ? 46 : 38, near: 0.1, far: 60, position: [0, 1.75, 7.6] }}
      gl={{ antialias: true, localClippingEnabled: true, powerPreference: 'high-performance', preserveDrawingBuffer: frameloop === 'demand' } as never}
      onCreated={({ gl }) => {
        gl.localClippingEnabled = true;
      }}
      style={{ background: BACKGROUND }}
    >
      <StoryContext.Provider value={{ progress, intro, compact }}>
        <Studio />
        <Logo3D />
        <PrintKit />
        <CameraRig />
        <Ready onReady={onReady} />
      </StoryContext.Provider>
    </Canvas>
  );
}

/** بيبلّغ إن المشهد اترسم أول مرة (الـ Preloader بيستناه) */
function Ready({ onReady }: { onReady?: () => void }) {
  const gl = useThree((state) => state.gl);
  useEffect(() => {
    const id = requestAnimationFrame(() => requestAnimationFrame(() => onReady?.()));
    return () => cancelAnimationFrame(id);
  }, [gl, onReady]);
  return null;
}
