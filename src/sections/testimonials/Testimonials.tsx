import { AnimatePresence, motion } from 'framer-motion';
import { ArrowLeft, ArrowRight } from 'lucide-react';
import { useState } from 'react';
import { useGetTestimonialsQuery } from '@/api/landingApi';
import { Container } from '@/components/ui/Container';
import { SectionHeading } from '@/components/ui/SectionHeading';
import { Skeleton } from '@/components/ui/Skeleton';
import { ease } from '@/lib/motion';
import { cn } from '@/lib/utils';

/** آراء العملاء: رأي واحد كبير في المرة، وبتقلّب بالأسهم (مفيش حاجة بتتحرك لوحدها) */
export function Testimonials() {
  const { data: testimonials = [], isLoading } = useGetTestimonialsQuery();
  const [index, setIndex] = useState(0);
  const [direction, setDirection] = useState(1);
  const current = testimonials[index];

  const go = (step: 1 | -1) => {
    setDirection(step);
    setIndex((value) => (value + step + testimonials.length) % testimonials.length);
  };

  return (
    <section id="testimonials" className="relative py-24 md:py-32">
      <Container className="grid gap-12 lg:grid-cols-[1fr_2fr] lg:gap-16">
        <div className="flex flex-col justify-between gap-8">
          <SectionHeading eyebrow="آراء العملاء" title="كلامهم أحلى من كلامنا." highlight="كلامهم" />
          {testimonials.length > 0 && (
            <div className="flex items-center gap-4">
              <ArrowButton label="السابق" onClick={() => go(-1)}>
                <ArrowRight size={18} />
              </ArrowButton>
              <ArrowButton label="التالي" onClick={() => go(1)}>
                <ArrowLeft size={18} />
              </ArrowButton>
              <span dir="ltr" className="text-sm tabular-nums text-paper/40">
                {String(index + 1).padStart(2, '0')} / {String(testimonials.length).padStart(2, '0')}
              </span>
            </div>
          )}
        </div>

        <div className="relative min-h-[18rem] border-t border-paper/10 pt-10 sm:min-h-[16rem]">
          {isLoading || !current ? (
            <Skeleton className="h-48 bg-ink-700" />
          ) : (
            <AnimatePresence mode="wait" custom={direction}>
              <motion.figure
                key={current.id}
                custom={direction}
                initial={{ opacity: 0, x: direction * -40 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: direction * 40 }}
                transition={{ duration: 0.5, ease }}
              >
                <span aria-hidden className="block text-6xl font-extralight leading-none text-brand-pink">”</span>
                <blockquote className="mt-2 text-xl font-extralight leading-relaxed sm:text-2xl lg:text-[1.75rem] lg:leading-relaxed">
                  {current.quote}
                </blockquote>
                <figcaption className="mt-8 flex items-center gap-3">
                  <span className="h-px w-8 bg-brand-teal" />
                  <span className="font-normal">{current.name}</span>
                  <span className="text-sm text-paper/45">
                    {current.role} · {current.company}
                  </span>
                </figcaption>
              </motion.figure>
            </AnimatePresence>
          )}
        </div>
      </Container>
    </section>
  );
}

function ArrowButton({ children, label, onClick }: { children: React.ReactNode; label: string; onClick: () => void }) {
  return (
    <button
      onClick={onClick}
      aria-label={label}
      className={cn('grid h-12 w-12 place-items-center rounded-full border border-paper/15 transition-colors duration-300 hover:border-brand-pink hover:bg-brand-pink hover:text-white')}
    >
      {children}
    </button>
  );
}
