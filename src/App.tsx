import { Footer } from '@/components/layout/Footer';
import { Navbar } from '@/components/layout/Navbar';
import { Preloader } from '@/components/layout/Preloader';
import { ScrollProgress } from '@/components/layout/ScrollProgress';
import { ThemeSwitcher } from '@/components/layout/ThemeSwitcher';
import { WhatsAppButton } from '@/components/layout/WhatsAppButton';
import { site } from '@/config/site';
import { useScrollLock } from '@/hooks/useScrollLock';
import { useTheme } from '@/hooks/useTheme';
import { HomePage } from '@/pages/HomePage';
import { ProjectModal } from '@/sections/work/ProjectModal';

export default function App() {
  useTheme();
  useScrollLock();

  return (
    <>
      <Preloader />
      <ScrollProgress />
      <Navbar />

      <main className="overflow-x-clip">
        <HomePage />
      </main>

      <Footer />
      <WhatsAppButton />
      {site.showThemeSwitcher && <ThemeSwitcher />}
      <ProjectModal />
      <div className="grain" aria-hidden />
    </>
  );
}
