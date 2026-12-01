import { useFrame } from '@react-three/fiber';
import { useMemo, useRef, type ReactNode } from 'react';
import * as THREE from 'three';
import { buildRanges, chapters, clamp01, easeInOut, easeOut, easeOutBack, lerp, local, scanRange, smooth, window01 } from '@/story/timeline';
import { useStoryValues } from '@/story/scene/context';
import { createKitTextures } from '@/story/scene/textures';

/**
 * المطبوعات: علبة بتتطبّق نفسها، كروت بتتشقلب وتتراص، رول أب بيطلع، وشنطة بتنط في مكانها.
 * كل قطعة ليها نسختين فوق بعض: "مخطط" (خطوط تيل) و"مطبوعة" (ألوان وخامة).
 * خط الطباعة بيطلع من تحت لفوق — اللي تحته مطبوع واللي فوقه لسه مخطط.
 */

export const KIT_CENTER = new THREE.Vector3(0, 0, -14);
const TEAL = '#22B5AF';

/* ---------------- الخامات + مستويات القص ---------------- */

function useKit() {
  return useMemo(() => {
    // solidPlane: بيسيب اللي تحت الخط | wirePlane: بيسيب اللي فوق الخط
    const solidPlane = new THREE.Plane(new THREE.Vector3(0, -1, 0), -1);
    const wirePlane = new THREE.Plane(new THREE.Vector3(0, 1, 0), 1);
    // الرول أب بيطلع من جوه القاعدة → أي حاجة تحتها متتشافش
    const rollupFloor = new THREE.Plane(new THREE.Vector3(0, 1, 0), -0.11);
    const textures = createKitTextures();

    const solid = (options: THREE.MeshStandardMaterialParameters, extra: THREE.Plane[] = []) =>
      new THREE.MeshStandardMaterial({ roughness: 0.55, metalness: 0, ...options, clippingPlanes: [solidPlane, ...extra] });

    const wireLine = new THREE.LineBasicMaterial({ color: TEAL, transparent: true, opacity: 0, clippingPlanes: [wirePlane], depthWrite: false });
    const wireLineRollup = wireLine.clone();
    wireLineRollup.clippingPlanes = [wirePlane, rollupFloor];
    const wireMesh = new THREE.MeshBasicMaterial({ color: TEAL, wireframe: true, transparent: true, opacity: 0, clippingPlanes: [wirePlane], depthWrite: false });

    const edge = solid({ color: '#E9E4E7', roughness: 0.8 });
    const pinkEdge = solid({ color: '#C21F7B', roughness: 0.6 });

    return {
      solidPlane,
      wirePlane,
      textures,
      wireLine,
      wireLineRollup,
      wireMesh,
      box: {
        front: [pinkEdge, pinkEdge, pinkEdge, pinkEdge, solid({ map: textures.boxFront, roughness: 0.4 }), solid({ map: textures.boxInside })],
        side: [pinkEdge, pinkEdge, pinkEdge, pinkEdge, solid({ map: textures.boxSide, roughness: 0.4 }), solid({ map: textures.boxInside })],
        lid: [pinkEdge, pinkEdge, pinkEdge, pinkEdge, solid({ map: textures.boxLid, roughness: 0.35 }), solid({ map: textures.boxInside })],
        bottom: [pinkEdge, pinkEdge, pinkEdge, pinkEdge, solid({ color: '#B81E74' }), solid({ map: textures.boxInside })],
      },
      card: [edge, edge, solid({ map: textures.cardFront, roughness: 0.45 }), solid({ map: textures.cardBack, roughness: 0.4 }), edge, edge],
      rollup: {
        banner: [edge, edge, edge, edge, solid({ map: textures.rollup, roughness: 0.35 }, [rollupFloor]), solid({ color: '#202026' }, [rollupFloor])],
        metal: solid({ color: '#2A2B31', metalness: 0.85, roughness: 0.3 }),
      },
      bag: {
        front: [edge, edge, edge, edge, solid({ map: textures.bag, roughness: 0.7 }), solid({ color: '#D9D2D6' })],
        side: [edge, edge, edge, edge, solid({ map: textures.bagSide, roughness: 0.7 }), solid({ color: '#D9D2D6' })],
        handle: solid({ color: '#E2268F', roughness: 0.5 }),
      },
    };
  }, []);
}

type Kit = ReturnType<typeof useKit>;

/* ---------------- قطعة = مجسم + خطوطه ---------------- */

interface PartProps {
  geometry: THREE.BufferGeometry;
  material: THREE.Material | THREE.Material[];
  wire: THREE.LineBasicMaterial;
  position?: [number, number, number];
  rotation?: [number, number, number];
  children?: ReactNode;
}

function Part({ geometry, material, wire, position, rotation, children }: PartProps) {
  const edges = useMemo(() => new THREE.EdgesGeometry(geometry, 30), [geometry]);
  return (
    <group position={position} rotation={rotation}>
      <mesh geometry={geometry} material={material} />
      <lineSegments geometry={edges} material={wire} />
      {children}
    </group>
  );
}

/* ---------------- العلبة اللي بتطبّق نفسها ---------------- */

const BOX = { w: 1.3, h: 1.0, d: 1.0, t: 0.025 };

function FoldingBox({ kit }: { kit: Kit }) {
  const { progress } = useStoryValues();
  const geo = useMemo(
    () => ({
      wide: new THREE.BoxGeometry(BOX.w, BOX.h, BOX.t),
      narrow: new THREE.BoxGeometry(BOX.d, BOX.h, BOX.t),
      flat: new THREE.BoxGeometry(BOX.w, BOX.d, BOX.t),
    }),
    [],
  );
  const front = useRef<THREE.Group>(null);
  const back = useRef<THREE.Group>(null);
  const left = useRef<THREE.Group>(null);
  const right = useRef<THREE.Group>(null);
  const lid = useRef<THREE.Group>(null);
  const root = useRef<THREE.Group>(null);

  useFrame(() => {
    const p = progress.get();
    const f = local(p, buildRanges.box);
    const step = (start: number, end: number) => easeOutBack(clamp01((f - start) / (end - start)));
    // الجناب بتقوم واحدة ورا التانية، وبعدين الغطا بيتقفل
    if (front.current) front.current.rotation.x = (Math.PI / 2) * (1 - step(0.05, 0.35));
    if (right.current) right.current.rotation.z = (-Math.PI / 2) * (1 - step(0.15, 0.45));
    if (left.current) left.current.rotation.z = (Math.PI / 2) * (1 - step(0.25, 0.55));
    if (back.current) back.current.rotation.x = (-Math.PI / 2) * (1 - step(0.35, 0.65));
    if (lid.current) lid.current.rotation.x = (-Math.PI / 2) * (1 - step(0.68, 1));
    // العلبة بتظهر من الأرض
    if (root.current) {
      const appear = easeOut(local(p, [buildRanges.box[0] - 0.02, buildRanges.box[0] + 0.02]));
      root.current.visible = appear > 0;
      root.current.scale.setScalar(Math.max(0.001, appear));
    }
  });

  const half = BOX.t / 2;
  return (
    <group ref={root} position={[-1.75, 0, 0.35]} rotation={[0, 0.55, 0]}>
      {/* القاعدة */}
      <Part geometry={geo.flat} material={kit.box.bottom} wire={kit.wireLine} position={[0, half, 0]} rotation={[Math.PI / 2, 0, 0]} />
      {/* قدام */}
      <group ref={front} position={[0, 0, BOX.d / 2]}>
        <Part geometry={geo.wide} material={kit.box.front} wire={kit.wireLine} position={[0, BOX.h / 2, -half]} />
      </group>
      {/* ورا + الغطا */}
      <group ref={back} position={[0, 0, -BOX.d / 2]}>
        <Part geometry={geo.wide} material={kit.box.side} wire={kit.wireLine} position={[0, BOX.h / 2, half]} rotation={[0, Math.PI, 0]} />
        <group ref={lid} position={[0, BOX.h, 0]}>
          <Part geometry={geo.flat} material={kit.box.lid} wire={kit.wireLine} position={[0, half, BOX.d / 2]} rotation={[-Math.PI / 2, 0, 0]} />
        </group>
      </group>
      {/* يمين وشمال */}
      <group ref={right} position={[BOX.w / 2, 0, 0]}>
        <Part geometry={geo.narrow} material={kit.box.side} wire={kit.wireLine} position={[-half, BOX.h / 2, 0]} rotation={[0, Math.PI / 2, 0]} />
      </group>
      <group ref={left} position={[-BOX.w / 2, 0, 0]}>
        <Part geometry={geo.narrow} material={kit.box.side} wire={kit.wireLine} position={[half, BOX.h / 2, 0]} rotation={[0, -Math.PI / 2, 0]} />
      </group>
    </group>
  );
}

/* ---------------- الكروت اللي بتتشقلب وتتراص ---------------- */

const CARD = { w: 0.9, h: 0.014, d: 0.52, count: 12 };
const jitter = Array.from({ length: CARD.count }, (_, i) => Math.sin(i * 12.9898) * 0.5);

function CardStack({ kit }: { kit: Kit }) {
  const { progress } = useStoryValues();
  const geometry = useMemo(() => new THREE.BoxGeometry(CARD.w, CARD.h, CARD.d), []);
  const refs = useRef<(THREE.Group | null)[]>([]);

  useFrame(() => {
    const c = local(progress.get(), buildRanges.cards);
    refs.current.forEach((card, i) => {
      if (!card) return;
      const start = (i / CARD.count) * 0.7;
      const t = clamp01((c - start) / 0.3);
      card.visible = t > 0;
      const fall = 1 - easeOut(t);
      const isLast = i === CARD.count - 1;
      card.position.set(jitter[i] * 0.05, CARD.h / 2 + i * (CARD.h + 0.002) + fall * 2.6, jitter[(i + 3) % CARD.count] * 0.04);
      // كل كارت بيتشقلب وهو نازل، والأخير بيعمل لفة كاملة
      card.rotation.set(fall * (isLast ? Math.PI * 2 : 1.2), jitter[i] * 0.12 + fall * 1.4, fall * 0.5 * Math.sign(jitter[i] || 1));
    });
  });

  return (
    <group position={[0.15, 0, 1.35]} rotation={[0, -0.25, 0]}>
      {Array.from({ length: CARD.count }, (_, i) => (
        <group key={i} ref={(element) => (refs.current[i] = element)}>
          <Part geometry={geometry} material={kit.card} wire={kit.wireLine} />
        </group>
      ))}
    </group>
  );
}

/* ---------------- الرول أب ---------------- */

const ROLLUP = { w: 1.15, h: 2.05 };

function Rollup({ kit }: { kit: Kit }) {
  const { progress } = useStoryValues();
  const geo = useMemo(
    () => ({
      banner: new THREE.BoxGeometry(ROLLUP.w, ROLLUP.h, 0.012),
      base: new THREE.BoxGeometry(ROLLUP.w + 0.16, 0.11, 0.3),
      pole: new THREE.CylinderGeometry(0.012, 0.012, ROLLUP.h, 8),
    }),
    [],
  );
  const banner = useRef<THREE.Group>(null);
  const root = useRef<THREE.Group>(null);

  useFrame(() => {
    const p = progress.get();
    const r = local(p, buildRanges.rollup);
    const appear = easeOutBack(local(p, [buildRanges.rollup[0] - 0.03, buildRanges.rollup[0] + 0.01]));
    if (root.current) {
      root.current.visible = appear > 0;
      root.current.scale.set(Math.max(0.001, appear), 1, Math.max(0.001, appear));
    }
    if (banner.current) banner.current.position.y = 0.11 + ROLLUP.h / 2 - ROLLUP.h * (1 - easeInOut(r));
  });

  return (
    <group ref={root} position={[0.2, 0, -1.15]} rotation={[0, -0.12, 0]}>
      <Part geometry={geo.base} material={kit.rollup.metal} wire={kit.wireLine} position={[0, 0.055, 0]} />
      <group ref={banner}>
        <Part geometry={geo.banner} material={kit.rollup.banner} wire={kit.wireLineRollup} />
        <mesh geometry={geo.pole} material={kit.rollup.metal} position={[0, 0, -0.06]} />
      </group>
    </group>
  );
}

/* ---------------- الشنطة ---------------- */

const BAG = { w: 0.95, h: 1.15, d: 0.42, t: 0.012 };

function Bag({ kit }: { kit: Kit }) {
  const { progress } = useStoryValues();
  const geo = useMemo(
    () => ({
      face: new THREE.BoxGeometry(BAG.w, BAG.h, BAG.t),
      side: new THREE.BoxGeometry(BAG.d, BAG.h, BAG.t),
      bottom: new THREE.BoxGeometry(BAG.w, BAG.d, BAG.t),
      handle: new THREE.TorusGeometry(0.2, 0.018, 8, 32, Math.PI),
    }),
    [],
  );
  const root = useRef<THREE.Group>(null);
  const body = useRef<THREE.Group>(null);

  useFrame(() => {
    const t = local(progress.get(), buildRanges.bag);
    if (!root.current || !body.current) return;
    root.current.visible = t > 0;
    // بتقع وهي بتتشقلب لقدام وتنط في مكانها
    const fall = 1 - easeOut(clamp01(t / 0.7));
    root.current.position.y = fall * 3.2;
    root.current.rotation.x = fall * Math.PI * 2;
    const squash = t < 0.7 ? 1 : 1 - Math.sin(((t - 0.7) / 0.3) * Math.PI) * 0.12;
    body.current.scale.set(1 / Math.sqrt(squash), squash, 1 / Math.sqrt(squash));
  });

  const half = BAG.t / 2;
  return (
    <group position={[1.85, 0, 0.15]} rotation={[0, -0.5, 0]}>
      <group ref={root}>
        <group ref={body}>
          <Part geometry={geo.bottom} material={kit.bag.side} wire={kit.wireLine} position={[0, half, 0]} rotation={[Math.PI / 2, 0, 0]} />
          <Part geometry={geo.face} material={kit.bag.front} wire={kit.wireLine} position={[0, BAG.h / 2, BAG.d / 2 - half]} />
          <Part geometry={geo.face} material={kit.bag.front} wire={kit.wireLine} position={[0, BAG.h / 2, -BAG.d / 2 + half]} rotation={[0, Math.PI, 0]} />
          <Part geometry={geo.side} material={kit.bag.side} wire={kit.wireLine} position={[BAG.w / 2 - half, BAG.h / 2, 0]} rotation={[0, Math.PI / 2, 0]} />
          <Part geometry={geo.side} material={kit.bag.side} wire={kit.wireLine} position={[-BAG.w / 2 + half, BAG.h / 2, 0]} rotation={[0, -Math.PI / 2, 0]} />
          {[BAG.d / 2 - 0.03, -BAG.d / 2 + 0.03].map((z) => (
            <group key={z} position={[0, BAG.h, z]}>
              <mesh geometry={geo.handle} material={kit.bag.handle} />
              <mesh geometry={geo.handle} material={kit.wireMesh} />
            </group>
          ))}
        </group>
      </group>
    </group>
  );
}

/* ---------------- خط الطباعة + شبكة المخطط ---------------- */

function ScanBeam({ kit }: { kit: Kit }) {
  const { progress } = useStoryValues();
  const sheet = useRef<THREE.Mesh>(null);
  const grid = useRef<THREE.LineSegments>(null);

  const geo = useMemo(() => {
    const points: THREE.Vector3[] = [];
    const size = 7;
    const step = 0.35;
    for (let v = -size; v <= size + 0.001; v += step) {
      points.push(new THREE.Vector3(v, 0, -size), new THREE.Vector3(v, 0, size));
      points.push(new THREE.Vector3(-size, 0, v), new THREE.Vector3(size, 0, v));
    }
    return {
      grid: new THREE.BufferGeometry().setFromPoints(points),
      sheet: new THREE.PlaneGeometry(5.6, 4.6),
    };
  }, []);

  const mats = useMemo(
    () => ({
      grid: new THREE.LineBasicMaterial({ color: TEAL, transparent: true, opacity: 0, depthWrite: false }),
      sheet: new THREE.ShaderMaterial({
        transparent: true,
        depthWrite: false,
        blending: THREE.AdditiveBlending,
        side: THREE.DoubleSide,
        uniforms: { uOpacity: { value: 0 } },
        vertexShader: 'varying vec2 vUv; void main(){ vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.0); }',
        fragmentShader: `
          varying vec2 vUv; uniform float uOpacity;
          void main(){
            vec2 c = vUv - 0.5;
            float fade = smoothstep(0.5, 0.15, length(c * vec2(1.0, 1.15)));
            vec3 col = mix(vec3(0.133,0.71,0.686), vec3(0.886,0.149,0.561), vUv.x);
            gl_FragColor = vec4(col * fade * uOpacity, 1.0);
          }`,
      }),
    }),
    [],
  );

  useFrame(() => {
    const p = progress.get();
    // المخطط بيظهر أول ما نوصل للمطبوعات
    const wire = smooth(local(p, [chapters.build[0] - 0.06, chapters.build[0] + 0.01]));
    const scan = local(p, scanRange);
    const scanY = lerp(-0.05, 3.3, easeInOut(scan));
    kit.solidPlane.constant = scanY;
    kit.wirePlane.constant = -scanY;
    kit.wireLine.opacity = wire * 0.9;
    kit.wireLineRollup.opacity = wire * 0.9;
    kit.wireMesh.opacity = wire * 0.5;

    mats.grid.opacity = wire * 0.22 * (1 - smooth(local(p, [scanRange[1] - 0.04, scanRange[1] + 0.03]))) ;
    const beam = window01(p, [scanRange[0], scanRange[1] + 0.005], 0.015);
    mats.sheet.uniforms.uOpacity.value = beam * 0.5 * (1 - smooth(clamp01((scanY - 1.6) / 1.7)) * 0.75);
    if (sheet.current) {
      sheet.current.visible = beam > 0;
      sheet.current.position.y = scanY;
    }
    if (grid.current) grid.current.visible = mats.grid.opacity > 0.001;
  });

  return (
    <>
      <lineSegments ref={grid} geometry={geo.grid} material={mats.grid} position={[0, 0.004, 0]} />
      <mesh ref={sheet} geometry={geo.sheet} material={mats.sheet} rotation={[-Math.PI / 2, 0, 0]} />
    </>
  );
}

export function PrintKit() {
  const kit = useKit();
  const { progress } = useStoryValues();
  const root = useRef<THREE.Group>(null);

  // مفيش داعي نرسم المطبوعات قبل ما نوصلها
  useFrame(() => {
    if (root.current) root.current.visible = progress.get() > chapters.dive[0] + 0.06;
  });

  return (
    <group ref={root} position={KIT_CENTER}>
      <ScanBeam kit={kit} />
      <FoldingBox kit={kit} />
      <CardStack kit={kit} />
      <Rollup kit={kit} />
      <Bag kit={kit} />
    </group>
  );
}
