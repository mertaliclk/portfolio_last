import { Header } from '@/components/header';
import { HeroSection } from '@/components/hero-section';
import { AboutSection } from '@/components/about-section';
import { ProjectsSection } from '@/components/projects-section';
import { ContactSection } from '@/components/contact-section';
import { DemosSection } from '@/components/demos-section';
import { Footer } from '@/components/footer';

export default function Home() {
  return (
    <>
      <a className="skip-link" href="#main-content">
        Skip to content
      </a>
      <Header />
      <main id="main-content">
        <HeroSection />
        <ProjectsSection />
        <DemosSection />
        <AboutSection />
        <ContactSection />
      </main>
      <Footer />
    </>
  );
}
