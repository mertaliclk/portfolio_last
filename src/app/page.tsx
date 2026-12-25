import { HeroSection } from '@/components/hero-section';
import { AboutSection } from '@/components/about-section';
import { ProjectsSection } from '@/components/projects-section';
import { ContactSection } from '@/components/contact-section';
import { DemosSection } from '@/components/demos-section';
import { Page } from '@/components/page';

export default function Home() {
  return (
    <Page>
      <HeroSection />
      <ProjectsSection />
      <DemosSection />
      <AboutSection />
      <ContactSection />
    </Page>
  );
}
