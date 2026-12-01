import { motion, useTransform, type MotionValue } from 'framer-motion';
import { Heart, Megaphone, Package, Palette, TrendingUp, type LucideIcon } from 'lucide-react';
import type { ReactNode } from 'react';
import { LogoMark, Wordmark } from '@/components/ui/Logo';
import { site } from '@/config/site';
import { ease } from '@/lib/motion';
import { cn } from '@/lib/utils';

/**
 * المطبوعات العايمة في مساحة 3D.
 * كل قطعة ليها وش (المطبوعة) وضهر (خدمة)، وبتتقلب لما الـ scroll يوصل لمداها في FLIPS.
 */

/** مدى كل قلبة من الـ scroll (0 → 1) — بالترتيب: كارت، بوستر، موبايل، علبة */
export const FLIPS: [number, number][] = [
  [0.04, 0.16],
  [0.16, 0.28],
  [0.28, 0.4],
  [0.4, 0.52],
];

export function PrintStage({ progress, active }: { progress: MotionValue<number>; active: boolean }) {
  return (
    <div className="relative mx-auto flex h-[380px] w-full min-w-0 items-center justify-center sm:h-[480px] lg:h-[560px]">
      <div
        className="relative h-[520px] w-[520px] shrink-0 scale-[0.66] sm:scale-[0.85] lg:scale-100"
        style={{ perspective: 1500 }}
      >
        <div className="absolute inset-0" style={{ transformStyle: 'preserve-3d', transform: 'rotateX(8deg) rotateY(-12deg)' }}>
          <FlipItem
            progress={progress}
            range={FLIPS[1]}
            active={active}
            delay={0.15}
            className="left-[135px] top-[95px]"
            size={[250, 340]}
            depth={0}
            tilt={-3}
            front={<Poster />}
            back={<Back icon={Megaphone} title="حملات إعلانية" line="من الفكرة للتنفيذ" tone="pink" />}
          />
          <FlipItem
            progress={progress}
            range={FLIPS[0]}
            active={active}
            delay={0.35}
            className="left-0 top-[20px]"
            size={[240, 140]}
            depth={140}
            tilt={-8}
            front={<BusinessCard />}
            back={<Back icon={Palette} title="هوية بصرية" line="لوجو · ألوان · دليل" tone="teal" />}
          />
          <FlipItem
            progress={progress}
            range={FLIPS[2]}
            active={active}
            delay={0.5}
            className="right-0 top-0"
            size={[150, 300]}
            depth={-70}
            tilt={6}
            front={<Phone />}
            back={<Back icon={TrendingUp} title="سوشيال ميديا" line="محتوى وإعلانات" tone="pink" />}
          />
          <FlipItem
            progress={progress}
            range={FLIPS[3]}
            active={active}
            delay={0.65}
            className="bottom-[10px] right-[30px]"
            size={[180, 190]}
            depth={90}
            tilt={5}
            front={<Box />}
            back={<Back icon={Package} title="تغليف وعلب" line="شنط · علب · ستيكرز" tone="dark" />}
          />
        </div>
      </div>
    </div>
  );
}

interface FlipItemProps {
  progress: MotionValue<number>;
  range: [number, number];
  active: boolean;
  delay: number;
  className: string;
  size: [number, number];
  depth: number;
  tilt: number;
  front: ReactNode;
  back: ReactNode;
}

function FlipItem({ progress, range, active, delay, className, size, depth, tilt, front, back }: FlipItemProps) {
  const rotateY = useTransform(progress, range, [0, 180]);

  return (
    <motion.div
      className={cn('absolute', className)}
      style={{ width: size[0], height: size[1], z: depth, transformStyle: 'preserve-3d' }}
      // دخول: بتتشقلب من فوق وتستقر
      initial={{ opacity: 0, y: -160, rotateX: -120 }}
      animate={active ? { opacity: 1, y: 0, rotateX: 0 } : undefined}
      transition={{ duration: 1.3, delay, ease }}
    >
      <motion.div className="relative h-full w-full" style={{ rotateY, rotateZ: tilt, transformStyle: 'preserve-3d' }}>
        <div className="absolute inset-0 [backface-visibility:hidden]">{front}</div>
        <div className="absolute inset-0 [backface-visibility:hidden]" style={{ transform: 'rotateY(180deg)' }}>
          {back}
        </div>
      </motion.div>
    </motion.div>
  );
}

/* ---------------- الضهر: خدمة ---------------- */

const backTones = {
  pink: 'bg-brand-pink text-white',
  teal: 'bg-brand-teal text-white',
  dark: 'bg-ink-800 text-paper ring-1 ring-paper/10',
};

function Back({ icon: ItemIcon, title, line, tone }: { icon: LucideIcon; title: string; line: string; tone: keyof typeof backTones }) {
  return (
    <div className={cn('relative flex h-full w-full flex-col justify-between overflow-hidden rounded-2xl p-5 shadow-2xl', backTones[tone])}>
      <div aria-hidden className="halftone absolute inset-0 text-white/15 [mask-image:linear-gradient(to_top,black,transparent)]" />
      <ItemIcon className="relative h-7 w-7" />
      <div className="relative">
        <p className="text-xl font-semibold leading-tight">{title}</p>
        <p className="mt-1 text-xs opacity-80">{line}</p>
      </div>
    </div>
  );
}

/* ---------------- الوش: المطبوعات ---------------- */

const surface = 'shadow-[0_40px_80px_-25px_rgba(0,0,0,0.75)]';

function Poster() {
  return (
    <div className={cn('relative h-full w-full overflow-hidden rounded-2xl bg-[#F4F4F6] p-6 text-[#1B1C21]', surface)}>
      <div className="absolute -left-12 -top-12 h-56 w-56 rounded-full bg-brand-pink" />
      <div className="halftone absolute -left-12 -top-12 h-56 w-56 rounded-full text-white/25" />
      <div className="absolute right-8 top-24 h-24 w-24 rounded-full bg-brand-teal mix-blend-multiply" />
      <div className="relative flex h-full flex-col justify-end">
        <span className="w-fit rounded-full bg-[#1B1C21] px-3 py-1 text-xs font-semibold text-white">عرض محدود</span>
        <p className="mt-3 text-6xl font-bold leading-[1.05]">
          خصم
          <br />
          <span dir="ltr" className="text-brand-pink">
            50%
          </span>
        </p>
        <div className="mt-5 flex justify-between border-t border-black/10 pt-3 text-[11px] font-medium text-black/50">
          <span>في كل الفروع</span>
          <span dir="ltr">01 — 31 DEC</span>
        </div>
      </div>
    </div>
  );
}

function BusinessCard() {
  return (
    <div className={cn('relative h-full w-full overflow-hidden rounded-xl bg-[#F4F4F6] p-4 text-[#1B1C21]', surface)}>
      <div className="halftone absolute inset-0 text-black/[0.06]" />
      <div className="relative flex items-center gap-2" dir="ltr">
        <LogoMark className="w-8" />
        <Wordmark className="w-24" />
      </div>
      <div className="absolute inset-x-4 bottom-4 flex justify-between text-[10px]" dir="ltr">
        <span className="font-semibold text-black/70">{site.phone}</span>
        <span className="text-black/45">{site.website.replace('www.', '')}</span>
      </div>
    </div>
  );
}

function Phone() {
  return (
    <div className={cn('h-full w-full rounded-[1.8rem] bg-black p-1.5', surface)}>
      <div className="flex h-full w-full flex-col overflow-hidden rounded-[1.5rem] bg-white">
        <div className="flex items-center gap-2 px-3 pb-2 pt-5">
          <LogoMark className="w-6" />
          <span className="h-1.5 w-14 rounded-full bg-black/15" />
        </div>
        <div className="grid aspect-square place-items-center bg-gradient-to-br from-brand-pink to-brand-teal text-center text-lg font-bold leading-tight text-white">
          عرض
          <br />
          الصيف
        </div>
        <div className="flex items-center gap-2 p-3 text-xs font-bold text-[#1B1C21]" dir="ltr">
          <Heart size={14} className="fill-brand-pink text-brand-pink" />
          12K
        </div>
        <div className="space-y-1.5 px-3">
          <span className="block h-1.5 w-4/5 rounded-full bg-black/10" />
          <span className="block h-1.5 w-1/2 rounded-full bg-black/10" />
        </div>
      </div>
    </div>
  );
}

function Box() {
  return (
    <div className={cn('relative flex h-full w-full flex-col justify-between overflow-hidden rounded-xl bg-brand-pink p-4 text-white', surface)}>
      <div className="absolute inset-x-0 top-0 h-4 bg-black/15" />
      <div className="relative mt-3 flex items-center gap-2" dir="ltr">
        <span className="grid h-8 w-8 place-items-center rounded-full bg-white">
          <LogoMark className="w-6" />
        </span>
        <span className="text-[11px] font-semibold tracking-[0.2em]">MERCADO</span>
      </div>
      <div className="relative space-y-1.5">
        <span className="block h-1.5 w-3/4 rounded-full bg-white/60" />
        <span className="block h-1.5 w-1/2 rounded-full bg-white/40" />
      </div>
      <div className="relative h-8 rounded-md bg-[#1B1C21]" />
    </div>
  );
}
