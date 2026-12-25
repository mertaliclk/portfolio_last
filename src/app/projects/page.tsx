import type { Metadata } from 'next';
import { Page } from '@/components/page';
import { ProjectArchive } from '@/components/project-archive';
import { projects } from '@/data/projects';

const title = 'Projects | Mert Ali Çelik';
const description = 'Browse software, hardware, machine learning and security projects by Mert Ali Çelik.';
const images = ['/og/projects.jpg'];

export const metadata: Metadata = {
  title,
  description,
  alternates: { canonical: '/projects/' },
  openGraph: { title, description, url: '/projects/', images },
  twitter: { card: 'summary_large_image', title, description, images },
};

export default function ProjectsPage() {
  // The case studies stay out of the script that filters the cards.
  const cards = projects.map(({ slug, title, summary, category, technologies }) => ({
    slug,
    title,
    summary,
    category,
    technologies,
  }));
  return (
    <Page className="wrap block-section archive">
      <h1>All projects</h1>
      <ProjectArchive projects={cards} />
    </Page>
  );
}
