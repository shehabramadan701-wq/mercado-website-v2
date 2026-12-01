import { motion, useInView, useScroll, useTransform } from 'framer-motion';
import { Pause, Play } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import { Container } from '@/components/ui/Container';
import { SectionHeading } from '@/components/ui/SectionHeading';

const videoSrc = `${import.meta.env.BASE_URL}video/mercado-reel.mp4`;
const posterSrc = `${import.meta.env.BASE_URL}video/mercado-reel-poster.jpg`;

/** الشوريل: الشاشة بتتقلب من وضع نايم لوضع واقف وانت داخل عليها */
export function Showreel() {
  const sectionRef = useRef<HTMLElement>(null);
  const videoRef = useRef<HTMLVideoElement>(null);
  const [playing, setPlaying] = useState(true);
  const inView = useInView(sectionRef, { margin: '-30%' });

  const { scrollYProgress } = useScroll({ target: sectionRef, offset: ['start end', 'center center'] });
  const rotateX = useTransform(scrollYProgress, [0, 1], [55, 0]);
  const scale = useTransform(scrollYProgress, [0, 1], [0.8, 1]);
  const y = useTransform(scrollYProgress, [0, 1], [120, 0]);

  useEffect(() => {
    const video = videoRef.current;
    if (!video) return;
    if (inView && playing) video.play().catch(() => setPlaying(false));
    else video.pause();
  }, [inView, playing]);

  return (
    <section ref={sectionRef} id="showreel" className="relative py-24 md:py-32">
      <Container>
        <SectionHeading align="center" eyebrow="شوريل" title="ميركادو في 20 ثانية" highlight="20 ثانية" />
        <div className="mt-14" style={{ perspective: 1400 }}>
          <motion.div
            className="relative mx-auto max-w-5xl overflow-hidden rounded-[2rem] border border-ink-600 bg-black shadow-[0_60px_120px_-40px_rgba(226,38,143,0.35)]"
            style={{ rotateX, scale, y, transformOrigin: 'center bottom' }}
          >
            <video
              ref={videoRef}
              src={videoSrc}
              poster={posterSrc}
              muted
              loop
              playsInline
              preload="metadata"
              className="block aspect-video w-full"
            />
            <button
              onClick={() => setPlaying((value) => !value)}
              className="absolute bottom-5 left-5 flex h-11 items-center gap-2 rounded-full bg-black/60 px-4 text-sm font-medium text-white backdrop-blur transition-colors hover:bg-brand-pink"
            >
              {playing ? <Pause size={15} className="fill-current" /> : <Play size={15} className="fill-current" />}
              {playing ? 'إيقاف' : 'تشغيل'}
            </button>
          </motion.div>
        </div>
      </Container>
    </section>
  );
}
