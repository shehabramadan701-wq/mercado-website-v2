import { motion, useInView, useScroll, useTransform } from 'framer-motion';
import { Pause, Play } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import { Container } from '@/components/ui/Container';
import { SectionHeading } from '@/components/ui/SectionHeading';

const videoSrc = `${import.meta.env.BASE_URL}video/mercado-reel.mp4`;
const posterSrc = `${import.meta.env.BASE_URL}video/mercado-reel-poster.jpg`;

/** الشوريل: الفيديو بيبدأ في إطار صغير ويفتح لحد ما ياخد عرض الشاشة وانت نازل */
export function Showreel() {
  const sectionRef = useRef<HTMLElement>(null);
  const videoRef = useRef<HTMLVideoElement>(null);
  const [playing, setPlaying] = useState(true);
  const inView = useInView(sectionRef, { margin: '-25%' });

  const { scrollYProgress } = useScroll({ target: sectionRef, offset: ['start end', 'center center'] });
  const inset = useTransform(scrollYProgress, [0, 1], [14, 0]);
  const radius = useTransform(scrollYProgress, [0, 1], [40, 20]);
  const clipPath = useTransform([inset, radius], ([value, r]) => `inset(${value}% ${value}% ${value}% ${value}% round ${r}px)`);

  useEffect(() => {
    const video = videoRef.current;
    if (!video) return;
    if (inView && playing) video.play().catch(() => setPlaying(false));
    else video.pause();
  }, [inView, playing]);

  return (
    <section ref={sectionRef} id="showreel" className="relative py-24 md:py-32">
      <Container>
        <SectionHeading eyebrow="شوريل" title="ميركادو في 20 ثانية." highlight="20 ثانية." />
      </Container>
      <div className="mx-auto mt-12 max-w-[1500px] px-3 sm:px-6">
        <motion.div className="relative overflow-hidden bg-black" style={{ clipPath }}>
          <video ref={videoRef} src={videoSrc} poster={posterSrc} muted loop playsInline preload="metadata" className="block aspect-video w-full" />
          <button
            onClick={() => setPlaying((value) => !value)}
            className="absolute bottom-5 left-5 flex h-10 items-center gap-2 rounded-full bg-black/55 px-4 text-sm text-white backdrop-blur transition-colors hover:bg-brand-pink"
          >
            {playing ? <Pause size={14} className="fill-current" /> : <Play size={14} className="fill-current" />}
            {playing ? 'إيقاف' : 'تشغيل'}
          </button>
        </motion.div>
      </div>
    </section>
  );
}
