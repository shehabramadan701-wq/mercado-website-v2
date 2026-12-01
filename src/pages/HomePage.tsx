import { Tilt } from '@/components/motion/Tilt';
import { About } from '@/sections/about/About';
import { Clients } from '@/sections/clients/Clients';
import { Contact } from '@/sections/contact/Contact';
import { Faq } from '@/sections/faq/Faq';
import { Hero } from '@/sections/hero/Hero';
import { Pricing } from '@/sections/pricing/Pricing';
import { Process } from '@/sections/process/Process';
import { Services } from '@/sections/services/Services';
import { Showreel } from '@/sections/showreel/Showreel';
import { Testimonials } from '@/sections/testimonials/Testimonials';
import { Work } from '@/sections/work/Work';

/**
 * ترتيب أقسام الصفحة — عايز تشيل أو تبدّل سكشن؟ من هنا.
 * Tilt = السكشن بيدخل مايل في 3D ويتعدل (متحطوش حوالين سكشن فيه حاجة sticky).
 */
export function HomePage() {
  return (
    <>
      <Hero />
      <Clients />
      <Showreel />
      <Tilt>
        <About />
      </Tilt>
      <Services />
      <Work />
      <Process />
      <Pricing />
      <Tilt>
        <Testimonials />
      </Tilt>
      <Faq />
      <Tilt>
        <Contact />
      </Tilt>
    </>
  );
}
