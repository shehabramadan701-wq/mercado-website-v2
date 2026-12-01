import { Html } from '@react-three/drei';
import { useFrame } from '@react-three/fiber';
import { useMemo, useRef } from 'react';
import * as THREE from 'three';
import { chapters, clamp01, easeOut, easeOutBack, lerp, local, smooth, window01 } from '@/story/timeline';
import { useStoryValues } from '@/story/scene/context';

/**
 * لوجو ميركادو 3D — 4 طبقات:
 * المخطط (خطوط التصميم) ← الدايرة البينك ← حرف M ← النقطة.
 * في الـ hero بيترسم قدامك، في الـ anatomy بيتفك لطبقات،
 * في الـ dive الطبقات بتتشقلب وتطير، وفي الآخر بيرجع يتجمع فوق المطبوعات.
 */

export const LOGO_RADIUS = 1.5;
const S = LOGO_RADIUS / 50; // وحدة الـ SVG (100×100) → وحدة 3D
export const LOGO_CENTER = new THREE.Vector3(0, 1.75, 0);
/** مكان اللوجو في اللقطة الأخيرة (فوق المطبوعات) */
const FINAL = { position: new THREE.Vector3(0, 3.3, -15.1), scale: 0.46 };

const svg = (x: number, y: number, z = 0) => new THREE.Vector3((x - 50) * S, (50 - y) * S, z);

const FACE_Z = 0.15;

function createMPath() {
  const path = new THREE.CurvePath<THREE.Vector3>();
  const z = FACE_Z;
  path.add(new THREE.LineCurve3(svg(30, 70, z), svg(30, 44, z)));
  path.add(new THREE.QuadraticBezierCurve3(svg(30, 44, z), svg(30, 32, z), svg(41, 32, z)));
  path.add(new THREE.QuadraticBezierCurve3(svg(41, 32, z), svg(47, 32, z), svg(50, 39, z)));
  path.add(new THREE.QuadraticBezierCurve3(svg(50, 39, z), svg(53, 32, z), svg(59, 32, z)));
  path.add(new THREE.QuadraticBezierCurve3(svg(59, 32, z), svg(70, 32, z), svg(70, 44, z)));
  path.add(new THREE.LineCurve3(svg(70, 44, z), svg(70, 70, z)));
  return path;
}

/** خطوط "مخطط اللوجو" زي اللي المصمم بيرسمها قبل ما يبدأ */
function createGuides(mPath: THREE.CurvePath<THREE.Vector3>) {
  const points: THREE.Vector3[] = [];
  const circle = (cx: number, cy: number, r: number, segments = 72, dashed = false) => {
    for (let i = 0; i < segments; i += dashed ? 2 : 1) {
      const a = (i / segments) * Math.PI * 2;
      const b = ((i + 1) / segments) * Math.PI * 2;
      points.push(new THREE.Vector3(cx + Math.cos(a) * r, cy + Math.sin(a) * r, 0));
      points.push(new THREE.Vector3(cx + Math.cos(b) * r, cy + Math.sin(b) * r, 0));
    }
  };
  const line = (a: THREE.Vector3, b: THREE.Vector3) => points.push(a, b);
  const R = LOGO_RADIUS;

  circle(0, 0, R, 96);
  circle(0, 0, R * 1.22, 120, true);
  circle(0, 0, R * 0.62, 72, true);
  circle(svg(41, 44).x, svg(41, 44).y, 11 * S, 40);
  circle(svg(59, 44).x, svg(59, 44).y, 11 * S, 40);
  circle(0, svg(50, 61).y, 9 * S, 32);
  line(new THREE.Vector3(-R * 1.4, 0, 0), new THREE.Vector3(R * 1.4, 0, 0));
  line(new THREE.Vector3(0, -R * 1.4, 0), new THREE.Vector3(0, R * 1.4, 0));
  line(svg(30, 0), svg(30, 100));
  line(svg(70, 0), svg(70, 100));
  line(svg(0, 32), svg(100, 32));
  line(svg(0, 70), svg(100, 70));
  // علامات حوالين الدايرة
  for (let i = 0; i < 24; i++) {
    const a = (i / 24) * Math.PI * 2;
    const inner = R * 1.27;
    const outer = R * (i % 6 === 0 ? 1.4 : 1.33);
    line(new THREE.Vector3(Math.cos(a) * inner, Math.sin(a) * inner, 0), new THREE.Vector3(Math.cos(a) * outer, Math.sin(a) * outer, 0));
  }
  // خط منتصف الـ M
  const samples = mPath.getSpacedPoints(80);
  for (let i = 0; i < samples.length - 1; i++) {
    line(samples[i].clone().setZ(0), samples[i + 1].clone().setZ(0));
  }
  return new THREE.BufferGeometry().setFromPoints(points);
}

/* ---------------- أوضاع كل طبقة ---------------- */

interface Pose {
  position: THREE.Vector3;
  rotation: THREE.Euler;
  scale: number;
}

interface LayerSpec {
  /** مكانها لما اللوجو يتفك (على محور العمق) */
  explodeZ: number;
  /** فين بتطير وهي بتتشقلب في الـ dive */
  flyTo: [number, number, number];
  spin: [number, number, number];
}

const layers: Record<'guides' | 'disc' | 'm' | 'dot', LayerSpec> = {
  guides: { explodeZ: -2.1, flyTo: [0, 0, 1.6], spin: [0, 0, 0.6] },
  disc: { explodeZ: -0.65, flyTo: [-7, -2.2, -3.5], spin: [0.9, -3.6, 0.4] },
  m: { explodeZ: 0.8, flyTo: [-4.2, 4.6, -2.5], spin: [-2.8, 0.8, 3.1] },
  dot: { explodeZ: 1.9, flyTo: [-2.4, -4.2, -1], spin: [3.5, 0, 0] },
};

const tmp = new THREE.Vector3();

function poseAt(spec: LayerSpec, p: number, out: Pose) {
  const explode = smooth(local(p, [chapters.anatomy[0] + 0.02, chapters.anatomy[1] - 0.06]));
  const dive = local(p, [chapters.dive[0], chapters.dive[0] + 0.1]);
  const fly = dive * dive; // بتبدأ بالراحة وتسرّع
  const back = easeOut(local(p, chapters.launch));

  // 1) اتفك + طار
  out.position.set(
    spec.flyTo[0] * fly,
    spec.flyTo[1] * fly,
    spec.explodeZ * explode + spec.flyTo[2] * fly,
  );
  out.rotation.set(spec.spin[0] * Math.PI * fly, spec.spin[1] * fly, spec.spin[2] * Math.PI * fly);
  out.scale = 1;

  // 2) رجوع للقطة الأخيرة
  if (back > 0) {
    tmp.copy(FINAL.position).sub(LOGO_CENTER);
    out.position.lerp(tmp, back);
    out.rotation.set(
      lerp(out.rotation.x, -0.12, back),
      lerp(out.rotation.y, 0, back),
      lerp(out.rotation.z, 0, back),
    );
    out.scale = lerp(1, FINAL.scale, back);
  }
  return out;
}

function applyPose(object: THREE.Object3D | null, pose: Pose) {
  if (!object) return;
  object.position.copy(pose.position);
  object.rotation.copy(pose.rotation);
  object.scale.setScalar(pose.scale);
}

/* ---------------- الكومبوننت ---------------- */

export function Logo3D() {
  const { progress, intro, compact } = useStoryValues();

  const geometry = useMemo(() => {
    const mPath = createMPath();
    const shape = new THREE.Shape().absarc(0, 0, LOGO_RADIUS - 0.06, 0, Math.PI * 2, false);
    const disc = new THREE.ExtrudeGeometry(shape, {
      depth: 0.16,
      bevelEnabled: true,
      bevelThickness: 0.06,
      bevelSize: 0.06,
      bevelSegments: 6,
      curveSegments: 96,
    });
    disc.center();
    const tube = new THREE.TubeGeometry(mPath, 220, 4.25 * S, 24, false);
    return {
      mPath,
      disc,
      tube,
      tubeIndexCount: tube.index!.count,
      cap: new THREE.SphereGeometry(4.25 * S, 24, 16),
      dot: new THREE.SphereGeometry(5.5 * S, 40, 24),
      guides: createGuides(mPath),
    };
  }, []);

  const materials = useMemo(
    () => ({
      // البينك بتاع البراند بالظبط (#E2268F) — لمعة خفيفة من غير ما اللون يغمق
      pink: new THREE.MeshPhysicalMaterial({
        color: '#E2268F',
        emissive: '#E2268F',
        emissiveIntensity: 0.5,
        roughness: 0.32,
        toneMapped: false,
        metalness: 0,
        clearcoat: 0.6,
        clearcoatRoughness: 0.18,
        envMapIntensity: 0.7,
      }),
      white: new THREE.MeshStandardMaterial({ color: '#ffffff', roughness: 0.22, envMapIntensity: 0.9 }),
      guides: new THREE.LineBasicMaterial({ color: '#22B5AF', transparent: true, opacity: 0, depthWrite: false }),
    }),
    [],
  );

  const root = useRef<THREE.Group>(null);
  const guidesRef = useRef<THREE.Group>(null);
  const discRef = useRef<THREE.Group>(null);
  const discInner = useRef<THREE.Group>(null);
  const mRef = useRef<THREE.Group>(null);
  const capStart = useRef<THREE.Mesh>(null);
  const capEnd = useRef<THREE.Mesh>(null);
  const dotRef = useRef<THREE.Group>(null);
  const dotInner = useRef<THREE.Mesh>(null);
  const labels = useRef<(HTMLDivElement | null)[]>([]);
  const pose = useMemo<Pose>(() => ({ position: new THREE.Vector3(), rotation: new THREE.Euler(), scale: 1 }), []);

  useFrame(() => {
    const p = progress.get();
    const t = intro.get();

    // الطبقات
    applyPose(guidesRef.current, poseAt(layers.guides, p, pose));
    applyPose(discRef.current, poseAt(layers.disc, p, pose));
    applyPose(mRef.current, poseAt(layers.m, p, pose));
    applyPose(dotRef.current, poseAt(layers.dot, p, pose));

    // المخطط بيبان مع التفكيك، وبيكبر ويعدّي جنب الكاميرا في الـ dive
    const explode = smooth(local(p, [chapters.anatomy[0], chapters.anatomy[0] + 0.12]));
    const dive = local(p, [chapters.dive[0] + 0.02, chapters.dive[0] + 0.12]);
    const launch = easeOut(local(p, chapters.launch));
    if (guidesRef.current) guidesRef.current.scale.multiplyScalar(1 + dive * 2.4 * (1 - launch));
    materials.guides.opacity = Math.max(explode * 0.85 * (1 - dive), launch * 0.35);

    // أنيميشن البداية: الدايرة بتلف وتكبر ← الـ M بيترسم ← النقطة بتنزل وتنط
    const discIn = easeOutBack(clamp01(t / 0.45));
    if (discInner.current) {
      discInner.current.scale.setScalar(Math.max(0.001, discIn));
      discInner.current.rotation.y = (1 - clamp01(t / 0.45)) * -Math.PI * 1.5;
    }
    const draw = smooth(clamp01((t - 0.3) / 0.45));
    geometry.tube.setDrawRange(0, Math.floor((geometry.tubeIndexCount * draw) / 3) * 3);
    if (capStart.current) capStart.current.visible = draw > 0.002;
    if (capEnd.current) {
      capEnd.current.visible = draw > 0.002;
      capEnd.current.position.copy(geometry.mPath.getPointAt(Math.max(0.0001, draw)));
    }
    const drop = clamp01((t - 0.72) / 0.28);
    if (dotInner.current) {
      dotInner.current.visible = drop > 0;
      dotInner.current.position.y = svg(50, 61).y + (1 - easeOutBack(drop)) * 1.6;
    }

    // اللوجو بيلف لفة خفيفة مع أول scroll في الـ hero (وبيستخبى وهو برا الكادر)
    if (root.current) {
      root.current.visible = p < chapters.dive[1] || p > chapters.launch[0] - 0.01;
      const heroTurn = local(p, [0, chapters.anatomy[0] + 0.05]);
      root.current.rotation.y = Math.sin(heroTurn * Math.PI) * 0.18;
    }

    // اللابلز
    const labelStart = chapters.anatomy[0] + 0.07;
    labels.current.forEach((element, index) => {
      if (!element) return;
      const opacity = window01(p, [labelStart + index * 0.025, chapters.anatomy[1] + 0.01], 0.02);
      element.style.opacity = String(opacity);
      element.style.visibility = opacity > 0.01 ? 'visible' : 'hidden';
    });
  });

  const labelData = [
    { n: '01', title: 'الفكرة', text: 'بحث واستراتيجية: مين جمهورك؟ وإزاي نوصله؟', ref: 'guides' },
    { n: '02', title: 'الهوية', text: 'ألوان وشخصية ثابتة في كل مكان.', ref: 'disc' },
    { n: '03', title: 'التصميم', text: 'شكل يتفهم من أول نظرة.', ref: 'm' },
    { n: '04', title: 'التنفيذ', text: 'طباعة وإعلانات توصل للناس فعلاً.', ref: 'dot' },
  ];

  /** لابل بخط رفيع بيشاور على الطبقة (فوقها أو تحتها علشان اللابلز متركبش على بعض) */
  const label = (index: number, y: number, below = false) => {
    const data = labelData[index];
    const line = <span className={below ? 'mb-2 h-8 w-px bg-gradient-to-t from-white/50 to-transparent sm:h-12' : 'mt-2 h-8 w-px bg-gradient-to-b from-white/50 to-transparent sm:h-12'} />;
    const dot = <span className="h-1.5 w-1.5 rounded-full bg-brand-teal" />;
    const text = (
      <div className="w-max max-w-[11rem] text-center">
        <p className="text-[11px] font-medium tracking-[0.2em] text-brand-teal" dir="ltr">
          {data.n}
        </p>
        <p className="mt-0.5 text-sm font-normal text-white sm:text-base">{data.title}</p>
        {!compact && <p className="mt-1 text-xs leading-relaxed text-white/50">{data.text}</p>}
      </div>
    );
    return (
      <Html position={[0, y, 0]} zIndexRange={[20, 0]} style={{ pointerEvents: 'none' }}>
        <div
          ref={(element) => {
            labels.current[index] = element;
          }}
          className={`flex -translate-x-1/2 flex-col items-center opacity-0 ${below ? '' : '-translate-y-full'}`}
        >
          {below ? (
            <>
              {dot}
              {line}
              {text}
            </>
          ) : (
            <>
              {text}
              {line}
              {dot}
            </>
          )}
        </div>
      </Html>
    );
  };

  return (
    <group ref={root} position={LOGO_CENTER}>
      <group ref={guidesRef}>
        <lineSegments geometry={geometry.guides} material={materials.guides} />
        {label(0, LOGO_RADIUS * 1.22)}
      </group>

      <group ref={discRef}>
        <group ref={discInner}>
          <mesh geometry={geometry.disc} material={materials.pink} />
        </group>
        {label(1, -LOGO_RADIUS - 0.08, true)}
      </group>

      <group ref={mRef}>
        <mesh geometry={geometry.tube} material={materials.white} />
        <mesh ref={capStart} geometry={geometry.cap} material={materials.white} position={geometry.mPath.getPointAt(0)} />
        <mesh ref={capEnd} geometry={geometry.cap} material={materials.white} />
        {label(2, svg(50, 32).y + 0.16)}
      </group>

      <group ref={dotRef}>
        <mesh ref={dotInner} geometry={geometry.dot} material={materials.white} position={svg(50, 61, FACE_Z + 0.04)} />
        {label(3, svg(50, 61).y - 0.22, true)}
      </group>
    </group>
  );
}
