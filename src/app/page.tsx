import { Header } from '@/components/header';
import { HeroSection } from '@/components/hero-section';
import { AboutSection } from '@/components/about-section';
import { ProjectsSection } from '@/components/projects-section';
import { ContactSection } from '@/components/contact-section';
import { Footer } from '@/components/footer';
import { SkillsSection } from '@/components/skills-section';
import { DemosSection } from '@/components/demos-section';
import { ScrollProgressBar, BackToTopButton } from '@/components/scroll-enhancements';
import { SectionDivider } from '@/components/section-divider';

export default function Home() {
  return (
    <div className="flex flex-col min-h-screen bg-background relative">
      <ScrollProgressBar />
      <BackToTopButton />
      <a href="#main-content" className="sr-only focus:not-sr-only focus:absolute focus:z-[100] focus:top-4 focus:left-4 focus:bg-primary focus:text-primary-foreground focus:px-4 focus:py-2 focus:rounded-md">
        Skip to content
      </a>
      <Header />
      <main id="main-content" className="flex-1 relative z-[1]">
        <HeroSection />
        <SectionDivider variant="wave" />
        <AboutSection />
        <SectionDivider variant="dots" />
        <SkillsSection />
        <SectionDivider variant="wave" flip />
        <ProjectsSection />
        <SectionDivider variant="dots" />
        <DemosSection />
        <SectionDivider variant="wave" />
        <ContactSection />
      </main>
      <Footer />
    </div>
  );
}
