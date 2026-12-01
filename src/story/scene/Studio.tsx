import { Environment, Lightformer } from '@react-three/drei';
import { useFrame } from '@react-three/fiber';
import { useMemo, useRef } from 'react';
import * as THREE from 'three';
import { chapters, local, smooth, window01 } from '@/story/timeline';
import { useStoryValues } from '@/story/scene/context';
import { KIT_CENTER } from '@/story/scene/PrintKit';
import { LOGO_CENTER } from '@/story/scene/Logo3D';

/** الاستوديو: أرضية غامقة، إضاءة، شعاع نور من فوق، وجزيئات تيل في الـ dive */

export const BACKGROUND = '#0A0A0D';

export function Studio() {
  const { compact } = useStoryValues();
  // compact = موبايل: جزيئات أقل
  return (
    <>
      <color attach="background" args={[BACKGROUND]} />
      <fog attach="fog" args={[BACKGROUND, 9, 26]} />

      <ambientLight intensity={0.35} />
      <AimedSpot position={[3, 8, 6]} target={LOGO_CENTER} angle={0.45} intensity={90} color="#fff4f8" />
      <AimedSpot position={[-2.5, 8, -9]} target={KIT_CENTER} angle={0.55} intensity={110} />
      <pointLight position={[-4, 2, 2]} intensity={6} color="#E2268F" distance={12} />
      <pointLight position={[4, 1.5, -12]} intensity={8} color="#22B5AF" distance={12} />

      {/* انعكاسات ناعمة على اللوجو والمطبوعات (من غير أي ملفات خارجية) */}
      <Environment resolution={256} frames={1}>
        <Lightformer form="rect" intensity={2.4} position={[0, 6, 2]} rotation-x={Math.PI / 2} scale={[12, 4, 1]} />
        <Lightformer form="rect" intensity={1.6} color="#ffd6ea" position={[-6, 2, 2]} rotation-y={Math.PI / 2} scale={[4, 6, 1]} />
        <Lightformer form="rect" intensity={1.2} color="#bff3f0" position={[6, 2, 0]} rotation-y={-Math.PI / 2} scale={[4, 6, 1]} />
        <Lightformer form="ring" intensity={1} position={[0, 2, -8]} scale={4} />
      </Environment>

      <Floor />
      <FloorGlow position={[KIT_CENTER.x, 0.003, KIT_CENTER.z]} size={8} color="#E2268F" range={[chapters.build[0], 1.01]} />
      <Beam position={[LOGO_CENTER.x, 5.6, LOGO_CENTER.z - 0.4]} range={[0, chapters.dive[0] + 0.06]} />
      <Beam position={[KIT_CENTER.x, 5.8, KIT_CENTER.z]} range={[chapters.build[0], 1.01]} />
      <Particles count={compact ? 700 : 1400} />
    </>
  );
}

/** كشاف موجّه على حاجة معيّنة */
function AimedSpot({ position, target, angle, intensity, color = '#ffffff' }: { position: [number, number, number]; target: THREE.Vector3; angle: number; intensity: number; color?: string }) {
  const object = useMemo(() => {
    const aim = new THREE.Object3D();
    aim.position.copy(target);
    return aim;
  }, [target]);
  return (
    <>
      <primitive object={object} />
      <spotLight position={position} target={object} angle={angle} penumbra={1} intensity={intensity} distance={30} color={color} />
    </>
  );
}

/** أرضية غامقة فيها لمعة خفيفة من الإضاءة (من غير انعكاس حقيقي — أخف بكتير على الجهاز) */
function Floor() {
  return (
    <mesh rotation-x={-Math.PI / 2} position={[0, 0, -6]}>
      <planeGeometry args={[60, 60]} />
      <meshStandardMaterial color="#0D0D11" roughness={0.7} metalness={0.25} envMapIntensity={0.5} />
    </mesh>
  );
}

/** توهّج بينك ناعم على الأرض تحت المطبوعات */
function FloorGlow({ position, size, color, range }: { position: [number, number, number]; size: number; color: string; range: readonly [number, number] }) {
  const { progress } = useStoryValues();
  const material = useMemo(() => {
    const canvas = document.createElement('canvas');
    canvas.width = canvas.height = 128;
    const ctx = canvas.getContext('2d')!;
    const gradient = ctx.createRadialGradient(64, 64, 0, 64, 64, 64);
    gradient.addColorStop(0, 'rgba(255,255,255,0.55)');
    gradient.addColorStop(0.45, 'rgba(255,255,255,0.14)');
    gradient.addColorStop(1, 'rgba(255,255,255,0)');
    ctx.fillStyle = gradient;
    ctx.fillRect(0, 0, 128, 128);
    return new THREE.MeshBasicMaterial({
      map: new THREE.CanvasTexture(canvas),
      color,
      transparent: true,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
      opacity: 0,
    });
  }, [color]);
  const mesh = useRef<THREE.Mesh>(null);
  useFrame(() => {
    const value = window01(progress.get(), range, 0.04);
    material.opacity = value * 0.4;
    if (mesh.current) mesh.current.visible = value > 0;
  });
  return (
    <mesh ref={mesh} position={position} rotation-x={-Math.PI / 2} material={material}>
      <planeGeometry args={[size, size]} />
    </mesh>
  );
}

/** شعاع نور خفيف من فوق (مخروط شفاف) */
function Beam({ position, range }: { position: [number, number, number]; range: readonly [number, number] }) {
  const { progress } = useStoryValues();
  const material = useMemo(
    () =>
      new THREE.ShaderMaterial({
        transparent: true,
        depthWrite: false,
        blending: THREE.AdditiveBlending,
        uniforms: { uOpacity: { value: 0 } },
        vertexShader: `
          varying float vY; varying vec3 vNormalV; varying vec3 vView;
          void main(){
            vY = position.y / 7.0 + 0.5;
            vec4 mv = modelViewMatrix * vec4(position, 1.0);
            vNormalV = normalize(normalMatrix * normal);
            vView = normalize(-mv.xyz);
            gl_Position = projectionMatrix * mv;
          }`,
        fragmentShader: `
          varying float vY; varying vec3 vNormalV; varying vec3 vView; uniform float uOpacity;
          void main(){
            float edge = pow(abs(dot(vNormalV, vView)), 2.2);
            float a = edge * smoothstep(0.0, 0.85, vY) * (1.0 - smoothstep(0.92, 1.0, vY)) * uOpacity;
            gl_FragColor = vec4(vec3(1.0, 0.93, 0.97) * a, 1.0);
          }`,
      }),
    [],
  );
  const mesh = useRef<THREE.Mesh>(null);
  useFrame(() => {
    const value = window01(progress.get(), range, 0.04);
    material.uniforms.uOpacity.value = value * 0.1;
    if (mesh.current) mesh.current.visible = value > 0;
  });
  return (
    <mesh ref={mesh} position={position} material={material}>
      <cylinderGeometry args={[0.15, 2.6, 7, 48, 1, true]} />
    </mesh>
  );
}

/** نقط تيل بتملا المكان والكاميرا بتعدي من جواها */
function Particles({ count }: { count: number }) {
  const { progress } = useStoryValues();
  const geometry = useMemo(() => {
    // رقم عشوائي ثابت (نفس الشكل كل مرة — مهم للفيديو)
    let seed = 7;
    const random = () => {
      seed = (seed * 16807) % 2147483647;
      return (seed - 1) / 2147483646;
    };
    const positions = new Float32Array(count * 3);
    for (let i = 0; i < count; i++) {
      const angle = random() * Math.PI * 2;
      const radius = 1.2 + random() * 5;
      positions[i * 3] = Math.cos(angle) * radius;
      positions[i * 3 + 1] = 1.8 + Math.sin(angle) * radius * 0.7;
      positions[i * 3 + 2] = 3 - random() * 15;
    }
    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
    return geo;
  }, [count]);
  const material = useMemo(
    () =>
      new THREE.PointsMaterial({
        color: '#22B5AF',
        size: 0.035,
        sizeAttenuation: true,
        transparent: true,
        opacity: 0,
        depthWrite: false,
        blending: THREE.AdditiveBlending,
      }),
    [],
  );
  const points = useRef<THREE.Points>(null);
  useFrame(() => {
    const p = progress.get();
    const value = smooth(window01(p, [chapters.dive[0] - 0.02, chapters.build[0] + 0.04], 0.05));
    material.opacity = value * 0.9;
    if (points.current) {
      points.current.visible = value > 0;
      points.current.rotation.z = local(p, chapters.dive) * 0.5;
    }
  });
  return <points ref={points} geometry={geometry} material={material} />;
}
