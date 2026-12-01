import { Story } from '@/story/Story';
import { Contact } from '@/sections/contact/Contact';
import { HookCta } from '@/sections/cta/HookCta';
import { Faq } from '@/sections/faq/Faq';
import { Numbers } from '@/sections/numbers/Numbers';
import { Pricing } from '@/sections/pricing/Pricing';
import { Services } from '@/sections/services/Services';
import { Showreel } from '@/sections/showreel/Showreel';
import { Testimonials } from '@/sections/testimonials/Testimonials';
import { Work } from '@/sections/work/Work';

/**
 * ترتيب أقسام الصفحة — عايز تشيل أو تبدّل سكشن؟ من هنا.
 * Story = القصة الـ 3D (فيها الـ Hero وطريقة الشغل).
 */
export function HomePage() {
  return (
    <>
      <Story />
      <Numbers />
      <Services />
      <Showreel />
      <Work />
      <Pricing />
      <Testimonials />
      <Faq />
      <HookCta />
      <Contact />
    </>
  );
}
