import { useFrame, useThree } from '@react-three/fiber';
import { useMemo } from 'react';
import * as THREE from 'three';
import { clamp01, easeInOut, lerp } from '@/story/timeline';
import { useStoryValues } from '@/story/scene/context';

/**
 * 🎥 مسار الكاميرا: كل نقطة = مكان الكاميرا وبتبص فين عند p معيّنة.
 * shift = قد إيه المشهد بيتزق ناحية الشمال علشان يسيب مكان للكلام على اليمين (على الكمبيوتر).
 */
interface Shot {
  p: number;
  position: [number, number, number];
  target: [number, number, number];
  shift: number;
}

const shots: Shot[] = [
  { p: 0.0, position: [0, 1.75, 7.6], target: [0, 1.75, 0], shift: 1 },
  { p: 0.1, position: [0, 1.85, 7.1], target: [0, 1.75, 0], shift: 1 },
  { p: 0.29, position: [8.6, 3.3, 4.9], target: [0, 1.6, -0.2], shift: 0.6 },
  { p: 0.35, position: [5.2, 2.4, 5.2], target: [0, 1.7, -0.3], shift: 0.4 },
  { p: 0.44, position: [0, 1.8, 1.3], target: [0, 1.75, -6], shift: 0 },
  { p: 0.5, position: [0, 2.6, -4.4], target: [0, 0.7, -14], shift: 0.5 },
  { p: 0.57, position: [0.5, 4.1, -6.9], target: [0, 0.75, -14], shift: 1.15 },
  { p: 0.71, position: [-3.8, 3.6, -8.1], target: [0, 0.8, -14], shift: 1.15 },
  { p: 0.9, position: [3.6, 3.2, -8.1], target: [0, 0.9, -14], shift: 1.15 },
  { p: 1.0, position: [-0.4, 3.3, -6.2], target: [0, 1.85, -14.4], shift: 1.15 },
];

export function CameraRig() {
  const { progress, compact } = useStoryValues();
  const size = useThree((state) => state.size);
  const vectors = useMemo(() => ({ position: new THREE.Vector3(), target: new THREE.Vector3(), a: new THREE.Vector3(), b: new THREE.Vector3() }), []);

  useFrame(({ camera }) => {
    const p = clamp01(progress.get());
    let index = shots.findIndex((shot) => shot.p > p) - 1;
    if (index < 0) index = p >= 1 ? shots.length - 2 : 0;
    const from = shots[index];
    const to = shots[index + 1];
    const t = easeInOut(clamp01((p - from.p) / (to.p - from.p)));

    vectors.target.lerpVectors(vectors.a.fromArray(from.target), vectors.b.fromArray(to.target), t);
    vectors.position.lerpVectors(vectors.a.fromArray(from.position), vectors.b.fromArray(to.position), t);

    // على الموبايل الشاشة ضيقة → نرجع لورا شوية
    const distance = compact ? 1.55 : size.width < 1100 ? 1.15 : 1;
    vectors.position.sub(vectors.target).multiplyScalar(distance).add(vectors.target);

    camera.position.copy(vectors.position);
    camera.lookAt(vectors.target);

    // نزق المشهد (من غير ما نغيّر المنظور) علشان الكلام ياخد مكانه
    const shift = lerp(from.shift, to.shift, t);
    const perspective = camera as THREE.PerspectiveCamera;
    const offsetX = compact ? 0 : size.width * 0.17 * shift;
    const offsetY = compact ? size.height * 0.16 * shift : 0;
    perspective.setViewOffset(size.width, size.height, offsetX, offsetY, size.width, size.height);
  });

  return null;
}
