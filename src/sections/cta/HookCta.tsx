import { motion, useScroll, useTransform } from 'framer-motion';
import { MessageCircle, Phone } from 'lucide-react';
import { useRef } from 'react';
import { Button } from '@/components/ui/Button';
import { Container } from '@/components/ui/Container';
import { LogoMark } from '@/components/ui/Logo';
import { site } from '@/config/site';

/**
 * الختام: اللوجو متعلّق في حبل زي ونش، وبينزل في مكانه وانت نازل
 * (فكرة الونش من فيديو شركة الإنشاءات).
 */
export function HookCta() {
  const sectionRef = useRef<HTMLElement>(null);
  const { scrollYProgress } = useScroll({ target: sectionRef, offset: ['start end', 'center center'] });
  const drop = useTransform(scrollYProgress, [0, 1], [-220, 0]);
  const cable = useTransform(drop, (value) => `calc(9rem + ${value}px)`);
  const swing = useTransform(scrollYProgress, [0.6, 0.85, 1], [-7, 3, 0]);

  return (
    <section ref={sectionRef} className="relative overflow-hidden pb-16 pt-0 md:pb-24">
      <Container className="flex flex-col items-center text-center">
        {/* الحبل + اللوجو */}
        <motion.div className="relative flex flex-col items-center" style={{ y: drop, rotate: swing, transformOrigin: 'top center' }}>
          <motion.span className="w-px bg-gradient-to-b from-transparent via-paper/30 to-paper/60" style={{ height: cable }} />
          <svg viewBox="0 0 24 30" className="-mt-px h-7 w-6 text-paper/60" fill="none" stroke="currentColor" strokeWidth={1.6} strokeLinecap="round" aria-hidden>
            <path d="M12 0 V10 M12 10 C 4 10 4 24 12 24 C 17 24 19 20 18 16" />
          </svg>
          <LogoMark className="-mt-1 w-24 drop-shadow-[0_30px_40px_rgba(226,38,143,0.35)] sm:w-28" />
        </motion.div>

        <h2 className="mt-10 text-[2rem] font-extralight leading-snug sm:text-5xl">
          عندك فكرة كبيرة؟ <span className="font-light text-brand-pink">يلا نعلّيها.</span>
        </h2>
        <p className="mt-4 max-w-md text-[15px] font-light text-paper/55 sm:text-base">كلّمنا النهارده، وخلال ساعتين هيوصلك عرض سعر واضح.</p>
        <div className="mt-8 flex flex-wrap justify-center gap-3">
          <Button href={`https://wa.me/${site.whatsapp}`} target="_blank" icon={<MessageCircle size={17} />}>
            كلّمنا واتساب
          </Button>
          <Button variant="outline" href={`tel:${site.phone.replace(/\s/g, '')}`} icon={<Phone size={16} />}>
            <span dir="ltr">{site.phone}</span>
          </Button>
        </div>
      </Container>
    </section>
  );
}
