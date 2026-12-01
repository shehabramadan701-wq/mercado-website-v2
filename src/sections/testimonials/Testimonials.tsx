import { motion } from 'framer-motion';
import { Quote, Star } from 'lucide-react';
import { useGetTestimonialsQuery } from '@/api/landingApi';
import { Container } from '@/components/ui/Container';
import { SectionHeading } from '@/components/ui/SectionHeading';
import { Skeleton } from '@/components/ui/Skeleton';
import { ease } from '@/lib/motion';

/** آراء العملاء: كلها ظاهرة مرة واحدة في أعمدة (Masonry) بدل السلايدر */
export function Testimonials() {
  const { data: testimonials = [], isLoading } = useGetTestimonialsQuery();

  return (
    <section id="testimonials" className="relative py-24 md:py-32">
      <Container>
        <SectionHeading align="center" eyebrow="آراء العملاء" title="كلامهم أحلى من كلامنا" highlight="كلامهم" />

        <div className="mt-14 gap-5 [column-fill:_balance] sm:columns-2 lg:columns-3">
          {isLoading
            ? Array.from({ length: 3 }).map((_, index) => <Skeleton key={index} className="mb-5 h-56 bg-ink-700" />)
            : testimonials.map((testimonial, index) => (
                <motion.figure
                  key={testimonial.id}
                  className="mb-5 break-inside-avoid rounded-3xl border border-ink-600 bg-ink-800 p-7"
                  initial={{ opacity: 0, y: 40 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true, margin: '-40px' }}
                  transition={{ duration: 0.7, delay: (index % 3) * 0.08, ease }}
                >
                  <div className="flex items-center justify-between">
                    <div className="flex gap-0.5 text-brand-pink">
                      {Array.from({ length: testimonial.rating }).map((_, i) => (
                        <Star key={i} size={15} className="fill-current" />
                      ))}
                    </div>
                    <Quote size={28} className="rotate-180 text-brand-teal/30" />
                  </div>
                  <blockquote className="mt-4 leading-relaxed text-paper/85">{testimonial.quote}</blockquote>
                  <figcaption className="mt-6 flex items-center gap-3 border-t border-ink-600 pt-5">
                    <span className="grid h-11 w-11 place-items-center rounded-full bg-brand-pink/10 font-bold text-brand-pink">
                      {testimonial.name.replace('د. ', '').charAt(0)}
                    </span>
                    <div>
                      <p className="text-sm font-bold">{testimonial.name}</p>
                      <p className="text-xs text-paper/55">
                        {testimonial.role} · {testimonial.company}
                      </p>
                    </div>
                  </figcaption>
                </motion.figure>
              ))}
        </div>
      </Container>
    </section>
  );
}
